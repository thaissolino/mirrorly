import { supabase } from "@/integrations/supabase/client";
import { computeLevel } from "@/lib/mirrorly-progress";

/**
 * FONTE ÚNICA OFICIAL de progresso do usuário.
 *
 * Lê diretamente da tabela `progresso`, que é mantida pelo trigger
 * `trg_respostas_sync_progresso` no Supabase. Esse trigger conta TODAS
 * as linhas em `respostas` (com piso de 12 para usuários onboardados)
 * e calcula o nível via `compute_consciousness_level`.
 *
 * Por que importa: garante que o número de verdades e o nível mostrados
 * em Home, Reflexo, Histórico, Ranking, Evolução, mobile e desktop sejam
 * EXATAMENTE o mesmo — sem `+12` duplicado no frontend, sem filtro por
 * fase, sem cache local divergente.
 */
export type OfficialProgress = {
  totalRespostas: number;
  nivelConsciencia: number;
};

export async function loadOfficialProgress(): Promise<OfficialProgress | null> {
  if (typeof window === "undefined") return null;
  try {
    const { data: sess } = await supabase.auth.getSession();
    const session = sess.session;
    if (!session) return null;

    const { data, error } = await supabase
      .from("progresso")
      .select("total_respostas, nivel_consciencia")
      .eq("user_id", session.user.id)
      .maybeSingle();

    if (error || !data) return null;

    const total = Math.max(0, Number(data.total_respostas ?? 0));
    // Recomputa o nível localmente a partir do mesmo total — usa a MESMA
    // curva oficial do backend (TIERS), evitando divergência caso a coluna
    // `nivel_consciencia` esteja desatualizada por algum motivo.
    const nivel = computeLevel(total);
    return { totalRespostas: total, nivelConsciencia: nivel };
  } catch (err) {
    console.warn("[mirrorly] loadOfficialProgress failed", err);
    return null;
  }
}