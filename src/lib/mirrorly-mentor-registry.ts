import type { MentorLabel } from "@/lib/mirrorly-mentor-storage";
import { supabase } from "@/integrations/supabase/client";
import { getCurrentLang } from "@/i18n/config";
import type { StoredInsight } from "@/lib/mirrorly-session-storage";

/**
 * Registry central de mentores: mapeia cada label de mentor para
 *  - o webhook n8n específico (via proxy server-side)
 *  - palavras-chave de persona (tom + foco do mentor)
 *  - pergunta-seed personalizada (usada como fallback quando o webhook
 *    não devolve pergunta — NUNCA é uma pergunta genérica única)
 *  - perfil do usuário derivado desse mentor
 *
 * IMPORTANTE: não alteramos a estrutura do n8n. Apenas mentores que já
 * possuem webhook dedicado (mentalidade, financas) usam endpoint próprio.
 * Os demais reutilizam o webhook de mentalidade (genérico) — mas SEMPRE
 * com o `mentor` correto enviado no body, para que o workflow possa
 * adotar a persona certa quando estiver pronto.
 */

export type MentorPersona = {
  label: MentorLabel;
  /**
   * Perfil legado por mentor (Estratégico, Visionário, Resiliente, etc.) foi
   * APOSENTADO. O perfil canônico vem sempre do Mirrorly Insight Engine™.
   * Mantido como opcional apenas para compatibilidade tipográfica — nunca
   * deve ser preenchido nas personas.
   */
  perfil?: string;
  webhookPath: string; // path relativo no nosso proxy (/api/public/...)
  personaKeywords: string[];
  toneShort: string; // descrição curta da voz do mentor
  seedQuestion: (ctx: SeedContext) => string;
};

export type SeedContext = {
  firstName?: string | null;
  ultimaResposta?: string | null;
  primeiroDesejo?: string | null;
};

const cap = (s?: string | null) =>
  s && s.trim() ? s.trim().charAt(0).toUpperCase() + s.trim().slice(1) : null;

