import { supabase } from "@/integrations/supabase/client";
import { openMirrorlySession } from "@/components/mirrorly/MirrorlySession";
import {
  resolvePrimaryMentor,
  type MentorLabel,
} from "@/lib/mirrorly-mentor-storage";
import {
  readMirrorlySession,
  readStoredInsight,
  type StoredMirrorlySession,
} from "@/lib/mirrorly-session-storage";
import type { EngineResult } from "@/lib/mirrorly-insight-engine";
import { ENGINE_PHASES } from "@/lib/mirrorly-insight-engine";
import { readMirrorlyFlow } from "@/lib/mirrorly-flow-storage";

/**
 * Replays the 12 onboarding answers from localStorage into the `respostas`
 * table. The DB triggers (trg_respostas_sync_progresso /
 * trg_respostas_sync_rankings / trg_respostas_auto_recalibrate) take care
 * of progresso (12 verdades / nível 12), ranking sync and insight recompute.
 *
 * Safe to call repeatedly: if the user already has fase 1/2/3 rows we skip.
 */
async function persistOnboardingRespostas(
  userId: string,
  mentor: MentorLabel,
): Promise<void> {
  try {
    const { count, error: countErr } = await supabase
      .from("respostas")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .in("fase", [1, 2, 3]);
    if (countErr) {
      console.warn("[mirrorly] persistOnboardingRespostas count failed", countErr);
      return;
    }
    if ((count ?? 0) >= 12) return;

    const flow = readMirrorlyFlow();
    const phases = [
      { key: "fase1" as const, idx: 0, mentor },
      { key: "fase2" as const, idx: 1, mentor },
      { key: "fase3" as const, idx: 2, mentor: null as MentorLabel | null },
    ];
    const rows: Array<{
      user_id: string;
      pergunta: string;
      resposta: string;
      fase: number;
      mentor: string | null;
    }> = [];
    for (const p of phases) {
      const phase = ENGINE_PHASES[p.idx];
      const ans = flow[p.key];
      if (!phase || !ans) continue;
      const list = [ans.p1, ans.p2, ans.p3, ans.p4];
      for (let i = 0; i < 4; i++) {
        const resposta = (list[i] ?? "").trim();
        const pergunta = phase.questions[i]?.prompt ?? "";
        if (!resposta || !pergunta) continue;
        rows.push({
          user_id: userId,
          pergunta,
          resposta,
          fase: p.idx + 1,
          mentor: p.mentor,
        });
      }
    }
    if (rows.length === 0) return;
    const { error: insErr } = await supabase.from("respostas").insert(rows);
    if (insErr) {
      console.warn("[mirrorly] persistOnboardingRespostas insert failed", insErr);
      return;
    }
    // Recompute insight based on the freshly inserted rows so users.mentor /
    // perfil / insight_scores reflect the canonical engine output.
    try {
      await supabase.rpc("recompute_mirrorly_insight_for_user", {
        p_user_id: userId,
      });
    } catch (e) {
      console.warn("[mirrorly] recompute_mirrorly_insight_for_user rpc failed", e);
    }
  } catch (err) {
    console.warn("[mirrorly] persistOnboardingRespostas failed", err);
  }
}

/**
 * Perfis oficiais do Mirrorly Insight Engine™. O perfil canônico do
 * usuário vem SEMPRE do `EngineResult.perfilDominante` calculado no
 * onboarding. NÃO existe mais fallback silencioso para perfis legados:
 * se o engine não calculou perfil, o campo permanece `null` no banco e
 * o usuário é forçado a refazer o onboarding.
 */

/**
 * Marks the authenticated user's onboarding as completed in the `users` table.
 * Should be called right after the 3 demo phases finish (StoredMirrorlySession
 * exists in localStorage). Safe no-op when there is no session yet — in that
 * case, the `/app` route will perform the same upsert after sign-in.
 */
