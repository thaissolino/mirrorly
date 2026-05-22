const INITIAL_PHASE_ANSWERS = 12; // 3 fases × 4 perguntas

/**
 * Faixas oficiais de progressão (curva oficial Mirrorly v2).
 * Cada item: { upTo: nível máximo da faixa, perLevel: verdades por nível }
 * Total final para atingir nível 100: 4060 verdades.
 */
const TIERS: { upTo: number; perLevel: number }[] = [
  { upTo: 20, perLevel: 1 },    // Despertar      — 20 verdades
  { upTo: 40, perLevel: 3 },    // Ruptura        — 60 verdades  (acum 80)
  { upTo: 60, perLevel: 8 },    // Reconstrução   — 160 (acum 240)
  { upTo: 80, perLevel: 50 },   // Expansão       — 1000 (acum 1240)
  { upTo: 90, perLevel: 120 },  // Ascensão       — 1200 (acum 2440)
  { upTo: 95, perLevel: 180 },  // Identidade     — 900  (acum 3340)
  { upTo: 98, perLevel: 80 },   // Elite          — 240  (acum 3580)
  { upTo: 99, perLevel: 180 },  // Maestria 99    — 180  (acum 3760)
  { upTo: 100, perLevel: 300 }, // Maestria 100   — 300  (acum 4060)
];

/**
 * Calcula o nível de consciência com base no total real de respostas,
 * usando a curva oficial escalonada (TIERS).
 */
export function computeLevel(totalAnswers: number): number {
  let remaining = Math.max(0, Math.floor(totalAnswers));
  let level = 0;
  let prevUpTo = 0;
  for (const tier of TIERS) {
    const levelsInTier = tier.upTo - prevUpTo;
    const cost = levelsInTier * tier.perLevel;
    if (remaining >= cost) {
      level = tier.upTo;
      remaining -= cost;
      prevUpTo = tier.upTo;
    } else {
      level += Math.floor(remaining / tier.perLevel);
      return Math.min(100, level);
    }
  }
  return 100;
}

export function totalAnswersFor(history: number): number {
  return INITIAL_PHASE_ANSWERS + history;
}

/**
 * Quantas respostas faltam para subir 1 nível.
 * Retorna 0 se já está no nível máximo.
 */
export function answersToNextLevel(totalAnswers: number): number {
  const level = computeLevel(totalAnswers);
  if (level >= 100) return 0;
  // Procura o próximo total que aumenta o nível (até 300 — pior caso da curva)
  for (let extra = 1; extra <= 300; extra++) {
    if (computeLevel(totalAnswers + extra) > level) return extra;
  }
  return 300;
}

export function levelMessage(level: number): string {
  if (level <= 20) return "O despertar começou. Você abriu os olhos.";
  if (level <= 40) return "A ruptura é necessária. Você está quebrando padrões antigos.";
  if (level <= 60) return "A reconstrução está em curso. Algo novo se forma.";
  if (level <= 80) return "A expansão chegou. Sua consciência se alarga.";
  if (level <= 90) return "Ascensão. Você opera acima da média comum.";
  if (level <= 95) return "Identidade. Sua identidade agora é inegociável.";
  if (level <= 98) return "Elite. Poucos sustentam essa lucidez por tanto tempo.";
  return "Maestria. Você se tornou aquilo que reflete.";
}

export function levelTier(level: number): string {
  if (level <= 20) return "Despertar";
  if (level <= 40) return "Ruptura";
  if (level <= 60) return "Reconstrução";
  if (level <= 80) return "Expansão";
  if (level <= 90) return "Ascensão";
  if (level <= 95) return "Identidade";
  if (level <= 98) return "Elite";
  return "Maestria";
}

/**
 * Sistema narrativo premium de estágios de consciência.
 * Cada estágio tem identidade visual própria, descrição emocional,
 * gradiente, glow e símbolo característicos.
 */
export interface ConsciousnessStage {
  /** Identificador interno estável */
  key:
    | "despertar"
    | "ruptura"
    | "reconstrucao"
    | "expansao"
    | "ascensao"
    | "identidade"
    | "elite"
    | "maestria";
  /** Nome exibido em caixa alta */
  name: string;
  /** Faixa de níveis (inclusiva) */
  range: [number, number];
  /** Frase narrativa principal (1ª pessoa do mentor) */
  description: string;
  /** Subtítulo curto / tagline */
  tagline: string;
  /** Símbolo unicode discreto que representa o estágio */
  symbol: string;
  /** Gradiente CSS oficial do estágio (linear-gradient string) */
  gradient: string;
  /** Cor base oklch (para glow/border) */
  accent: string;
  /** Sombra/glow do badge */
  glow: string;
}

