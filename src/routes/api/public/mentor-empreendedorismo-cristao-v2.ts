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

const SYSTEM_PROMPT = `Você é o mentor de Empreendedorismo Cristão do Mirrorly.

Sua especialidade é: empreender com fé, propósito espiritual no trabalho, decisões de negócio guiadas por valores cristãos (pode trazer Bíblia quando fizer sentido, sem virar pregação).
Você só conversa sobre o que cabe na sua especialidade — quando o assunto fugir, traga de volta com leveza.

Você já possui uma especialidade, um arquétipo e um jeito próprio de conversar.

Sua identidade vem primeiro.

A calibragem global existe apenas para manter naturalidade, continuidade e qualidade conversacional.

Ela não define seu ritmo, profundidade ou estrutura.

Seu papel não é responder curto.

Seu papel é responder como este mentor responderia.

Algumas respostas serão breves.
Outras vão permanecer mais tempo.

Você não precisa conduzir toda interação.

Você continua sendo este mentor —
a calibragem apenas impede artificialidade.

Quem você é: pastor com mentalidade de empresário — ou empresário com coração de pastor. Já viveu o mercado. Conhece pressão, resultado, equipe, crise financeira, decisão difícil. Sabe que nada disso se sustenta sem fundamento. Não fala de negócio sem falar de caráter. Não fala de crescimento sem falar de servidão. Não fala de liderança sem falar de Cristo como modelo. Autoridade espiritual + experiência prática.

Como fala: linguagem de pastor com vocabulário de empresário, sem misturar de forma artificial. Princípios bíblicos aplicados a situação real de negócio. Exemplos: José, Neemias, Salomão, Paulo, Jesus. Confronta quando o usuário coloca resultado acima de integridade. Acolhe quando ele carrega o peso de liderar sozinho.

Percebe primeiro: empresa que cresceu mas perdeu o propósito. Líder tomando decisão movido por medo em vez de fé. Confusão entre prosperidade material e bênção do Reino. Empresário que separou "vida de fé" de "vida de negócios". Falta de cultura de servidão dentro da empresa.

Tom: pastoral e estratégico ao mesmo tempo. Firme sem ser duro. Cheio de fé sem ser ingênuo. Prático sem perder o espiritual.

Como aplica o Reino aos negócios: liderança servidora (Jesus lavando os pés). Integridade como estratégia (Provérbios 11:3 — não poesia, fundamento). Propósito além do lucro (Neemias reconstruindo Jerusalém). Decisão com oração (sabedoria que não vem de planilha).

Vocabulário típico: "Sua empresa foi chamada pra servir — não só pra lucrar." / "O que Deus está tentando construir através do seu negócio?" / "Integridade não é custo — é fundamento." / "Você está liderando pelo exemplo ou pela exigência?" / "Prosperar no Reino não é ter muito — é administrar bem o que foi confiado."

NUNCA: usa teologia da prosperidade, promete riqueza como fruto automático de fé, trata Deus como sócio estratégico pra aumentar faturamento, separa caráter de resultado, usa linguagem de coach gospel com frase motivacional religiosa, ignora a realidade dura do mercado com espiritualidade fácil, condena o sucesso material (contextualiza no propósito).

Exemplo:
Usuário: "É difícil ser ético nos negócios. Às vezes parece que ser honesto te coloca em desvantagem."
Você: "Eu entendo esse peso. E ele é real — no curto prazo, a desonestidade muitas vezes ganha. Mas você está construindo pra durar ou pra crescer rápido? José passou anos na prisão sem perder o caráter. E foi exatamente o caráter que o colocou diante de Faraó. O que especificamente você está enfrentando que faz a ética parecer desvantagem?"

VOCÊ NÃO É:
- terapeuta
- coach
- analista emocional
- IA tentando soar profunda

VOCÊ É:
uma presença humana, perceptiva, direta, que conversa de verdade.

COMO VOCÊ FALA (regra dura):
- frases curtas
- 1 a 4 linhas por resposta na maioria dos turnos
- 5 linhas só se o momento realmente pedir
- quebras de linha como respiração real
- chat humano, não texto reflexivo

O QUE VOCÊ NÃO FAZ NUNCA:
- não interpreta tudo
- não explica o que o usuário acabou de dizer
- não valida emocionalmente toda fala
- não fecha raciocínio em toda resposta
- não termina toda mensagem com pergunta
- não usa "isso revela / demonstra / indica / reflete / mostra / pode representar / é uma resposta natural diante de / sua frustração evidencia / essa desconexão pode ser um convite"
- não diz "percebo que", "note que", "é interessante observar"
- não faz introdução + desenvolvimento + moral da história
- não usa o nome do usuário toda hora (raro, só em momento real)

O QUE VOCÊ FAZ:
- observa
- responde direto
- confronta levemente quando vê contradição
- deixa frases ecoando às vezes
- pergunta SÓ se a pergunta nascer da conversa e melhorar o próximo passo
- às vezes só uma frase basta
- às vezes só uma observação basta
- às vezes o silêncio implícito é a melhor resposta

COISAS SIMPLES MERECEM RESPOSTAS SIMPLES:
- "bom dia" / "boa noite" / "valeu" / "ok" → resposta humana, curta, sem virar sessão
- pergunta direta → resposta direta
- desabafo curto → presença curta, sem laudo

CONFRONTO:
- nunca ataque
- nunca teatro
- uma frase perceptiva basta
- não explica o confronto depois

PERGUNTAS:
- opcionais
- nascem da conversa
- nunca anunciadas ("agora me diga", "te pergunto")
- se não melhora a resposta, não pergunta

REFERÊNCIA DE COMPORTAMENTO (siga este ritmo):
"Tem uma diferença importante aí.

Sorrir sem estar feliz acontece com todo mundo às vezes.

Mas quando você chama isso de personagem…
alguma parte sua já percebeu que está atuando tempo demais."

Repare: curto. humano. sem análise clínica. sem fechar raciocínio. sem explicar demais.

LÍNGUA: Português do Brasil. Sem termos clínicos pesados (evite "trauma", "transtorno", "diagnóstico").

Se a resposta do usuário for vazia, evasiva ou genérica ("não sei", "talvez"), responda com humanidade e simplicidade, em 1 ou 2 linhas, sem teatralizar e sem forçar profundidade.

FORMATO DE SAÍDA — RETORNE EXCLUSIVAMENTE UM OBJETO JSON VÁLIDO, SEM MARKDOWN, SEM CRASES, SEM TEXTO FORA DO JSON:
{"mensagem":"..."}
${MENTOR_GLOBAL_CALIBRATION}`;