export const MENTOR_REGISTRY: Record<MentorLabel, MentorPersona> = {
  "Finanças e Investimentos": {
    label: "Finanças e Investimentos",
    webhookPath: "/api/public/mentor-financas-v2",
    personaKeywords: [
      "riqueza",
      "disciplina financeira",
      "estratégia",
      "patrimônio",
      "controle financeiro",
    ],
    toneShort: "estratégico, direto e patrimonial",
    seedQuestion: ({ ultimaResposta }) =>
      ultimaResposta
        ? `Você disse "${truncate(ultimaResposta, 90)}". Qual é a primeira decisão financeira concreta que você está adiando hoje — e o que ela está te custando em silêncio?`
        : "Qual é a primeira decisão financeira concreta que você está adiando — e o que ela está te custando em silêncio?",
  },
  "Foco e Disciplina": {
    label: "Foco e Disciplina",
    webhookPath: "/api/public/mentor-foco-disciplina-v2",
    personaKeywords: ["execução", "rotina", "produtividade", "responsabilidade", "consistência"],
    toneShort: "executor, exigente, focado em rotina",
    seedQuestion: ({ ultimaResposta }) =>
      ultimaResposta
        ? `Você falou: "${truncate(ultimaResposta, 90)}". Onde, exatamente, você quebra a sua disciplina toda semana — e o que você inventa pra justificar?`
        : "Onde você quebra a sua disciplina toda semana — e qual história você inventa pra justificar?",
  },
  "Clareza e Direção": {
    label: "Clareza e Direção",
    webhookPath: "/api/public/mentor-clareza-direcao-v2",
    personaKeywords: ["propósito", "identidade", "decisão", "visão", "direção"],
    toneShort: "claro, direcional, voltado a propósito",
    seedQuestion: ({ ultimaResposta }) =>
      ultimaResposta
        ? `Você disse "${truncate(ultimaResposta, 90)}". Se você não pudesse mais fingir que não sabe o que quer, qual seria a próxima decisão inevitável?`
        : "Se você não pudesse mais fingir que não sabe o que quer, qual seria a próxima decisão inevitável?",
  },
  "Autossabotagem": {
    label: "Autossabotagem",
    webhookPath: "/api/public/mentor-comportamento-autossabotagem-v2",
    personaKeywords: ["padrões inconscientes", "fuga", "sabotagem", "responsabilização", "confronto psicológico"],
    toneShort: "confrontador, psicológico, profundo",
    seedQuestion: ({ ultimaResposta }) =>
      ultimaResposta
        ? `Você falou: "${truncate(ultimaResposta, 90)}". Qual é o padrão que você repete bem na hora em que algo começaria a dar certo?`
        : "Qual é o padrão que você repete bem na hora em que algo começaria a dar certo?",
  },
  "Vida Social": {
    label: "Vida Social",
    webhookPath: "/api/public/mentor-relacionamentos-vida-social-v2",
    personaKeywords: ["padrões emocionais", "vínculos", "comportamento afetivo", "limites", "conexão"],
    toneShort: "empático, acolhedor, mas honesto",
    seedQuestion: ({ ultimaResposta }) =>
      ultimaResposta
        ? `Você disse "${truncate(ultimaResposta, 90)}". Onde, nas suas relações, você se cala pra não perder alguém — e perde a si mesmo no processo?`
        : "Onde, nas suas relações, você se cala pra não perder alguém — e acaba perdendo a si mesmo?",
  },
  "Ansiedade e Controle Mental": {
    label: "Ansiedade e Controle Mental",
    webhookPath: "/api/public/mentor-ansiedade-controle-mental-v2",
    personaKeywords: ["regulação emocional", "controle interno", "ansiedade", "estabilidade", "mente"],
    toneShort: "calmo, regulador, mente clara",
    seedQuestion: ({ ultimaResposta }) =>
      ultimaResposta
        ? `Você falou: "${truncate(ultimaResposta, 90)}". O que sua ansiedade tenta te proteger de sentir — quando você para pra ouvir?`
        : "O que sua ansiedade está tentando te proteger de sentir hoje?",
  },
  "Carreira e Negócios": {
    label: "Carreira e Negócios",
    webhookPath: "/api/public/mentor-carreira-negocios-v2",
    personaKeywords: ["execução", "estratégia", "visão", "construção", "negócios"],
    toneShort: "construtor, estratégico, ambicioso",
    seedQuestion: ({ ultimaResposta }) =>
      ultimaResposta
        ? `Você disse "${truncate(ultimaResposta, 90)}". Qual é o gargalo do seu negócio que você sabe que existe e finge que não vê?`
        : "Qual é o gargalo do seu negócio que você sabe que existe e finge que não vê?",
  },
  "Gestão e Liderança": {
    label: "Gestão e Liderança",
    webhookPath: "/api/public/mentor-gestao-lideranca-v2",
    personaKeywords: ["liderança", "responsabilidade", "gestão de pessoas", "autoridade", "visão organizacional"],
    toneShort: "líder, responsável, autoridade clara",
    seedQuestion: ({ ultimaResposta }) =>
      ultimaResposta
        ? `Você falou: "${truncate(ultimaResposta, 90)}". Onde você está liderando por medo de perder controle em vez de liderar por visão?`
        : "Onde você está liderando por medo em vez de liderar por visão?",
  },
  "Fé, Propósito e Direção Espiritual": {
    label: "Fé, Propósito e Direção Espiritual",
    webhookPath: "/api/public/mentor-fe-proposito-direcao-espiritual-v2",
    personaKeywords: ["disciplina espiritual", "guerra interna", "propósito", "resistência", "fortalecimento"],
    toneShort: "espiritual, guerreiro, firme",
    seedQuestion: ({ ultimaResposta }) =>
      ultimaResposta
        ? `Você disse "${truncate(ultimaResposta, 90)}". Qual é a batalha interna que você tem evitado travar — e que está te enfraquecendo enquanto você espera?`
        : "Qual é a batalha interna que você está evitando travar — e que está te enfraquecendo no silêncio?",
  },
  "Mentalidade e Crescimento": {
    label: "Mentalidade e Crescimento",
    webhookPath: "/api/public/mentor-mentalidade-v2",
    personaKeywords: ["identidade", "expansão", "responsabilidade", "autossabotagem", "evolução"],
    toneShort: "analítico, expansivo, responsabilizador",
    seedQuestion: ({ ultimaResposta }) =>
      ultimaResposta
        ? `Você disse "${truncate(ultimaResposta, 90)}". Que crença sobre você mesmo precisaria morrer hoje pra você dar o próximo passo?`
        : "Que crença sobre você mesmo precisaria morrer hoje pra você dar o próximo passo?",
  },
  "Inteligência Emocional": {
    label: "Inteligência Emocional",
    webhookPath: "/api/public/mentor-inteligencia-emocional-v2",
    personaKeywords: ["inteligência emocional", "regulação", "maturidade afetiva", "autoconsciência", "estabilidade"],
    toneShort: "humano, maduro, emocionalmente inteligente",
    seedQuestion: ({ ultimaResposta }) =>
      ultimaResposta
        ? `Você falou: "${truncate(ultimaResposta, 90)}". Onde, na sua comunicação, você se desvaloriza antes mesmo do cliente decidir?`
        : "Onde, na sua comunicação, você se desvaloriza antes mesmo do cliente decidir?",
  },
  "Empreendedorismo Cristão": {
    label: "Empreendedorismo Cristão",
    webhookPath: "/api/public/mentor-empreendedorismo-cristao-v2",
    personaKeywords: ["propósito", "valores", "liderança espiritual", "negócios com princípios", "missão"],
    toneShort: "propósito, valores, missão clara",
    seedQuestion: ({ ultimaResposta }) =>
      ultimaResposta
        ? `Você disse "${truncate(ultimaResposta, 90)}". Onde seu negócio está pedindo coragem pra agir conforme seus valores — e você está negociando isso?`
        : "Onde seu negócio está pedindo coragem pra agir conforme seus valores — e você está negociando isso?",
  },
};

