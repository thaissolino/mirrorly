import type { HistoricoTurn } from "@/lib/mirrorly-next-question";

/** Tema recorrente detectado nas respostas do usuário. */
export type Recurring = { tema: string; ocorrencias: number; exemplos: string[] };

/** Tier de intensidade do espelho baseado em quantidade de interações. */
export type IntensityTier = "leve" | "direto" | "confrontador";

export type ProbabilisticRead = {
  leitura: string;
  confianca: "baixa" | "média" | "alta";
};

export function intensityFromCount(count: number): IntensityTier {
  if (count >= 16) return "confrontador";
  if (count >= 6) return "direto";
  return "leve";
}

// Léxico de temas comportamentais. Cada chave agrupa palavras-gatilho.
// Detecção é client-side (rápida, barata) e serve apenas para enriquecer o
// prompt — o modelo continua sendo a inteligência principal.
const THEME_LEXICON: Record<string, string[]> = {
  procrastinação: [
    "depois", "amanhã", "deixar pra", "deixo pra", "adiar", "adio",
    "procrastin", "mais tarde", "outro dia", "nunca tenho tempo",
    "tô sem tempo", "estou sem tempo",
  ],
  medo: [
    "medo", "receio", "tenho medo", "com medo", "assustad", "pavor",
    "inseguran", "inseguro", "insegura",
  ],
  autossabotagem: [
    "me sabot", "sabot", "me boicot", "boicot", "me atrapal",
    "me derrub", "estrag", "estrago tudo",
  ],
  fuga: [
    "não sei", "talvez", "sei lá", "se eu", "podia ser", "fugindo",
    "evitar", "evit ", "ignor",
  ],
  comodismo: [
    "conforto", "zona de conforto", "acomodad", "preguiç", "cansad",
    "cansaço", "tô cansado", "estou cansado",
  ],
  família: [
    "pai", "mãe", "mae", "família", "familia", "filho", "filha",
    "irmão", "irma", "esposa", "marido", "namorad",
  ],
  trabalho: [
    "trabalho", "emprego", "chefe", "carreira", "profission",
    "demitir", "demitid", "salário", "salario",
  ],
  dinheiro: [
    "dinheiro", "grana", "renda", "investir", "investiment",
    "dívida", "divida", "financ", "boleto", "conta a pagar",
  ],
  controle: [
    "control", "preciso de control", "tudo sob control", "perfeito",
    "perfeic", "perfeccion",
  ],
  comparação: [
    "todo mundo", "os outros", "outras pessoas", "compar",
    "menos que", "melhor que",
  ],
  responsabilizar_outros: [
    "ninguém me", "ninguem me", "culpa do", "culpa dos", "culpa da",
    "por causa do", "por causa da", "se ele", "se ela",
  ],
  ação: [
    "vou fazer", "vou começar", "comecei", "fiz hoje", "consegui",
    "decidi", "tomei a decisão", "tomei a decisao",
  ],
};

const GROWTH_SIGNAL_LEXICON: Record<string, string[]> = {
  avanço: [
    "comecei", "fiz", "consegui", "avancei", "dei conta", "executei",
    "coloquei em prática", "cumpri", "andei", "melhorei",
  ],
  planejamento: [
    "planej", "organizando", "organizei", "estruturei", "mapeei", "anotei",
    "priorizei", "estou pensando com calma", "avaliando", "analisando",
  ],
  responsabilidade: [
    "eu preciso", "eu decidi", "assumo", "reconheço", "parte minha",
    "responsabilidade", "parei de culpar", "depende de mim",
  ],
  clareza: [
    "agora entendi", "ficou claro", "clareza", "percebi", "já sei",
    "faz sentido", "nomeei", "identifiquei",
  ],
};

const DEFENSE_SIGNAL_LEXICON: Record<string, string[]> = {
  evasão: [
    "não sei", "talvez", "sei lá", "depois vejo", "depois eu penso",
    "vamos ver", "qualquer coisa", "tanto faz",
  ],
  postergação: [
    "amanhã", "depois", "mais tarde", "quando der", "não é a hora",
    "ainda não", "outro momento",
  ],
  racionalização: [
    "faz sentido mas", "na teoria", "o problema é que", "eu até sei",
    "se fosse simples", "o contexto não ajuda",
  ],
  terceirização: [
    "ninguém me", "se ele", "se ela", "por causa de", "culpa de",
    "dependo de", "esperando alguém",
  ],
  rigidez: [
    "tem que", "precisa ser perfeito", "do jeito certo", "controle total",
    "não posso errar", "só começo quando",
  ],
};

