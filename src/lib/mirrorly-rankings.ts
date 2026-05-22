import { supabase } from "@/integrations/supabase/client";
import type { MentorLabel } from "@/lib/mirrorly-mentor-storage";

export type RankingRow = {
  user_id: string;
  mentor_label: string;
  nivel_consciencia: number;
  verdades_encaradas: number;
  estagio: string | null;
  last_activity_at: string | null;
  display_name: string;
  display_avatar: string | null;
  display_mode: "real" | "anonymous";
  is_demo?: boolean;
};

export type RankingSortBy =
  | "nivel"
  | "verdades"
  | "atividade";

export type RankingPrefs = {
  display_mode: "real" | "anonymous";
  anonymous_handle: string | null;
  public_handle: string | null;
};

// ============================================================
// ESTÁGIOS OFICIAIS POR MENTOR (mapeamento canônico do Mirrorly)
// ============================================================
// 1–20  → Despertar
// 21–40 → Ruptura
// 41–60 → Reconstrução
// 61–80 → Expansão
// 81–90 → Ascensão
// 91–95 → Identidade
// 96–98 → Elite
// 99–100 → Maestria
export type StageLabel =
  | "Despertar"
  | "Ruptura"
  | "Reconstrução"
  | "Expansão"
  | "Ascensão"
  | "Identidade"
  | "Elite"
  | "Maestria";

export type StageTier =
  | "despertar"
  | "ruptura"
  | "reconstrucao"
  | "expansao"
  | "ascensao"
  | "identidade"
  | "elite"
  | "maestria";

export function getStageLabel(nivel: number): {
  label: StageLabel;
  tier: StageTier;
} {
  const lvl = Math.max(0, Math.min(100, Math.round(nivel || 0)));
  if (lvl >= 99) return { label: "Maestria", tier: "maestria" };
  if (lvl >= 96) return { label: "Elite", tier: "elite" };
  if (lvl >= 91) return { label: "Identidade", tier: "identidade" };
  if (lvl >= 81) return { label: "Ascensão", tier: "ascensao" };
  if (lvl >= 61) return { label: "Expansão", tier: "expansao" };
  if (lvl >= 41) return { label: "Reconstrução", tier: "reconstrucao" };
  if (lvl >= 21) return { label: "Ruptura", tier: "ruptura" };
  return { label: "Despertar", tier: "despertar" };
}

// ============================================================
// PRESTÍGIO GLOBAL (camada paralela pós-maestria)
// ============================================================
// Maestria oficial agora exige 409 verdades. Prestígio global
// só inicia após 500 verdades totais.
//
// 0–499     → Sem prestígio global
// 500–999   → Ápice
// 1000–1999 → Domínio
// 2000–3499 → Arquiteto
// 3500–4999 → Transcendência
// 5000+     → Lenda
export type GlobalPrestigeTier =
  | "apice"
  | "dominio"
  | "arquiteto"
  | "transcendencia"
  | "lenda";

export type GlobalPrestige = {
  label: "Ápice" | "Domínio" | "Arquiteto" | "Transcendência" | "Lenda";
  tier: GlobalPrestigeTier;
} | null;

export function getGlobalPrestige(verdadesTotais: number): GlobalPrestige {
  const v = Math.max(0, Math.floor(verdadesTotais || 0));
  if (v >= 5000) return { label: "Lenda", tier: "lenda" };
  if (v >= 3500) return { label: "Transcendência", tier: "transcendencia" };
  if (v >= 2000) return { label: "Arquiteto", tier: "arquiteto" };
  if (v >= 1000) return { label: "Domínio", tier: "dominio" };
  if (v >= 500) return { label: "Ápice", tier: "apice" };
  return null;
}

function sortRows(rows: RankingRow[], sortBy: RankingSortBy): RankingRow[] {
  return [...rows].sort((a, b) => {
    if (sortBy === "verdades") {
      if (b.verdades_encaradas !== a.verdades_encaradas)
        return b.verdades_encaradas - a.verdades_encaradas;
      if (b.nivel_consciencia !== a.nivel_consciencia)
        return b.nivel_consciencia - a.nivel_consciencia;
      return (b.last_activity_at ?? "").localeCompare(a.last_activity_at ?? "");
    }
    if (sortBy === "atividade") {
      return (b.last_activity_at ?? "").localeCompare(a.last_activity_at ?? "");
    }
    // nivel
    if (b.nivel_consciencia !== a.nivel_consciencia)
      return b.nivel_consciencia - a.nivel_consciencia;
    if (b.verdades_encaradas !== a.verdades_encaradas)
      return b.verdades_encaradas - a.verdades_encaradas;
    return (b.last_activity_at ?? "").localeCompare(a.last_activity_at ?? "");
  });
}

/**
 * Busca o top N do leaderboard. Se mentorLabel for fornecido, filtra por
 * mentor; caso contrário, agrega por usuário somando todos os mentores.
 */