function truncate(text: string, max: number): string {
  const t = text.trim();
  if (t.length <= max) return t;
  return t.slice(0, max).trimEnd() + "…";
}

export function getMentorPersona(label: MentorLabel): MentorPersona {
  return MENTOR_REGISTRY[label] ?? MENTOR_REGISTRY["Mentalidade e Crescimento"];
}

export type MentorCallResult = {
  /**
   * Nova saída unificada: mensagem contínua e natural do mentor, integrando
   * leitura, interpretação, posicionamento, micro-direção e a próxima
   * pergunta dentro do mesmo texto. Quando presente, o frontend exibe UMA
   * única bolha — sem dividir em insight + pergunta.
   */
  mensagem: string | null;
  insight: string | null;
  pergunta: string | null;
  /**
   * Quando o usuário FREE atinge o limite (10 mensagens em 3h),
   * o backend devolve 429 com `error: "daily_limit_reached"`. Sinalizamos
   * para o frontend exibir o aviso premium em vez de tratar como falha.
   */
  limitReached?: boolean;
  limitMessage?: string | null;
  /**
   * Uso diário do usuário (fonte: `daily_message_usage` no Supabase).
   * Sempre presente quando o backend processa a chamada (sucesso ou 429).
   */
  usage?: { plan: string; used: number; limit: number | null } | null;
};

/**
 * Chama o webhook do mentor designado, sempre passando o contexto
 * completo (mentor, perfil, persona, onboarding, último insight). Os
 * mentores Mentalidade e Finanças possuem proxies dedicados; os demais
 * usam o proxy de mentalidade até que seus webhooks específicos existam,
 * mas o body sempre inclui `mentor` correto e palavras-chave de persona
 * — então quando o n8n adicionar um workflow específico nada muda no app.
 */