function normalize(s: string): string {
  return (s ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

/**
 * Detecta temas recorrentes nas respostas do usuário (espelho + onboarding).
 * Considera "recorrente" qualquer tema com ≥ 2 ocorrências em respostas distintas.
 */
export function detectRecurringThemes(args: {
  historico: HistoricoTurn[];
  onboarding?: { resposta: string }[];
}): Recurring[] {
  const respostas = [
    ...(args.historico ?? []).map((t) => t.resposta ?? ""),
    ...(args.onboarding ?? []).map((o) => o.resposta ?? ""),
  ].filter((r) => r.trim().length > 0);

  if (respostas.length === 0) return [];

  const tally: Record<string, { count: number; exemplos: string[] }> = {};

  for (const resp of respostas) {
    const norm = normalize(resp);
    for (const [tema, gatilhos] of Object.entries(THEME_LEXICON)) {
      const hit = gatilhos.some((g) => norm.includes(normalize(g)));
      if (hit) {
        if (!tally[tema]) tally[tema] = { count: 0, exemplos: [] };
        tally[tema].count += 1;
        if (tally[tema].exemplos.length < 3) {
          tally[tema].exemplos.push(resp.slice(0, 120));
        }
      }
    }
  }

  return Object.entries(tally)
    .filter(([, v]) => v.count >= 2)
    .map(([tema, v]) => ({
      tema,
      ocorrencias: v.count,
      exemplos: v.exemplos,
    }))
    .sort((a, b) => b.ocorrencias - a.ocorrencias)
    .slice(0, 6);
}

/**
 * Detecta a AUSÊNCIA de tema "ação" combinada com presença forte de
 * intenção/queixa — útil pro prompt explicitar "fala muito X mas nunca Y".
 */
export function detectsIntentionWithoutAction(args: {
  historico: HistoricoTurn[];
  onboarding?: { resposta: string }[];
}): boolean {
  const themes = detectRecurringThemes(args);
  const growthSignals = detectGrowthSignals(args);
  const hasComplaint = themes.some((t) =>
    ["procrastinação", "medo", "autossabotagem", "comodismo", "fuga"].includes(t.tema),
  );
  const hasAction = themes.some((t) => t.tema === "ação");
  const hasMeaningfulProgress = growthSignals.some((signal) =>
    ["avanço", "planejamento", "responsabilidade", "clareza"].includes(signal),
  );
  return hasComplaint && !hasAction && !hasMeaningfulProgress;
}

/**
 * Interpretação psicológica (linguagem acessível, NÃO clínica) de cada tema.
 * Usada para enriquecer o insight com "o que esse comportamento revela" —
 * não é diagnóstico, é leitura de espelho.
 */
const THEME_INTERPRETATION: Record<string, string> = {
  procrastinação:
    "adiar é uma forma de não se expor ao risco de falhar — protege a autoimagem mantendo a possibilidade intacta",
  medo:
    "o medo aqui funciona como cinto de segurança: evita o tombo, mas também impede o movimento",
  autossabotagem:
    "estragar antes que o mundo estrague é uma maneira de manter o controle sobre o fracasso",
  fuga:
    "responder de forma vaga é um jeito de não se comprometer — sem compromisso não há cobrança",
  comodismo:
    "o conforto vira refúgio quando mudar parece mais assustador do que continuar insatisfeito",
  família:
    "trazer o outro pra cena às vezes é uma forma de dividir o peso de uma decisão que é só sua",
  trabalho:
    "o trabalho aparece como palco onde o valor pessoal está sendo medido — e isso pesa",
  dinheiro:
    "dinheiro vira linguagem de controle: enquanto o número não fecha, a vida fica em pausa",
  controle:
    "buscar controle total costuma ser um jeito de não sentir a vulnerabilidade de não saber",
  comparação:
    "comparar é tentar medir o próprio valor pelos olhos dos outros — e nunca dá certo",
  responsabilizar_outros:
    "colocar a causa fora é um alívio momentâneo, mas também devolve o poder de mudar pra fora",
  ação:
    "agir aparece, mas convive com freios — o movimento existe, só não é constante",
};

export type PatternInsight = {
  tema: string;
  ocorrencias: number;
  significado: string;
};

/**
 * Para cada padrão recorrente detectado, devolve a interpretação
 * psicológica acessível associada. Limita a 3 padrões mais fortes para
 * não saturar o prompt.
 */
export function interpretPatterns(recurring: Recurring[]): PatternInsight[] {
  return recurring
    .slice(0, 3)
    .map((r) => ({
      tema: r.tema,
      ocorrencias: r.ocorrencias,
      significado:
        THEME_INTERPRETATION[r.tema] ??
        "esse comportamento aparece com frequência e provavelmente cumpre uma função de proteção",
    }));
}

function collectSignalHits(
  respostas: string[],
  lexicon: Record<string, string[]>,
): string[] {
  return Object.entries(lexicon)
    .filter(([, gatilhos]) => {
      return respostas.some((resp) => {
        const norm = normalize(resp);
        return gatilhos.some((g) => norm.includes(normalize(g)));
      });
    })
    .map(([label]) => label);
}

function collectAllResponses(args: {
  historico: HistoricoTurn[];
  onboarding?: { resposta: string }[];
}): string[] {
  return [
    ...(args.historico ?? []).map((t) => t.resposta ?? ""),
    ...(args.onboarding ?? []).map((o) => o.resposta ?? ""),
  ].filter((r) => r.trim().length > 0);
}

export function detectGrowthSignals(args: {
  historico: HistoricoTurn[];
  onboarding?: { resposta: string }[];
}): string[] {
  return collectSignalHits(collectAllResponses(args), GROWTH_SIGNAL_LEXICON);
}

export function detectDefenseSignals(args: {
  historico: HistoricoTurn[];
  onboarding?: { resposta: string }[];
}): string[] {
  return collectSignalHits(collectAllResponses(args), DEFENSE_SIGNAL_LEXICON);
}

export function buildProbabilisticReads(args: {
  historico: HistoricoTurn[];
  onboarding?: { resposta: string }[];
}): ProbabilisticRead[] {
  const recurring = detectRecurringThemes(args);
  const growthSignals = detectGrowthSignals(args);
  const defenseSignals = detectDefenseSignals(args);
  const reads: ProbabilisticRead[] = [];

  if (growthSignals.includes("planejamento") && !defenseSignals.includes("postergação")) {
    reads.push({
      leitura: "há chance real de o usuário estar amadurecendo uma decisão com estratégia, e não apenas evitando agir",
      confianca: "média",
    });
  }

  if (growthSignals.length > 0) {
    reads.push({
      leitura: "existem sinais concretos de avanço, responsabilidade ou organização que merecem ser reconhecidos antes de qualquer confronto",
      confianca: growthSignals.length >= 2 ? "alta" : "média",
    });
  }

  if (
    recurring.some((t) => ["procrastinação", "medo", "autossabotagem", "fuga", "controle"].includes(t.tema)) ||
    defenseSignals.length > 0
  ) {
    reads.push({
      leitura: "também há indícios de proteção emocional por adiamento, rigidez, racionalização ou fuga, então o discurso pode estar defendendo algo",
      confianca: defenseSignals.length >= 2 ? "alta" : "média",
    });
  }

  if (defenseSignals.includes("terceirização")) {
    reads.push({
      leitura: "parte do impasse pode estar sendo colocada no ambiente ou nos outros para aliviar o peso da escolha pessoal",
      confianca: "média",
    });
  }

  if (reads.length === 0) {
    reads.push(
      {
        leitura: "o usuário pode estar apenas tentando organizar algo complexo e ainda sem linguagem precisa para isso",
        confianca: "baixa",
      },
      {
        leitura: "também é possível que exista alguma defesa sutil escondida na forma vaga ou controlada de responder",
        confianca: "baixa",
      },
    );
  }

  return reads.slice(0, 3);
}