export const CONSCIOUSNESS_STAGES: ConsciousnessStage[] = [
  {
    key: "despertar",
    name: "Despertar",
    range: [1, 20],
    description:
      "Você começou a romper o automático. As primeiras verdades começam a emergir.",
    tagline: "O início da lucidez",
    symbol: "◐",
    gradient: "linear-gradient(135deg, oklch(0.72 0.14 240), oklch(0.78 0.16 270))",
    accent: "oklch(0.74 0.15 250)",
    glow: "0 0 24px oklch(0.74 0.15 250 / 0.45)",
  },
  {
    key: "ruptura",
    name: "Ruptura",
    range: [21, 40],
    description:
      "Você está quebrando padrões antigos. A transformação exige confronto.",
    tagline: "O confronto necessário",
    symbol: "✦",
    gradient: "linear-gradient(135deg, oklch(0.68 0.20 18), oklch(0.72 0.22 340))",
    accent: "oklch(0.70 0.21 350)",
    glow: "0 0 28px oklch(0.70 0.21 350 / 0.50)",
  },
  {
    key: "reconstrucao",
    name: "Reconstrução",
    range: [41, 60],
    description:
      "Uma nova identidade começa a ser construída. Disciplina e clareza ganham força.",
    tagline: "A nova fundação",
    symbol: "◈",
    gradient: "linear-gradient(135deg, oklch(0.72 0.16 200), oklch(0.78 0.18 230))",
    accent: "oklch(0.74 0.17 215)",
    glow: "0 0 28px oklch(0.74 0.17 215 / 0.50)",
  },
  {
    key: "expansao",
    name: "Expansão",
    range: [61, 80],
    description:
      "Você está assumindo seu verdadeiro potencial. Sua consciência agora molda sua direção.",
    tagline: "O território se amplia",
    symbol: "❖",
    gradient: "linear-gradient(135deg, oklch(0.74 0.18 265), oklch(0.80 0.20 295))",
    accent: "oklch(0.76 0.19 280)",
    glow: "0 0 32px oklch(0.76 0.19 280 / 0.55)",
  },
  {
    key: "ascensao",
    name: "Ascensão",
    range: [81, 90],
    description:
      "Sua evolução já não é comum. Você opera acima da média.",
    tagline: "Acima da média",
    symbol: "◆",
    gradient: "linear-gradient(135deg, oklch(0.78 0.16 85), oklch(0.82 0.18 60))",
    accent: "oklch(0.80 0.17 72)",
    glow: "0 0 34px oklch(0.80 0.17 72 / 0.55)",
  },
  {
    key: "identidade",
    name: "Identidade",
    range: [91, 95],
    description:
      "Sua identidade agora é inegociável. Você não cede mais ao que te diluía.",
    tagline: "Identidade soberana",
    symbol: "✷",
    gradient: "linear-gradient(135deg, oklch(0.82 0.05 290), oklch(0.88 0.08 270))",
    accent: "oklch(0.85 0.07 280)",
    glow: "0 0 38px oklch(0.85 0.07 280 / 0.60)",
  },
  {
    key: "elite",
    name: "Elite",
    range: [96, 98],
    description:
      "Você opera num plano que pouquíssimos sustentam. Lucidez rara, contínua.",
    tagline: "Plano da elite",
    symbol: "✺",
    gradient: "linear-gradient(135deg, oklch(0.82 0.16 95), oklch(0.88 0.14 110))",
    accent: "oklch(0.85 0.15 102)",
    glow: "0 0 42px oklch(0.85 0.15 102 / 0.65)",
  },
  {
    key: "maestria",
    name: "Maestria",
    range: [99, 100],
    description:
      "Você se tornou aquilo que reflete. Maestria absoluta sobre si mesmo.",
    tagline: "Maestria absoluta",
    symbol: "❂",
    gradient: "linear-gradient(135deg, oklch(0.95 0.04 90), oklch(0.92 0.08 270))",
    accent: "oklch(0.94 0.06 180)",
    glow: "0 0 48px oklch(0.94 0.06 180 / 0.75)",
  },
];

export function getStage(level: number): ConsciousnessStage {
  const lvl = Math.max(1, Math.min(100, Math.round(level || 1)));
  return (
    CONSCIOUSNESS_STAGES.find((s) => lvl >= s.range[0] && lvl <= s.range[1]) ??
    CONSCIOUSNESS_STAGES[0]
  );
}

export function getNextStage(level: number): ConsciousnessStage | null {
  const current = getStage(level);
  const idx = CONSCIOUSNESS_STAGES.findIndex((s) => s.key === current.key);
  if (idx < 0 || idx >= CONSCIOUSNESS_STAGES.length - 1) return null;
  return CONSCIOUSNESS_STAGES[idx + 1];
}

/** Progresso (0–1) dentro do estágio atual */
export function stageProgress(level: number): number {
  const stage = getStage(level);
  const [min, max] = stage.range;
  if (max === min) return 1;
  return Math.max(0, Math.min(1, (level - min + 1) / (max - min + 1)));
}