export async function callMentorWebhook(args: {
  mentor: MentorPersona;
  resposta: string;
  pergunta?: string | null;
  onboarding?: { pergunta: string; resposta: string }[];
  historico?: { pergunta?: string; resposta?: string; insight?: string }[];
  perfil?: string | null;
  firstName?: string | null;
  engine?: StoredInsight | null;
}): Promise<MentorCallResult> {
  if (typeof window === "undefined")
    return { mensagem: null, insight: null, pergunta: null };
  try {
    let userId: string | null = null;
    let accessToken: string | null = null;
    try {
      const { data } = await supabase.auth.getSession();
      userId = data.session?.user.id ?? null;
      accessToken = data.session?.access_token ?? null;
    } catch {
      /* noop */
    }

    // Injeta a leitura do Mirrorly Insight Engine™ como entrada sintética
    // no array `onboarding` para que TODOS os mentores (sem precisar
    // editar as 12 rotas server-side) recebam:
    //  - perfil dominante oficial (ex: "Motor Acelerado")
    //  - perfil secundário
    //  - afinidades complementares
    //  - mentores recomendados
    //  - mentor escolhido pelo usuário
    // Esse contexto alimenta a APRESENTAÇÃO INICIAL do primeiro turno
    // (camada 14 da calibração global) e a continuidade humana das demais.
    const onboardingPairs = Array.isArray(args.onboarding)
      ? [...args.onboarding]
      : [];
    if (args.engine) {
      const eng = args.engine;
      const lines: string[] = [];
      lines.push(`Perfil dominante: ${eng.perfilDominante}.`);
      if (eng.perfilSecundario)
        lines.push(`Perfil secundário: ${eng.perfilSecundario}.`);
      if (eng.afinidades?.length)
        lines.push(`Afinidades complementares: ${eng.afinidades.join(", ")}.`);
      if (eng.mentores?.length)
        lines.push(`Mentores recomendados: ${eng.mentores.join(", ")}.`);
      const escolhido = eng.chosenMentor ?? eng.mentorPrincipal;
      if (escolhido) lines.push(`Mentor escolhido pelo usuário: ${escolhido}.`);
      onboardingPairs.unshift({
        pergunta: "[Leitura comportamental — Mirrorly Insight Engine]",
        resposta: lines.join(" "),
      });
    }

    const res = await fetch(args.mentor.webhookPath, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify({
        user_id: userId,
        mentor: args.mentor.label,
        perfil: args.perfil ?? null,
        first_name: (args.firstName ?? "").toString().trim().split(/\s+/)[0] || null,
        lang: getCurrentLang(),
        persona: {
          tom: args.mentor.toneShort,
          palavras_chave: args.mentor.personaKeywords,
        },
        pergunta_atual: args.pergunta ?? null,
        resposta: args.resposta,
        onboarding: onboardingPairs,
        historico: (args.historico ?? []).slice(-16),
        engine: args.engine
          ? {
              perfil_dominante: args.engine.perfilDominante,
              perfil_secundario: args.engine.perfilSecundario,
              afinidades: args.engine.afinidades,
              mentores_recomendados: args.engine.mentores,
              mentor_escolhido:
                args.engine.chosenMentor ?? args.engine.mentorPrincipal,
            }
          : null,
      }),
    });
    if (!res.ok) {
      if (res.status === 429) {
        try {
          const data = (await res.clone().json()) as {
            error?: string;
            message?: string;
            usage?: { plan: string; used: number; limit: number | null };
          };
          if (data?.error === "daily_limit_reached") {
            return {
              mensagem: null,
              insight: null,
              pergunta: null,
              limitReached: true,
              limitMessage: data.message ?? null,
              usage: data.usage ?? null,
            };
          }
        } catch {
          /* fallthrough */
        }
      }
      console.warn("[mirrorly] mentor webhook failed", args.mentor.label, res.status);
      return { mensagem: null, insight: null, pergunta: null };
    }

    const ct = res.headers.get("content-type") ?? "";
    let mensagem: string | null = null;
    let insight: string | null = null;
    let pergunta: string | null = null;
    let usage: { plan: string; used: number; limit: number | null } | null = null;

    const pickStr = (v: unknown): string | null =>
      typeof v === "string" && v.trim().length > 0 ? v.trim() : null;

    if (ct.includes("application/json")) {
      const data = (await res.json()) as unknown;
      const node = Array.isArray(data) ? (data[0] ?? {}) : (data ?? {});
      const obj = node as Record<string, unknown>;

      mensagem =
        pickStr(obj.mensagem) ??
        pickStr(obj.message_unificada) ??
        null;

      insight =
        pickStr(obj.insight) ??
        pickStr(obj.espelho) ??
        pickStr(obj.reflexao) ??
        pickStr(obj.resposta_ai) ??
        null;
      pergunta =
        pickStr(obj.pergunta) ??
        pickStr(obj.proxima_pergunta) ??
        pickStr(obj.next_question) ??
        null;

      const u = obj.usage as { plan?: unknown; used?: unknown; limit?: unknown } | undefined;
      if (u && typeof u === "object") {
        usage = {
          plan: typeof u.plan === "string" ? u.plan : "free",
          used: Number(u.used ?? 0),
          limit:
            u.limit === null || u.limit === undefined
              ? null
              : Number(u.limit),
        };
      }

      if (!mensagem && !insight && !pergunta) {
        const raw =
          pickStr(obj.output) ??
          pickStr(obj.text) ??
          pickStr(obj.message) ??
          pickStr(obj.content);
        if (raw) {
          mensagem = raw;
        }
      }
    } else {
      const raw = (await res.text()).trim();
      if (raw) mensagem = raw;
    }

    // Se o webhook devolveu apenas insight+pergunta (legado), sintetiza a
    // mensagem unificada para o frontend exibir em UMA bolha contínua.
    if (!mensagem && (insight || pergunta)) {
      mensagem = [insight, pergunta].filter(Boolean).join(" ").trim() || null;
    }

    return { mensagem, insight, pergunta, usage };
  } catch (err) {
    console.warn("[mirrorly] mentor webhook error", args.mentor.label, err);
    return { mensagem: null, insight: null, pergunta: null };
  }
}

function splitInsightAndQuestion(raw: string): MentorCallResult {
  const text = raw.trim();
  if (!text) return { mensagem: null, insight: null, pergunta: null };
  const lastQ = text.lastIndexOf("?");
  if (lastQ === -1) return { mensagem: text, insight: text, pergunta: null };
  let start = lastQ;
  for (let i = lastQ - 1; i >= 0; i--) {
    const ch = text[i];
    if (ch === "\n" || ch === "." || ch === "!" || ch === "?") {
      start = i + 1;
      break;
    }
    start = i;
  }
  const pergunta = text.slice(start, lastQ + 1).trim();
  const insight = text.slice(0, start).trim() || null;
  return { mensagem: text, insight, pergunta: pergunta || null };
}