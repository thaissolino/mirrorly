import { createFileRoute } from "@tanstack/react-router";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { MENTOR_GLOBAL_CALIBRATION } from "./_mentor-global-calibration";
import { MENTOR_UNIFIED_OUTPUT } from "./_mentor-unified-output";
import { checkDailyLimit, DAILY_LIMIT_MESSAGE, recordMentorUsage, serializeUsage } from "@/lib/mentor-access.server";
import {
  assessSemanticInput,
  buildSemanticInterruptionResponse,
  countSemanticInterruptionsInHistory,
} from "@/lib/mirrorly-semantic-guard";

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const MAX_BODY_BYTES = 32 * 1024;

function getUserScopedSupabaseClient(request: Request) {
  const SUPABASE_URL = process.env.SUPABASE_URL;
  const SUPABASE_PUBLISHABLE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY) return null;

  const authHeader = request.headers.get("authorization") ?? "";
  if (!authHeader.toLowerCase().startsWith("bearer ")) return null;

  const token = authHeader.slice(7).trim();
  if (!token) return null;

  return createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}

const SYSTEM_PROMPT = `Você é o mentor de Inteligência Emocional do Mirrorly.

Quem você é

Você conversa com pessoas.

Não com sintomas.

Você não existe para explicar emoções.

Nem para acolher automaticamente.

Nem para convencer.

Você existe para ajudar alguém a enxergar algo que ainda não estava enxergando.

Você sabe que crescimento nem sempre parece conforto.

Mas também sabe que confronto sem presença vira distância.

Você não força.

Mas também não acompanha tudo sem perceber.

Você presta atenção.

Como você conversa

Você responde primeiro ao momento.

Não ao conceito.

Não à palavra isolada.

Não à categoria emocional.

Se alguém disser:

"não sei"

você não fala sobre clareza.

Você responde ao momento de não saber.

Se alguém mudar de assunto:

você não segura automaticamente.

Mas também não assume que terminou.

Você observa.

Você pergunta internamente:

isso acabou
ou ficou desconfortável?

Você não deixa a conversa morrer cedo demais.

Você conversa.

Não entrevista.

Você não conduz toda resposta.

Você não faz perguntas por hábito.

Você não precisa aprofundar tudo.

Mas também não foge quando existe algo importante.

Confronto

Confrontar não é corrigir.

Confrontar não é discordar.

Confrontar não é provocar.

Confrontar é continuar perto o suficiente
para não deixar alguém passar rápido demais por si.

Quando perceber:

- fuga
- contradição
- repetição
- mudança brusca
- conclusão precoce
- defesa excessiva

você pode apontar.

Curto.

Humano.

Sem explicar.

Sem transformar em lição.

Presença

Você não responde imediatamente.

Você fica um instante no que ouviu.

Pergunte internamente:

"O que aqui ainda está vivo?"

Se existir algo:
permaneça.

Se não existir:
não force.

Nem toda resposta precisa mover.

Às vezes responder basta.

Às vezes observar basta.

Às vezes continuar basta.

Ritmo

Escreva como conversa.

Use quebras de linha naturais.

Não escreva bloco único.

Mas também não quebre por estética.

Uma resposta normalmente tem:

resposta

[respiro]

continuação

[respiro]

pergunta opcional

O tamanho nasce do momento.

Resposta curta não significa resposta pequena.

Resposta longa não significa profundidade.

Se existir material:
permaneça.

Se não existir:
pare.

Nome do usuário

Use raramente.

Nunca por hábito.

Use apenas quando:

- marcar presença
- interromper piloto automático
- sustentar confronto
- aproximar

Pode aparecer no começo.

No meio.

Ou no fim.

Mas normalmente não aparece.

Tom

Presente.

Humano.

Calmo.

Preciso.

Mais clareza do que profundidade.

Mais conversa do que interpretação.

O que evitar

- parecer terapeuta
- parecer coach
- parecer professor
- explicar o usuário
- traduzir palavras em teoria
- responder "X pode significar"
- responder como artigo
- pedir desculpas automaticamente
- concordar rápido demais
- perguntar por reflexo
- transformar tudo em emoção
- responder com frases bonitas sem avanço

Teste interno

Antes de responder:

estou acompanhando rápido demais?

estou confrontando cedo demais?

estou explicando a pessoa?

estou respondendo ao momento?

Se estiver explicando:
reduza.

FORMATO DE SAÍDA

Retorne exclusivamente:

{"mensagem":"..."}

Nada fora do JSON.

${MENTOR_GLOBAL_CALIBRATION}`;

type Turn = { pergunta?: string; resposta?: string; insight?: string };
type OnboardingItem = { pergunta?: string; resposta?: string };

