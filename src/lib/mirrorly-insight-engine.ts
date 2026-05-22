import type { MentorLabel } from "@/lib/mirrorly-mentor-storage";

/**
 * MIRRORLY INSIGHT ENGINE™ v3
 *
 * Sistema interno de leitura comportamental do onboarding.
 * 12 perguntas (3 fases × 4 perguntas), cada uma com 3 alternativas A/B/C.
 * Cada alternativa soma pontos invisíveis para perfis comportamentais,
 * afinidades complementares e — em alguns casos — diretamente para
 * mentores específicos. O usuário não vê pontuação nem cálculos.
 */

export type ProfileKey =
  | "Preparador Eterno"
  | "Pensador em Loop"
  | "Espelho Externo"
  | "Motor Acelerado"
  | "Arquiteto do Controle"
  | "Voz que Cala"
  | "Vulcão Interno"
  | "Potencial Represado";

export type AffinityKey =
  | "Afinidade Espiritual"
  | "Afinidade Financeira"
  | "Afinidade Empreendedora";

export type ScoreKey = ProfileKey | AffinityKey | MentorLabel | "Fé e Propósito";

export type EngineOption = {
  letter: "A" | "B" | "C";
  text: string;
  scores: Partial<Record<ScoreKey, number>>;
};

export type EngineQuestion = {
  id: string;
  prompt: string;
  options: [EngineOption, EngineOption, EngineOption];
};

export type EnginePhase = {
  key: "consciencia" | "direcao" | "identidade";
  index: 1 | 2 | 3;
  label: string;
  intro: string;
  cta: string;
  transition: string;
  questions: EngineQuestion[];
};

