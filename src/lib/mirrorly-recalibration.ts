import { supabase } from "@/integrations/supabase/client";

export type BehavioralTrends = {
  clareza?: number;
  fuga?: number;
  impulsividade?: number;
  controle?: number;
  validacao_externa?: number;
  vulnerabilidade?: number;
  acao_vs_paralisia?: number;
  consistencia?: number;
};

export type ProfileSnapshot = {
  dominante: string | null;
  secundario: string | null;
  emergente: string | null;
  recalibratedAt: string | null;
  behavioralTrends: BehavioralTrends | null;
  hasRecentChange: boolean;
  changeNarrative: string | null;
};

const ACK_KEY_PREFIX = "mirrorly:profile-ack:";

function ackKey(userId: string): string {
  return `${ACK_KEY_PREFIX}${userId}`;
}

export function readAckSnapshotId(userId: string): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(ackKey(userId));
}

export function writeAckSnapshotId(userId: string, snapshotId: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(ackKey(userId), snapshotId);
  } catch {
    /* noop */
  }
}

function buildNarrative(args: {
  prevDominant: string | null;
  newDominant: string | null;
  trends: BehavioralTrends | null;
}): string {
  const t = args.trends ?? {};
  const high = (n: number | undefined) => (n ?? 0) >= 0.45;
  const low = (n: number | undefined) => (n ?? 0) <= 0.2;

  const sinais: string[] = [];
  if (high(t.controle)) sinais.push("mais necessidade de controle e estrutura");
  if (high(t.fuga)) sinais.push("mais movimentos de adiamento");
  if (high(t.impulsividade)) sinais.push("mais reações rápidas e impulso");
  if (high(t.validacao_externa)) sinais.push("mais peso da opinião externa");
  if (high(t.vulnerabilidade)) sinais.push("mais vulnerabilidade exposta");
  if (high(t.clareza)) sinais.push("mais clareza emocional");
  if (high(t.acao_vs_paralisia)) sinais.push("mais ação concreta");
  if (low(t.impulsividade)) sinais.push("menos impulsividade emocional");

  const corpo =
    sinais.length > 0
      ? `Nas últimas semanas, suas respostas mostraram ${sinais.slice(0, 2).join(" e ")}.`
      : "Suas últimas respostas indicam uma virada sutil no padrão emocional.";

  if (args.newDominant) {
    return `${corpo} Novo perfil dominante: ${args.newDominant}.`;
  }
  return corpo;
}

export async function loadProfileSnapshot(): Promise<ProfileSnapshot | null> {
  if (typeof window === "undefined") return null;
  try {
    const { data: sess } = await supabase.auth.getSession();
    const session = sess.session;
    if (!session) return null;

    const [{ data: user }, { data: history }] = await Promise.all([
      supabase
        .from("users")
        .select(
          "perfil, perfil_secundario, emerging_profile, behavioral_trends, recalibrated_at",
        )
        .eq("id", session.user.id)
        .maybeSingle(),
      supabase
        .from("user_profile_evolution")
        .select("id, dominant_profile, created_at")
        .eq("user_id", session.user.id)
        .order("created_at", { ascending: false })
        .limit(2),
    ]);

    const dominante = (user?.perfil as string | null) ?? null;
    const secundario = (user?.perfil_secundario as string | null) ?? null;
    const emergente = (user?.emerging_profile as string | null) ?? null;
    const recalibratedAt = (user?.recalibrated_at as string | null) ?? null;
    const trends = (user?.behavioral_trends as BehavioralTrends | null) ?? null;

    let hasRecentChange = false;
    let narrative: string | null = null;
    if (history && history.length >= 2) {
      const latest = history[0];
      const prev = history[1];
      if (
        latest.dominant_profile &&
        prev.dominant_profile &&
        latest.dominant_profile !== prev.dominant_profile
      ) {
        const ack = readAckSnapshotId(session.user.id);
        hasRecentChange = ack !== latest.id;
        narrative = buildNarrative({
          prevDominant: prev.dominant_profile,
          newDominant: latest.dominant_profile,
          trends,
        });
      }
    }

    return {
      dominante,
      secundario,
      emergente,
      recalibratedAt,
      behavioralTrends: trends,
      hasRecentChange,
      changeNarrative: narrative,
    };
  } catch (err) {
    console.warn("[mirrorly] loadProfileSnapshot failed", err);
    return null;
  }
}

export async function acknowledgeLatestSnapshot(): Promise<void> {
  if (typeof window === "undefined") return;
  try {
    const { data: sess } = await supabase.auth.getSession();
    const session = sess.session;
    if (!session) return;
    const { data } = await supabase
      .from("user_profile_evolution")
      .select("id")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (data?.id) writeAckSnapshotId(session.user.id, data.id);
  } catch {
    /* noop */
  }
}