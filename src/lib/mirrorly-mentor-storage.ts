import type { StoredMirrorlySession } from "@/lib/mirrorly-session-storage";

const KEY = "mirrorly:primary-mentor";

export const MENTOR_LABELS = [
  "Finanças e Investimentos",
  "Foco e Disciplina",
  "Clareza e Direção",
  "Autossabotagem",
  "Vida Social",
  "Ansiedade e Controle Mental",
  "Carreira e Negócios",
  "Gestão e Liderança",
  "Fé, Propósito e Direção Espiritual",
  "Mentalidade e Crescimento",
  "Inteligência Emocional",
  "Empreendedorismo Cristão",
] as const;

export type MentorLabel = (typeof MENTOR_LABELS)[number];

/**
 * Nomenclatura oficial de exibição (UI) — atualizada para a nova arquitetura
 * estratégica de mentores. Não altera as chaves internas (MentorLabel) usadas
 * em backend, persistência (Supabase/localStorage), prompts e integrações;
 * apenas redefine como cada mentor aparece na interface.
 */
export const MENTOR_DISPLAY_NAMES: Record<MentorLabel, string> = {
  "Finanças e Investimentos": "Finanças e Investimentos",
  "Foco e Disciplina": "Foco e Disciplina",
  "Clareza e Direção": "Clareza e Direção",
  "Autossabotagem": "Autossabotagem",
  "Vida Social": "Vida Social",
  "Ansiedade e Controle Mental": "Ansiedade",
  "Carreira e Negócios": "Carreira e Negócios",
  "Gestão e Liderança": "Gestão e Liderança",
  "Fé, Propósito e Direção Espiritual": "Fé e Propósito",
  "Mentalidade e Crescimento": "Mentalidade",
  "Inteligência Emocional": "Inteligência Emocional",
  "Empreendedorismo Cristão": "Empreend. Cristão",
};

export function getMentorDisplayName(label: MentorLabel): string {
  return MENTOR_DISPLAY_NAMES[label] ?? label;
}

/** Lista oficial de mentores na ordem estratégica para exibição na UI. */
export const MENTOR_DISPLAY_ORDER: MentorLabel[] = [
  "Mentalidade e Crescimento",
  "Foco e Disciplina",
  "Clareza e Direção",
  "Autossabotagem",
  "Vida Social",
  "Ansiedade e Controle Mental",
  "Carreira e Negócios",
  "Gestão e Liderança",
  "Fé, Propósito e Direção Espiritual",
  "Finanças e Investimentos",
  "Inteligência Emocional",
  "Empreendedorismo Cristão",
];

const KEYWORDS: Record<MentorLabel, RegExp[]> = {
  "Finanças e Investimentos": [
    /\b(dinheiro|grana|sal[aá]rio|d[ií]vida|investir|investimento|renda|finan[cç]as?|conta|gastar|economi)\w*/i,
  ],
  "Foco e Disciplina": [
    /\b(foco|distra|disciplina|rotina|h[aá]bito|consist[eê]ncia|prioridad)\w*/i,
  ],
  "Clareza e Direção": [
    /\b(prop[oó]sito|sentido|dire[cç][aã]o|clareza|caminho|missao|visa[oõ])\w*/i,
  ],
  "Autossabotagem": [
    /\b(sabotag|adi[ao]|procrastina|preg[uí][cç]|comport|impulso|v[ií]cio)\w*/i,
  ],
  "Vida Social": [
    /\b(relacion|amor|parceir[oa]|namor|fam[ií]lia|amig[oa]|sozinh[oa]|conex|convivi)\w*/i,
  ],
  "Ansiedade e Controle Mental": [
    /\b(ansiedad|medo|p[aâ]nico|insegur|preocupa|estresse|nervos|cabe[cç]a|mente|mindset)\w*/i,
  ],
  "Carreira e Negócios": [
    /\b(empresa|neg[oó]cio|empreend|cliente|produto|startup|projeto|servi[cç]o)\w*/i,
  ],
  "Gestão e Liderança": [
    /\b(l[ií]der|lideran|equipe|time|gest[aã]o|chefe|comand|coorden|influ[eê]ncia)\w*/i,
  ],
  "Fé, Propósito e Direção Espiritual": [
    /\b(deus|alma|esp[ií]rit|f[eé]|ora[cç][aã]o|sagrado|divin|batalha|inimigo)\w*/i,
  ],
  "Mentalidade e Crescimento": [
    /\b(cren[cç]a|mindset|crescer|evolu|aprend|consci[eê]nci|autoconfian)\w*/i,
  ],
  "Inteligência Emocional": [
    /\b(emo[cç][aã]o|sentiment|reativ|regul|matur|autoconscien|empat|comunica|conflit)\w*/i,
  ],
  "Empreendedorismo Cristão": [
    /\b(crist|igreja|jesus|reino|evangelh|miss[aã]o|servir)\w*/i,
  ],
};

/** Mapeia labels antigos para os novos para compatibilidade. */
const LEGACY_MAP: Record<string, MentorLabel> = {
  Mentalidade: "Mentalidade e Crescimento",
  Comportamento: "Autossabotagem",
  "Comportamento e Autossabotagem": "Autossabotagem",
  Espiritual: "Fé, Propósito e Direção Espiritual",
  "Batalha Espiritual": "Fé, Propósito e Direção Espiritual",
  Empreendedorismo: "Carreira e Negócios",
  "Empreendedorismo e Negócios": "Carreira e Negócios",
  Liderança: "Gestão e Liderança",
  Vendas: "Inteligência Emocional",
  Relacionamentos: "Vida Social",
  "Relacionamentos e Vida Social": "Vida Social",
};

/**
 * Heurística simples para identificar o mentor primário a partir
 * das respostas do onboarding (3 fases) + retorno da IA.
 */
export function inferPrimaryMentor(
  stored: StoredMirrorlySession | null,
): MentorLabel {
  if (!stored) return "Mentalidade e Crescimento";
  const corpus = [
    ...Object.values(stored.answers ?? {}),
    stored.apiResponse ?? "",
  ]
    .join(" ")
    .toLowerCase();

  let bestLabel: MentorLabel = "Mentalidade e Crescimento";
  let bestScore = 0;
  for (const label of MENTOR_LABELS) {
    const score = KEYWORDS[label].reduce((acc, rx) => {
      const matches = corpus.match(rx);
      return acc + (matches ? matches.length : 0);
    }, 0);
    if (score > bestScore) {
      bestScore = score;
      bestLabel = label;
    }
  }
  return bestLabel;
}

export function getStoredPrimaryMentor(): MentorLabel | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    if ((MENTOR_LABELS as readonly string[]).includes(raw)) {
      return raw as MentorLabel;
    }
    if (raw in LEGACY_MAP) {
      const mapped = LEGACY_MAP[raw];
      try {
        window.localStorage.setItem(KEY, mapped);
      } catch {
        /* noop */
      }
      return mapped;
    }
    return null;
  } catch {
    return null;
  }
}

export function setPrimaryMentor(label: MentorLabel): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, label);
  } catch {
    /* noop */
  }
}

/** Retorna o mentor armazenado ou infere a partir da sessão. */
export function resolvePrimaryMentor(
  stored: StoredMirrorlySession | null,
): MentorLabel {
  const cached = getStoredPrimaryMentor();
  if (cached) return cached;
  const inferred = inferPrimaryMentor(stored);
  setPrimaryMentor(inferred);
  return inferred;
}