export const ENGINE_PHASES: EnginePhase[] = [
  {
    key: "consciencia",
    index: 1,
    label: "Comportamento e Decisão",
    intro: "Vamos começar entendendo como você decide e reage.",
    cta: "Avançar para Fase 2",
    transition: "Lendo seus padrões de decisão…",
    questions: [
      {
        id: "c1",
        prompt:
          "Quando uma decisão importante aparece, o que acontece dentro de você?",
        options: [
          {
            letter: "A",
            text: "Fico girando em volta da decisão até que ela perca o prazo ou alguém decida por mim.",
            scores: { "Pensador em Loop": 2, "Preparador Eterno": 1 },
          },
          {
            letter: "B",
            text: "Decido rápido. Pensar demais me parece perda de tempo.",
            scores: { "Motor Acelerado": 2, "Vulcão Interno": 1 },
          },
          {
            letter: "C",
            text: "Preciso ouvir alguém antes. Decidir sozinho me deixa inseguro.",
            scores: { "Espelho Externo": 2, "Voz que Cala": 1 },
          },
        ],
      },
      {
        id: "c2",
        prompt: "Qual é a desculpa que você usa com mais frequência — mesmo sem perceber?",
        options: [
          {
            letter: "A",
            text: "\"Ainda não é o momento certo.\" E o momento nunca chega.",
            scores: { "Preparador Eterno": 2, "Potencial Represado": 1 },
          },
          {
            letter: "B",
            text: "\"Preciso entender melhor antes de agir.\" E o pensamento nunca para.",
            scores: { "Pensador em Loop": 2, "Potencial Represado": 1 },
          },
          {
            letter: "C",
            text: "\"E se der errado?\" E o medo decide antes de você.",
            scores: { "Voz que Cala": 2, "Arquiteto do Controle": 1 },
          },
        ],
      },
      {
        id: "c3",
        prompt: "Quando a vida sai do roteiro que você planejou, o que você faz primeiro?",
        options: [
          {
            letter: "A",
            text: "Começo a reorganizar tudo imediatamente. O caos me incomoda demais.",
            scores: { "Arquiteto do Controle": 2, "Motor Acelerado": 1 },
          },
          {
            letter: "B",
            text: "Empurro com a barriga. Lidar agora é difícil demais.",
            scores: { "Preparador Eterno": 2, "Voz que Cala": 1 },
          },
          {
            letter: "C",
            text: "Reajo antes de pensar. A emoção chega antes do raciocínio.",
            scores: { "Vulcão Interno": 2, "Espelho Externo": 1 },
          },
        ],
      },
      {
        id: "c4",
        prompt: "Quando alguém te critica, o que de verdade acontece por dentro?",
        options: [
          {
            letter: "A",
            text: "Analiso tanto a crítica que ela vira um problema novo na minha cabeça.",
            scores: { "Pensador em Loop": 2, "Arquiteto do Controle": 1 },
          },
          {
            letter: "B",
            text: "Me afeta mais do que eu mostro. Finjo que não me importo, mas continuo remoendo isso depois.",
            scores: { "Vulcão Interno": 2, "Voz que Cala": 1 },
          },
          {
            letter: "C",
            text: "Fico preocupado com o que a pessoa está pensando de mim agora.",
            scores: { "Espelho Externo": 2, "Voz que Cala": 1 },
          },
        ],
      },
    ],
  },
  {
    key: "direcao",
    index: 2,
    label: "Contexto de Vida",
    intro: "Agora vamos mapear o que mais ocupa sua mente.",
    cta: "Avançar para Fase 3",
    transition: "Organizando sua direção…",
    questions: [
      {
        id: "d1",
        prompt: "Qual dessas frases te incomoda mais?",
        options: [
          {
            letter: "A",
            text: "\"Você ganha dinheiro, mas não constrói nada de verdade.\"",
            scores: { "Afinidade Financeira": 2, "Motor Acelerado": 1 },
          },
          {
            letter: "B",
            text: "\"Você sabe o que quer, mas age como se não soubesse.\"",
            scores: { "Potencial Represado": 2, "Preparador Eterno": 1 },
          },
          {
            letter: "C",
            text: "\"Você cuida de todo mundo menos de si mesmo.\"",
            scores: { "Vulcão Interno": 2, "Espelho Externo": 1 },
          },
        ],
      },
      {
        id: "d2",
        prompt: "Se você fosse completamente honesto sobre sua carreira hoje, o que diria?",
        options: [
          {
            letter: "A",
            text: "Quero construir algo meu. Trabalhar pra outro nunca foi o meu lugar.",
            scores: { "Afinidade Empreendedora": 2, "Potencial Represado": 1 },
          },
          {
            letter: "B",
            text: "Quero crescer onde estou e desenvolver minhas habilidades.",
            scores: { "Motor Acelerado": 2, "Arquiteto do Controle": 1 },
          },
          {
            letter: "C",
            text: "Ainda estou descobrindo o que quero. E isso me pesa.",
            scores: { "Preparador Eterno": 2, "Voz que Cala": 1 },
          },
        ],
      },
      {
        id: "d3",
        prompt: "Nos seus relacionamentos, qual padrão você reconhece em você?",
        options: [
          {
            letter: "A",
            text: "Prefiro resolver tudo sozinho. Depender de alguém me deixa exposto.",
            scores: { "Arquiteto do Controle": 2, "Voz que Cala": 1 },
          },
          {
            letter: "B",
            text: "Me perco nos outros. Às vezes não sei onde termino e onde o outro começa.",
            scores: { "Espelho Externo": 2, "Vulcão Interno": 1 },
          },
          {
            letter: "C",
            text: "Me sinto incompreendido com frequência. Como se ninguém realmente me visse.",
            scores: { "Voz que Cala": 2, "Preparador Eterno": 1 },
          },
        ],
      },
      {
        id: "d4",
        prompt: "Quando pensa em futuro, o que mais quer construir?",
        options: [
          {
            letter: "A",
            text: "Patrimônio real. Quero parar de trocar tempo por dinheiro.",
            scores: { "Afinidade Financeira": 2, "Afinidade Empreendedora": 1 },
          },
          {
            letter: "B",
            text: "Uma vida com propósito. Que quando eu olhar pra trás, faça sentido.",
            scores: { "Afinidade Espiritual": 2, "Potencial Represado": 1 },
          },
          {
            letter: "C",
            text: "Paz. Clareza. Parar de carregar tanto.",
            scores: { "Arquiteto do Controle": 2, "Voz que Cala": 1 },
          },
        ],
      },
    ],
  },
  {
    key: "identidade",
    index: 3,
    label: "Identidade e Reflexo",
    intro: "Para fechar, vamos ler quem você é hoje.",
    cta: "Ver Minha Análise",
    transition: "Analisando seu perfil…",
    questions: [
      {
        id: "i1",
        prompt: "Qual dessas verdades dói mais porque você sabe que é sua?",
        options: [
          {
            letter: "A",
            text: "Tenho potencial, mas não consigo transformar em ação.",
            scores: { "Potencial Represado": 3 },
          },
          {
            letter: "B",
            text: "\"Você produz sem parar, mas não sabe por quê.\"",
            scores: { "Motor Acelerado": 2, "Arquiteto do Controle": 1 },
          },
          {
            letter: "C",
            text: "\"Você carrega algo que nunca contou pra ninguém.\"",
            scores: { "Voz que Cala": 2, "Preparador Eterno": 1 },
          },
        ],
      },
      {
        id: "i2",
        prompt:
          "Quando pensa em propósito, o que você sente? Não o que você acha que deveria sentir. O que aparece de verdade.",
        options: [
          {
            letter: "A",
            text: "Uma sensação de que existe algo maior me guiando — mas ainda não consigo ver com clareza.",
            scores: { "Afinidade Espiritual": 2, "Potencial Represado": 1 },
          },
          {
            letter: "B",
            text: "Prefiro construir do que esperar por sinal. Ação é minha resposta.",
            scores: { "Motor Acelerado": 1, "Afinidade Empreendedora": 1 },
          },
          {
            letter: "C",
            text: "Uma distância de quem eu queria ser. Como se eu tivesse me perdido no caminho.",
            scores: { "Voz que Cala": 2, "Afinidade Espiritual": 1 },
          },
        ],
      },
      {
        id: "i3",
        prompt: "Quando você olha para suas metas, o que de fato enxerga?",
        options: [
          {
            letter: "A",
            text: "Uma lista de coisas que começam com energia e morrem no meio do caminho.",
            scores: { "Preparador Eterno": 2, "Potencial Represado": 1 },
          },
          {
            letter: "B",
            text: "Resultados. Mas nenhum descanso. A próxima meta já está esperando.",
            scores: { "Motor Acelerado": 2, "Arquiteto do Controle": 1 },
          },
          {
            letter: "C",
            text: "Confusão. Não sei bem o que quero — e isso me paralisa.",
            scores: { "Pensador em Loop": 2, "Voz que Cala": 1 },
          },
        ],
      },
      {
        id: "i4",
        prompt: "Se o seu maior obstáculo tivesse nome, qual seria?",
        options: [
          {
            letter: "A",
            text: "O julgamento dos outros — real ou imaginado.",
            scores: { "Espelho Externo": 2, "Voz que Cala": 1 },
          },
          {
            letter: "B",
            text: "A falta de clareza sobre o que realmente quero.",
            scores: { "Potencial Represado": 2, "Pensador em Loop": 1 },
          },
          {
            letter: "C",
            text: "Eu mesmo. Sempre fui eu o problema — e a solução.",
            scores: { "Preparador Eterno": 2, "Vulcão Interno": 1 },
          },
        ],
      },
    ],
  },
];