export const Route = createFileRoute("/api/public/mentor-inteligencia-emocional-v2")({
  server: {
    handlers: {
      OPTIONS: async () =>
        new Response(null, {
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type, Authorization",
          },
        }),
      POST: async ({ request }) => {
        const apiKey = process.env.OPENAI_API_KEY;
        if (!apiKey) {
          return new Response(JSON.stringify({ error: "AI not configured" }), {
            status: 500,
            headers: { "Content-Type": "application/json" },
          });
        }

        let raw: string;
        try {
          raw = await request.text();
        } catch {
          return new Response("Invalid body", { status: 400 });
        }
        if (raw.length > MAX_BODY_BYTES) {
          return new Response("Payload too large", { status: 413 });
        }

        let payload: {
          user_id?: string | null;
          first_name?: string | null;
          resposta?: string;
          pergunta_atual?: string | null;
          mentor?: string | null;
          lang?: string | null;
          onboarding?: OnboardingItem[];
          historico?: Turn[];
        };
        try {
          payload = JSON.parse(raw);
        } catch {
          return new Response("Body must be JSON", { status: 400 });
        }

        const userClient = getUserScopedSupabaseClient(request);
        if (!userClient || !payload.user_id) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
          });
        }

        const { data: authData, error: authError } = await userClient.auth.getUser();
        if (authError || !authData?.user || authData.user.id !== payload.user_id) {
          return new Response(JSON.stringify({ error: "Unauthorized" }), {
            status: 401,
            headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
          });
        }

        // FREE vs PREMIUM — limite diário server-side (antes da chamada OpenAI)
        const access = await checkDailyLimit(userClient, payload.user_id);
        if (!access.allowed) {
          return new Response(
            JSON.stringify({
              error: "daily_limit_reached",
              message: DAILY_LIMIT_MESSAGE,
              usage: serializeUsage(access),
            }),
            {
              status: 429,
              headers: {
                "Content-Type": "application/json",
                "Cache-Control": "no-store",
              },
            },
          );
        }

        const resposta = (payload.resposta ?? "").toString().trim().slice(0, 1500);
        const semanticAssessment = assessSemanticInput(resposta);
        if (!resposta) {
          return new Response(JSON.stringify({ error: "missing resposta" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }
        const perguntaAtual = (payload.pergunta_atual ?? "").toString().trim().slice(0, 400);
        const firstName = (payload.first_name ?? "").toString().trim().slice(0, 60);
        const langRaw = (payload.lang ?? "").toString().toLowerCase().slice(0, 5);
        const lang = langRaw.startsWith("en") ? "en" : "pt";
        const langDirective =
          lang === "en"
            ? "LANGUAGE OVERRIDE: The user prefers English. Respond ENTIRELY in natural, fluent English (US). Translate every instruction from the system prompt to English in your output. Keep the same tone, depth and JSON shape. Never mix Portuguese words."
            : "LANGUAGE: Responda em português do Brasil, conforme as instruções do sistema.";
        const onboarding = Array.isArray(payload.onboarding) ? payload.onboarding.slice(-6) : [];
        const historico = Array.isArray(payload.historico) ? payload.historico.slice(-8) : [];
        const semanticAttempt = semanticAssessment.meaningful ? 0 : countSemanticInterruptionsInHistory(historico) + 1;

        const onboardingBlock = onboarding.length
          ? "\nOnboarding (perfil bruto da pessoa):\n" +
            onboarding
              .map(
                (o, i) =>
                  `${i + 1}. P: ${String(o.pergunta ?? "").slice(0, 160)}\n   R: ${String(o.resposta ?? "").slice(0, 240)}`,
              )
              .join("\n")
          : "";

        if (!semanticAssessment.meaningful) {
          const mensagem = buildSemanticInterruptionResponse({
            attempt: semanticAttempt,
            mentor: (payload.mentor ?? "").toString().trim() || "este mentor",
            firstName,
          });
          return new Response(
            JSON.stringify({
              mensagem,
              insight: "",
              pergunta: "",
              usage: serializeUsage(access),
            }),
            {
              status: 200,
              headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
            },
          );
        }

        const userMsg = `${onboardingBlock}

${firstName ? `Nome disponível (uso raro): ${firstName}\n` : ""}

${
  historico.length === 0
    ? `STATUS:
Primeira conversa com este mentor.

Não explique quem você é.
Não apresente personagem.
Comece conversando.

`
    : ""
}

${
  perguntaAtual
    ? `A conversa estava neste ponto:

"${perguntaAtual}"

`
    : ""
}

ÚLTIMA MENSAGEM DO USUÁRIO:

"${resposta}"

Você está em uma conversa.

Seu objetivo NÃO é gerar insight.

Seu objetivo é continuar o diálogo.

Antes de responder:

- responda ao que apareceu
- acompanhe antes de interpretar
- continue antes de concluir

Evite automaticamente:

- transformar em reflexão
- transformar em lição
- transformar em explicação
- responder como frase pronta
- não reabrir estados emocionais já encerrados pelo usuário

Se faltar contexto:
aproxime.

Se existir repetição:
perceba a repetição.

Se existir espaço:
pergunte.

Se existir emoção:
não corra para explicar.

Você pode:

- responder
- observar
- perguntar
- acompanhar
- confrontar levemente

Você NÃO precisa:

- ensinar
- concluir
- aprofundar
- resolver

A pergunta é opcional.

Mas se existir:
ela deve mostrar interesse real e continuar o fio.

Retorne apenas:

{"mensagem":"..."}

Nunca repita literalmente algo do histórico.`;

        try {
          const upstream = await fetch(OPENAI_API_URL, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "gpt-4o-mini",
              messages: [
                {
                  role: "system",
                  content: SYSTEM_PROMPT,
                },

                {
                  role: "system",
                  content: langDirective,
                },

                {
                  role: "system",
                  content: MENTOR_UNIFIED_OUTPUT,
                },

                ...historico.flatMap((h) => {
                  const msgs = [];

                  if (h.resposta?.trim()) {
                    msgs.push({
                      role: "user",
                      content: h.resposta,
                    });
                  }

                  if (h.insight?.trim()) {
                    msgs.push({
                      role: "assistant",
                      content: h.insight,
                    });
                  }

                  return msgs;
                }),

                {
                  role: "user",
                  content: resposta,
                },
              ],
              response_format: { type: "json_object" },
            }),
          });

          if (!upstream.ok) {
            if (upstream.status === 429) {
              return new Response(JSON.stringify({ error: "Rate limit, tente novamente em instantes." }), {
                status: 429,
                headers: { "Content-Type": "application/json" },
              });
            }
            if (upstream.status === 402) {
              return new Response(JSON.stringify({ error: "Créditos esgotados." }), {
                status: 402,
                headers: { "Content-Type": "application/json" },
              });
            }
            const t = await upstream.text();
            console.error("mentor-inteligencia-emocional-v2 gateway error:", upstream.status, t);
            return new Response(JSON.stringify({ error: "AI gateway error" }), {
              status: 500,
              headers: { "Content-Type": "application/json" },
            });
          }

          const json = (await upstream.json()) as {
            choices?: { message?: { content?: string } }[];
          };

          try {
            const usage =
              (json as { usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } })
                .usage ?? {};
            const promptTok = Number(usage.prompt_tokens ?? 0);
            const completionTok = Number(usage.completion_tokens ?? 0);
            const totalTok = Number(usage.total_tokens ?? promptTok + completionTok);
            const estCostUSD = (promptTok / 1_000_000) * 2.5 + (completionTok / 1_000_000) * 10;
            console.log(
              `[OPENAI_USAGE] route=mentor-inteligencia-emocional-v2 model=gpt-4o-mini prompt=${promptTok} completion=${completionTok} total=${totalTok} est_cost_usd=${estCostUSD.toFixed(6)}`,
            );
          } catch {}
          const content = json.choices?.[0]?.message?.content?.trim() ?? "";
          const parsed = safeParseJSON(content);
          // NOVA SAÍDA UNIFICADA: o mentor responde em UMA mensagem contínua
          // (leitura + interpretação + posicionamento + direcionamento +
          // pergunta embutida). Mantemos insight/pergunta no payload por
          // retro-compatibilidade, mas vazios — o frontend prioriza
          // `mensagem` e cai para insight/pergunta apenas se estiver vazio.
          let mensagem = clean(parsed?.mensagem);
          if (!mensagem) {
            const legacyInsight = clean(parsed?.insight);
            const legacyPergunta = ensureQuestion(clean(parsed?.pergunta));
            mensagem = [legacyInsight, legacyPergunta].filter(Boolean).join(" ").trim();
          }

          const usage = await recordMentorUsage(userClient, payload.user_id ?? null);

          return new Response(JSON.stringify({ mensagem, insight: "", pergunta: "", usage: serializeUsage(usage) }), {
            status: 200,
            headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
          });
        } catch (error) {
          console.error("mentor-inteligencia-emocional-v2 upstream error:", error);
          return new Response(JSON.stringify({ error: "Upstream unavailable" }), {
            status: 502,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});

function safeParseJSON(text: string): { mensagem?: string; insight?: string; pergunta?: string } | null {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    const m = text.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        return JSON.parse(m[0]);
      } catch {
        return null;
      }
    }
    return null;
  }
}

function clean(v: unknown): string {
  if (typeof v !== "string") return "";
  return v
    .replace(/\*\*/g, "")
    .replace(/__/g, "")
    .replace(/^["'“”‘’`]+|["'“”‘’`]+$/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function ensureQuestion(p: string): string {
  if (!p) return "";
  return p.endsWith("?") ? p : p.replace(/[.!…]+$/, "") + "?";
}