export async function markOnboardingCompleted(
  snapshot?: StoredMirrorlySession | null,
  insight?: EngineResult | null,
  chosenMentor?: MentorLabel | null,
): Promise<boolean> {
  if (typeof window === "undefined") return false;
  try {
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    if (!session) return false;

    const stored = snapshot ?? readMirrorlySession();
    const storedInsight = readStoredInsight();
    const mentor: MentorLabel =
      chosenMentor ??
      (storedInsight?.chosenMentor as MentorLabel | undefined) ??
      insight?.mentorPrincipal ??
      (storedInsight?.mentorPrincipal as MentorLabel | undefined) ??
      resolvePrimaryMentor(stored);
    // Perfil canônico = perfil dominante calculado pelo Insight Engine.
    // Os labels antigos baseados em mentor (Estratégico, Visionário,
    // Resiliente, etc.) foram aposentados — nunca caímos em fallback.
    const perfil =
      insight?.perfilDominante ??
      storedInsight?.perfilDominante ??
      null;
    const fullName =
      (session.user.user_metadata?.full_name as string | undefined) ??
      (session.user.user_metadata?.name as string | undefined) ??
      (session.user.email ? session.user.email.split("@")[0] : null);
    const avatarUrl =
      (session.user.user_metadata?.avatar_url as string | undefined) ?? null;

    // Leia o que já está em public.users para NÃO sobrescrever nome/foto
    // que o usuário editou em app. Auth metadata (Google etc.) é apenas
    // semente inicial — depois da edição, o banco é a fonte da verdade.
    const { data: existingProfile } = await supabase
      .from("users")
      .select("nome, foto_url")
      .eq("id", session.user.id)
      .maybeSingle();
    const existingNome = existingProfile?.nome?.trim() || null;
    const existingFoto = existingProfile?.foto_url?.trim() || null;
    const nomeToWrite = existingNome ?? fullName;
    const fotoToWrite = existingFoto ?? avatarUrl;

    const effectiveInsight = insight
      ? {
          perfilSecundario: insight.perfilSecundario,
          afinidades: insight.afinidades as string[],
          mentores: insight.mentores as string[],
          scores: insight.scores,
        }
      : storedInsight
        ? {
            perfilSecundario: storedInsight.perfilSecundario,
            afinidades: storedInsight.afinidades,
            mentores: storedInsight.mentores,
            scores: storedInsight.scores,
          }
        : null;
    const insightFields = effectiveInsight
      ? {
          perfil_secundario: effectiveInsight.perfilSecundario,
          afinidades: effectiveInsight.afinidades,
          mentores_recomendados: effectiveInsight.mentores,
          insight_scores: effectiveInsight.scores,
          insight_at: new Date().toISOString(),
        }
      : {};

    // Try a direct UPDATE first (the row is created by the handle_new_user
    // trigger on signup, so UPDATE is the common path).
    const { data: updated, error: updateError } = await supabase
      .from("users")
      .update({
        email: session.user.email ?? null,
        nome: nomeToWrite,
        foto_url: fotoToWrite,
        onboarding_completo: true,
        mentor,
        perfil,
        ...insightFields,
      })
      .eq("id", session.user.id)
      .select("onboarding_completo");

    if (updateError) {
      console.warn("[mirrorly] markOnboardingCompleted UPDATE failed", updateError);
    }

    // If no row was updated (trigger didn't run, race condition), upsert it.
    if (!updated || updated.length === 0) {
      const { error: upsertError } = await supabase
        .from("users")
        .upsert(
          {
            id: session.user.id,
            email: session.user.email ?? null,
            nome: nomeToWrite,
            foto_url: fotoToWrite,
            onboarding_completo: true,
            mentor,
            perfil,
            ...insightFields,
          },
          { onConflict: "id" },
        );
      if (upsertError) {
        console.warn("[mirrorly] markOnboardingCompleted UPSERT failed", upsertError);
        return false;
      }
    }

    const { data: row, error: readError } = await supabase
      .from("users")
      .select("onboarding_completo")
      .eq("id", session.user.id)
      .maybeSingle();

    if (readError) {
      console.warn("[mirrorly] markOnboardingCompleted verification failed", readError);
      return false;
    }

    const ok = row?.onboarding_completo === true;
    if (!ok) {
      console.warn("[mirrorly] markOnboardingCompleted: flag still false after write", row);
    }

    // Replay onboarding answers so progresso/ranking pick up the 12 verdades.
    if (ok) {
      await persistOnboardingRespostas(session.user.id, mentor);
    }

    return ok;
  } catch (err) {
    console.warn("[mirrorly] markOnboardingCompleted failed", err);
    return false;
  }
}

/**
 * Smart router for the "Acessar o App" CTA.
 *
 * Flow:
 *  - Not logged in           → /auth
 *  - Logged in, onboarding=false → open the demo (fase 1) on the landing
 *  - Logged in, onboarding=true  → /app
 */
export async function goToApp(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const { data } = await supabase.auth.getSession();
    const session = data.session;

    if (!session) {
      window.location.href = "/auth";
      return;
    }

    const { data: row } = await supabase
      .from("users")
      .select("onboarding_completo")
      .eq("id", session.user.id)
      .maybeSingle();

    if (row?.onboarding_completo) {
      window.location.href = "/app";
      return;
    }

    // Logged in but onboarding pending — make sure we're on the landing
    // and open the demo (phase 1).
    if (window.location.pathname !== "/") {
      window.location.href = "/";
      return;
    }
    openMirrorlySession();
  } catch (err) {
    console.warn("[mirrorly] goToApp failed", err);
    window.location.href = "/auth";
  }
}