const PROFILE_KEYS: ProfileKey[] = [
  "Preparador Eterno",
  "Pensador em Loop",
  "Espelho Externo",
  "Motor Acelerado",
  "Arquiteto do Controle",
  "Voz que Cala",
  "Vulcão Interno",
  "Potencial Represado",
];

const AFFINITY_KEYS: AffinityKey[] = [
  "Afinidade Espiritual",
  "Afinidade Financeira",
  "Afinidade Empreendedora",
];

/** Mapeia o perfil dominante para uma sequência prioritária de mentores. */
const PROFILE_TO_MENTORS: Record<ProfileKey, MentorLabel[]> = {
  "Preparador Eterno": [
    "Autossabotagem",
    "Foco e Disciplina",
    "Clareza e Direção",
  ],
  "Pensador em Loop": [
    "Clareza e Direção",
    "Foco e Disciplina",
    "Mentalidade e Crescimento",
  ],
  "Espelho Externo": [
    "Inteligência Emocional",
    "Mentalidade e Crescimento",
    "Vida Social",
  ],
  "Motor Acelerado": [
    "Inteligência Emocional",
    "Ansiedade e Controle Mental",
    "Mentalidade e Crescimento",
  ],
  "Arquiteto do Controle": [
    "Ansiedade e Controle Mental",
    "Inteligência Emocional",
    "Autossabotagem",
  ],
  "Voz que Cala": [
    "Mentalidade e Crescimento",
    "Inteligência Emocional",
    "Clareza e Direção",
  ],
  "Vulcão Interno": [
    "Inteligência Emocional",
    "Ansiedade e Controle Mental",
    "Autossabotagem",
  ],
  "Potencial Represado": [
    "Foco e Disciplina",
    "Clareza e Direção",
    "Carreira e Negócios",
  ],
};

const AFFINITY_TO_MENTOR: Record<AffinityKey, MentorLabel> = {
  "Afinidade Financeira": "Finanças e Investimentos",
  "Afinidade Empreendedora": "Carreira e Negócios",
  "Afinidade Espiritual": "Fé, Propósito e Direção Espiritual",
};