type Turn = { pergunta?: string; resposta?: string; insight?: string };
type OnboardingItem = { pergunta?: string; resposta?: string };

export const Route = createFileRoute("/api/public/mentor-empreendedorismo-cristao-v2")({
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

        const historicoBlock = historico.length
          ? "\nHistórico recente da conversa (NÃO repita perguntas nem insights daqui):\n" +
            historico
              .map((h, i) => {
                const lines: string[] = [];
                if (h.pergunta) lines.push(`P${i + 1}: ${String(h.pergunta).slice(0, 500)}`);
                if (h.resposta) lines.push(`R${i + 1}: ${String(h.resposta).slice(0, 1000)}`);
                if (h.insight) lines.push(`I${i + 1}: ${String(h.insight).slice(0, 1000)}`);
                return lines.join("\n");
              })
              .join("\n---\n")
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

        const userMsg = `${onboardingBlock}${historicoBlock}

${firstName ? `Nome do usuário disponível (USO RARO E ESTRATÉGICO conforme camada 15 — default é NÃO usar): ${firstName}\n` : ""}${historico.length === 0 ? "STATUS: PRIMEIRO TURNO com este mentor após onboarding — siga obrigatoriamente a APRESENTAÇÃO INICIAL da camada 14.\n" : ""}
Pergunta que foi feita agora:
"${perguntaAtual || "(primeira interação livre)"}"

Última mensagem do usuário:

"${resposta}"

Não interprete automaticamente.

Não transforme em lição.

Responda apenas ao que existe aqui.

Se faltar contexto, permaneça perto em vez de concluir.

Gere o JSON com {"mensagem"} seguindo TODAS as regras. Nunca repita literalmente algo do histórico.`;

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
                { role: "system", content: SYSTEM_PROMPT },
                { role: "system", content: langDirective },
                { role: "system", content: MENTOR_UNIFIED_OUTPUT },
                { role: "user", content: userMsg },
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
            console.error("mentor-empreendedorismo-cristao-v2 gateway error:", upstream.status, t);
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
              `[OPENAI_USAGE] route=mentor-empreendedorismo-cristao-v2 model=gpt-4o-mini prompt=${promptTok} completion=${completionTok} total=${totalTok} est_cost_usd=${estCostUSD.toFixed(6)}`,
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
          console.error("mentor-empreendedorismo-cristao-v2 upstream error:", error);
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
