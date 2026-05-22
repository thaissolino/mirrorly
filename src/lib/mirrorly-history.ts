import { supabase } from "@/integrations/supabase/client";

export type EspelhoTurn = {
  pergunta: string;
  resposta: string;
  insight: string | null;
  createdAt: string;
};

/**
 * Carrega TODAS as trocas (pergunta + resposta + insight) reais do usuário
 * autenticado — onboarding + ciclo contínuo de espelho — em ordem
 * cronológica. Histórico = TODAS as verdades encaradas, sem filtro de fase.
 * Insights são pareados ao turno por proximidade temporal (created_at).
 *
 * FONTE ÚNICA: a contagem oficial de verdades segue o número de linhas em
 * `respostas` (refletido também em `progresso.total_respostas`), garantindo
 * que Reflexo, Histórico, Home e Ranking exibam o mesmo número.
 */
export async function loadEspelhoHistory(
  limit = 5000,
  mentor?: string | null,
): Promise<EspelhoTurn[]> {
  if (typeof window === "undefined") return [];
  try {
    const { data: sess } = await supabase.auth.getSession();
    const session = sess.session;
    if (!session) return [];

    let respostasQuery = supabase
      .from("respostas")
      .select("pergunta, resposta, created_at, mentor")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: true })
      .limit(limit);
    let insightsQuery = supabase
      .from("insights")
      .select("texto, created_at, mentor")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: true })
      .limit(limit * 2);
    if (mentor && mentor.trim()) {
      const m = mentor.trim();
      respostasQuery = respostasQuery.eq("mentor", m);
      // Insights desse mentor OU legados sem mentor (compat retroativa).
      insightsQuery = insightsQuery.or(`mentor.eq.${m},mentor.is.null`);
    }
    const [{ data: respostas }, { data: insights }] = await Promise.all([
      respostasQuery,
      insightsQuery,
    ]);

    if (!respostas) return [];

    const insightsList = (insights ?? []).filter(
      (i) => i.texto && i.created_at,
    ) as { texto: string; created_at: string }[];

    return respostas
      .filter((r) => r.pergunta && r.resposta && r.created_at)
      .map((r) => {
        const respTime = new Date(r.created_at as string).getTime();
        // Pareia com o insight mais próximo posterior (até 60s depois).
        const match = insightsList.find((i) => {
          const t = new Date(i.created_at).getTime();
          return t >= respTime && t - respTime < 60_000;
        });
        return {
          pergunta: r.pergunta as string,
          resposta: r.resposta as string,
          insight: match?.texto ?? null,
          createdAt: r.created_at as string,
        };
      });
  } catch (err) {
    console.warn("[mirrorly] loadEspelhoHistory failed", err);
    return [];
  }
}