const PROFILE_DESCRIPTIONS: Record<ProfileKey, string> = {
  "Preparador Eterno":
    "Suas respostas mostram uma tendência recorrente de adiar — em forma de preparação, espera ou \"momento certo\". O movimento real fica esperando uma condição que nunca chega.",
  "Pensador em Loop":
    "Você processa cada decisão por todos os ângulos. Essa profundidade vira proteção quando o pensamento substitui a ação e a análise vira o próprio bloqueio.",
  "Espelho Externo":
    "Você tende a se enxergar pela percepção dos outros. A clareza chega depois da aprovação — e isso te deixa refém da opinião externa.",
  "Motor Acelerado":
    "Você se move o tempo todo. Faz, entrega, resolve. Mas a execução constante é também uma forma de não parar para sentir o que pulsa por dentro.",
  "Arquiteto do Controle":
    "Você sustenta tudo internamente. Quer ordem, previsibilidade e respostas certas — e o controle vira o jeito de não ficar exposto.",
  "Voz que Cala":
    "Por fora você funciona. Por dentro carrega dúvida, comparação e a sensação de que ninguém percebe o que pesa em você.",
  "Vulcão Interno":
    "Suas respostas revelam uma intensidade emocional que chega antes da reflexão. Você sente forte — e age (ou explode) a partir disso.",
  "Potencial Represado":
    "Você enxerga longe, sabe o que quer e tem ideias claras. O gargalo está em transformar visão em rotina e disciplina diária.",
};

export type EngineResult = {
  scores: Record<string, number>;
  perfilDominante: ProfileKey;
  perfilSecundario: ProfileKey | null;
  afinidades: AffinityKey[];
  mentores: MentorLabel[];
  mentorPrincipal: MentorLabel;
  leituraComportamental: string;
};

/**
 * Calcula a leitura comportamental a partir das respostas do onboarding.
 */
export function computeInsight(
  answers: Record<string, string>,
): EngineResult {
  const scores: Record<string, number> = {};
  const add = (k: string, v: number) => {
    scores[k] = (scores[k] ?? 0) + v;
  };

  for (const phase of ENGINE_PHASES) {
    for (const q of phase.questions) {
      const ans = (answers[q.id] ?? "").trim();
      if (!ans) continue;
      const opt = q.options.find((o) => o.text === ans);
      if (!opt) continue;
      for (const [k, v] of Object.entries(opt.scores)) {
        if (typeof v === "number") add(k, v);
      }
    }
  }

  const profileRanking = [...PROFILE_KEYS].sort(
    (a, b) => (scores[b] ?? 0) - (scores[a] ?? 0),
  );
  const perfilDominante = profileRanking[0];
  const perfilSecundario =
    (scores[profileRanking[1]] ?? 0) > 0 ? profileRanking[1] : null;

  const afinidades = AFFINITY_KEYS.filter((a) => (scores[a] ?? 0) > 0).sort(
    (a, b) => (scores[b] ?? 0) - (scores[a] ?? 0),
  );

  const mentorScore: Record<string, number> = {};
  PROFILE_TO_MENTORS[perfilDominante].forEach((m, i) => {
    mentorScore[m] = (mentorScore[m] ?? 0) + (3 - i) * 3;
  });
  if (perfilSecundario) {
    PROFILE_TO_MENTORS[perfilSecundario].forEach((m, i) => {
      mentorScore[m] = (mentorScore[m] ?? 0) + (3 - i);
    });
  }
  for (const aff of afinidades) {
    const mentor = AFFINITY_TO_MENTOR[aff];
    mentorScore[mentor] =
      (mentorScore[mentor] ?? 0) + (scores[aff] ?? 0) * 1.5;
  }
  if (
    (scores["Afinidade Espiritual"] ?? 0) >= 2 &&
    (scores["Afinidade Empreendedora"] ?? 0) >= 2
  ) {
    mentorScore["Empreendedorismo Cristão"] =
      (mentorScore["Empreendedorismo Cristão"] ?? 0) + 4;
  }
  for (const k of Object.keys(scores)) {
    if (
      !PROFILE_KEYS.includes(k as ProfileKey) &&
      !AFFINITY_KEYS.includes(k as AffinityKey) &&
      k !== "Fé e Propósito"
    ) {
      mentorScore[k] = (mentorScore[k] ?? 0) + (scores[k] ?? 0) * 1.5;
    }
  }

  const mentores = (Object.keys(mentorScore) as MentorLabel[])
    .filter((m) => mentorScore[m] > 0)
    .sort((a, b) => mentorScore[b] - mentorScore[a])
    .slice(0, 3);

  const mentorPrincipal: MentorLabel =
    mentores[0] ?? "Mentalidade e Crescimento";

  return {
    scores,
    perfilDominante,
    perfilSecundario,
    afinidades,
    mentores: mentores.length > 0 ? mentores : ["Mentalidade e Crescimento"],
    mentorPrincipal,
    leituraComportamental: PROFILE_DESCRIPTIONS[perfilDominante],
  };
}
