import {
  buildProbabilisticReads,
  detectRecurringThemes,
  detectsIntentionWithoutAction,
  intensityFromCount,
  type IntensityTier,
  type Recurring,
} from "@/lib/mirrorly-patterns";

export type HistoricoTurn = {
  pergunta?: string;
  resposta?: string;
  insight?: string;
  createdAt?: string;
};

export async function fetchNextQuestion(args: {
  mentor: string | null;
  historico: HistoricoTurn[];
  respostasOnboarding?: { pergunta: string; resposta: string }[];
  totalRespostas?: number;
  /**
   * ISO timestamp da última resposta do usuário. Usado para detectar
   * gap (retomada de sessão após pausa) e gerar pergunta de continuidade
   * contextual em vez de uma pergunta genérica.
   */
  lastInteractionAt?: string | null;
}): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const onboarding = args.respostasOnboarding ?? [];
    const padroes: Recurring[] = detectRecurringThemes({
      historico: args.historico,
      onboarding,
    });
    const intencaoSemAcao = detectsIntentionWithoutAction({
      historico: args.historico,
      onboarding,
    });
    const leiturasProbabilisticas = buildProbabilisticReads({
      historico: args.historico,
      onboarding,
    });
    const total =
      typeof args.totalRespostas === "number"
        ? args.totalRespostas
        : args.historico.length;
    const intensidade: IntensityTier = intensityFromCount(total);

    // Detecta retomada: gap >= 4h desde a última interação. Quando há gap,
    // sinaliza ao prompt para gerar pergunta que amarra explicitamente no
    // tema/conflito/decisão da conversa anterior, em vez de uma pergunta
    // genérica desconectada.
    const lastTs = args.lastInteractionAt
      ? Date.parse(args.lastInteractionAt)
      : args.historico.length > 0
        ? Date.parse(args.historico[args.historico.length - 1]?.createdAt ?? "")
        : NaN;
    const gapHours = Number.isFinite(lastTs)
      ? Math.max(0, (Date.now() - lastTs) / 3_600_000)
      : 0;
    const retomadaSessao = gapHours >= 4 && args.historico.length > 0;
    const horasDesdeUltima = retomadaSessao ? Math.round(gapHours) : 0;

    const res = await fetch("/api/public/next-question", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mentor: args.mentor,
        historico: args.historico,
        respostasOnboarding: onboarding,
        padroes,
        intencaoSemAcao,
        leiturasProbabilisticas,
        totalRespostas: total,
        intensidade,
        retomadaSessao,
        horasDesdeUltima,
      }),
    });
    if (!res.ok) {
      console.warn("[mirrorly] next-question failed", res.status);
      return null;
    }
    const data = (await res.json()) as { pergunta?: string };
    const p = (data.pergunta ?? "").trim();
    return p || null;
  } catch (err) {
    console.warn("[mirrorly] next-question error", err);
    return null;
  }
}