export async function fetchMentorLeaderboard(args: {
  mentorLabel?: MentorLabel | null;
  sortBy?: RankingSortBy;
  limit?: number;
}): Promise<RankingRow[]> {
  const sortBy = args.sortBy ?? "nivel";
  const limit = args.limit ?? 100;

  let query = supabase.from("public_rankings").select("*");
  if (args.mentorLabel) {
    query = query.eq("mentor_label", args.mentorLabel);
  }

  // Ordenação primária + tiebreakers
  if (sortBy === "nivel") {
    query = query
      .order("nivel_consciencia", { ascending: false })
      .order("verdades_encaradas", { ascending: false })
      .order("last_activity_at", { ascending: false, nullsFirst: false });
  } else if (sortBy === "verdades") {
    query = query
      .order("verdades_encaradas", { ascending: false })
      .order("nivel_consciencia", { ascending: false })
      .order("last_activity_at", { ascending: false, nullsFirst: false });
  } else {
    query = query
      .order("last_activity_at", { ascending: false, nullsFirst: false })
      .order("nivel_consciencia", { ascending: false });
  }

  query = query.limit(limit);

  const { data, error } = await query;
  if (error) {
    console.warn("[mirrorly] fetchMentorLeaderboard failed", error);
    return [];
  }
  const real = (data ?? []) as RankingRow[];
  return sortRows(real, sortBy).slice(0, limit);
}

/**
 * Busca o ranking global agregado.
 * Critério principal: VERDADES ENCARADAS TOTAIS (soma de todos os mentores).
 * Inclui usuários reais + espelhos simulados (sinalizados is_demo).
 */
export async function fetchGlobalLeaderboard(limit = 100): Promise<
  Array<RankingRow & { mentores_ativos: number }>
> {
  const { data, error } = await supabase
    .from("public_rankings")
    .select("*")
    .limit(2000);
  if (error) console.warn("[mirrorly] fetchGlobalLeaderboard failed", error);

  const allRows = (data ?? []) as RankingRow[];

  const map = new Map<
    string,
    RankingRow & { mentores_ativos: number; soma_nivel: number }
  >();
  for (const r of allRows) {
    const cur = map.get(r.user_id);
    if (!cur) {
      map.set(r.user_id, {
        ...r,
        mentores_ativos: 1,
        soma_nivel: r.nivel_consciencia,
      });
    } else {
      cur.verdades_encaradas += r.verdades_encaradas;
      cur.mentores_ativos += 1;
      cur.soma_nivel += r.nivel_consciencia;
      cur.nivel_consciencia = Math.round(cur.soma_nivel / cur.mentores_ativos);
      if (
        r.last_activity_at &&
        (!cur.last_activity_at || r.last_activity_at > cur.last_activity_at)
      ) {
        cur.last_activity_at = r.last_activity_at;
      }
    }
  }

  return Array.from(map.values())
    .sort((a, b) => {
      // CRITÉRIO PRINCIPAL: Verdades Encaradas Totais
      if (b.verdades_encaradas !== a.verdades_encaradas)
        return b.verdades_encaradas - a.verdades_encaradas;
      if (b.nivel_consciencia !== a.nivel_consciencia)
        return b.nivel_consciencia - a.nivel_consciencia;
      return (b.last_activity_at ?? "").localeCompare(a.last_activity_at ?? "");
    })
    .slice(0, limit);
}

/**
 * Busca a posição do usuário em um mentor específico.
 */
export async function fetchUserPosition(args: {
  userId: string;
  mentorLabel: MentorLabel;
}): Promise<{ position: number; total: number; row: RankingRow | null }> {
  const all = await fetchMentorLeaderboard({
    mentorLabel: args.mentorLabel,
    limit: 5000,
  });
  const idx = all.findIndex((r) => r.user_id === args.userId);
  return {
    position: idx >= 0 ? idx + 1 : -1,
    total: all.length,
    row: idx >= 0 ? all[idx] : null,
  };
}

export async function fetchMyRanking(userId: string): Promise<RankingRow[]> {
  const { data, error } = await supabase
    .from("user_mentor_rankings")
    .select("*")
    .eq("user_id", userId);
  if (error) {
    console.warn("[mirrorly] fetchMyRanking failed", error);
    return [];
  }
  return (data ?? []).map((r) => ({
    user_id: r.user_id,
    mentor_label: r.mentor_label,
    nivel_consciencia: r.nivel_consciencia ?? 0,
    verdades_encaradas: r.verdades_encaradas ?? 0,
    estagio: r.estagio ?? null,
    last_activity_at: r.last_activity_at ?? null,
    display_name: "Você",
    display_avatar: null,
    display_mode: "real" as const,
  }));
}

export async function fetchMyRankingPrefs(userId: string): Promise<RankingPrefs> {
  const { data } = await supabase
    .from("user_ranking_prefs")
    .select("display_mode, anonymous_handle, public_handle")
    .eq("user_id", userId)
    .maybeSingle();
  return {
    display_mode: (data?.display_mode as "real" | "anonymous") ?? "real",
    anonymous_handle: data?.anonymous_handle ?? null,
    public_handle: (data as { public_handle?: string | null } | null)?.public_handle ?? null,
  };
}

export async function updateMyRankingPrefs(args: {
  userId: string;
  display_mode?: "real" | "anonymous";
  public_handle?: string | null;
}): Promise<void> {
  const patch: Record<string, unknown> = {
    user_id: args.userId,
    updated_at: new Date().toISOString(),
  };
  if (typeof args.display_mode !== "undefined") patch.display_mode = args.display_mode;
  if (typeof args.public_handle !== "undefined") patch.public_handle = args.public_handle;
  await supabase
    .from("user_ranking_prefs")
    .upsert(patch as never, { onConflict: "user_id" });
}