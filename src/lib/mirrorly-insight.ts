import { supabase } from "@/integrations/supabase/client";
import type { HistoricoTurn } from "@/lib/mirrorly-next-question";
import {
  buildProbabilisticReads,
  detectRecurringThemes,
  detectsIntentionWithoutAction,
  interpretPatterns,
} from "@/lib/mirrorly-patterns";
import { loadProfileSnapshot } from "@/lib/mirrorly-recalibration";

/**
 * Gera um insight curto, reflexivo e confrontador a partir da resposta do usuário.
 * Persiste o insight na tabela `insights` (associado ao auth.uid() quando logado).
 * Retorna o texto do insight, ou null em caso de falha.
 */
export async function generateInsight(args: {
  pergunta: string;
  resposta: string;
  mentor?: string | null;
  historico?: HistoricoTurn[];
  onboarding?: { resposta: string }[];
}): Promise<string | null> {
  if (typeof window === "undefined") return null;
  const resposta = (args.resposta ?? "").trim();
  if (resposta.length < 2) return null;

  try {
    // Inclui a resposta atual no escopo de detecção, para que padrões
    // visíveis nessa frase também entrem na interpretação.
    const historico: HistoricoTurn[] = [
      ...(args.historico ?? []),
      { pergunta: args.pergunta, resposta },
    ];
    const recurring = detectRecurringThemes({
      historico,
      onboarding: args.onboarding,
    });
    const padroes = interpretPatterns(recurring);
    const intencaoSemAcao = detectsIntentionWithoutAction({
      historico,
      onboarding: args.onboarding,
    });
    const leiturasProbabilisticas = buildProbabilisticReads({
      historico,
      onboarding: args.onboarding,
    });

    // Enriquecimento dinâmico — perfis vivos + tendências comportamentais.
    // Falha silenciosa: se não houver sessão ou snapshot, segue sem.
    const snap = await loadProfileSnapshot().catch(() => null);

    const res = await fetch("/api/public/insight", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pergunta: args.pergunta,
        resposta,
        mentor: args.mentor ?? null,
        padroes,
        intencaoSemAcao,
        leiturasProbabilisticas,
        perfilDominante: snap?.dominante ?? null,
        perfilSecundario: snap?.secundario ?? null,
        perfilEmergente: snap?.emergente ?? null,
        behavioralTrends: snap?.behavioralTrends ?? null,
        recalibratedAt: snap?.recalibratedAt ?? null,
      }),
    });

    if (!res.ok) {
      console.warn("[mirrorly] insight request failed", res.status);
      return null;
    }

    const data = (await res.json()) as { insight?: string };
    const text = (data.insight ?? "").trim();
    if (!text) return null;

    // Persist (best-effort) — só se houver sessão.
    try {
      const { data: sess } = await supabase.auth.getSession();
      const session = sess.session;
      if (session) {
        await supabase.from("insights").insert({
          user_id: session.user.id,
          texto: text,
        });
      }
    } catch (err) {
      console.warn("[mirrorly] insight persist failed", err);
    }

    return text;
  } catch (err) {
    console.warn("[mirrorly] insight generation failed", err);
    return null;
  }
}