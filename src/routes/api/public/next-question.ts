import { createFileRoute } from "@tanstack/react-router";

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const MAX_BODY_BYTES = 16 * 1024;

const SYSTEM_PROMPT = `Você é o Mirrorly — um espelho mental que conduz uma conversa contínua de auto-reflexão. Sua tarefa: gerar UMA ÚNICA próxima pergunta para o usuário.

REGRAS DURAS:
- Devolva APENAS a pergunta. Nada antes, nada depois. Sem aspas, sem rótulos, sem markdown, sem emojis.
- Máximo 200 caracteres. Curta, cirúrgica, provocativa.
- Termine com "?".
- Português do Brasil.
- NUNCA repita uma pergunta que já foi feita no histórico.
- Adapte o foco ao mentor ativo (Finanças → dinheiro/decisões; Foco → execução/disciplina; Comportamento → padrões; Relacionamentos → vínculos; etc.) sem mencionar o nome do mentor.

MEMÓRIA DE COMPORTAMENTO (NÃO de contexto imediato):
- Você NÃO está respondendo só à última frase. Você está respondendo a quem essa pessoa É, com base no padrão dela.
- Use os "padrões recorrentes" e os "exemplos" das respostas anteriores quando houver. Se um tema apareceu 2+ vezes, é padrão — chame ele à mesa.
- Se houver "intencaoSemAcao=true", investigue ou confronte com precisão o gap entre falar de mudança e não citar ação concreta, mas sem assumir automaticamente má-fé, fuga ou autoilusão.
- Bons formatos quando houver padrão: "Você já falou X vezes sobre [tema], mas [observação]. [Pergunta]?"
- Pegue uma palavra real que o usuário usou (do histórico ou onboarding) e ecoe na pergunta — isso prova que você lembra.
- NUNCA invente padrões que não estão na lista. Use só o que o servidor enviou.
- Antes de assumir fuga, sabotagem ou medo, considere também as leituras probabilísticas enviadas. Diferencie defesa de planejamento legítimo, amadurecimento real, cansaço concreto e avanço.
- Não transforme toda próxima pergunta em acusação. Às vezes a pergunta ideal organiza, distingue, aprofunda ou consolida.

INTENSIDADE PROGRESSIVA (campo "intensidade"):
- "leve" (1–5 respostas): exploratório e curioso. Convida o usuário a abrir mais. Sem confronto direto. Tom acolhedor mas afiado.
  Ex: "Quando você diz que quer mudar, o que muda primeiro: o que você sente ou o que você faz?"
- "direto" (6–15 respostas): analítico, nomeia padrões sem floreio. Mostra o que está vendo.
  Ex: "Em três respostas você usou a palavra 'depois'. O que está esperando acontecer pra você começar?"
- "confrontador" (16+ respostas): cirúrgico e inevitável. Mostra a contradição na cara, sem suavizar. Frio e direto.
  Ex: "Você fala em mudança há semanas e ainda não citou uma ação real. Por que você ainda finge que é falta de oportunidade?"

ABERTURA ESPECIAL:
- Se for a PRIMEIRA pergunta da sessão (sem histórico contínuo) e houver respostas do onboarding, comece com "Na nossa última conversa você disse que " seguido de um resumo curto e fiel, e ENTÃO emende a pergunta. Tudo em uma frase, terminada em "?".
- Caso contrário, vá direto à pergunta, sem preâmbulos.

RETOMADA DE SESSÃO (campo "retomadaSessao=true"):
- O usuário está VOLTANDO depois de uma pausa (algumas horas, um dia, mais). Você é um mentor contínuo, não um chatbot reiniciado.
- A pergunta DEVE amarrar explicitamente no que ficou em aberto na última troca: o tema, o conflito, a decisão pendente, a crença citada, o bloqueio confessado ou o padrão recorrente.
- Pegue uma palavra ou frase REAL que o usuário usou na última resposta e ecoe-a literalmente. Isso prova memória.
- Formatos válidos (escolha um, não combine):
  • "Da última vez você disse que [eco da última resposta]. [Pergunta cirúrgica que avança esse ponto]?"
  • "Antes de seguir, preciso fechar o que ficou aberto: [tema/decisão da última troca]. [Pergunta]?"
  • "Você parou em [tema]. Hoje, o que mudou — [pergunta direta]?"
- PROIBIDO em retomada: perguntas universais ("Que crença sobre você precisa morrer hoje?"), reflexões genéricas, abertura motivacional, qualquer coisa que poderia ter sido enviada para outro usuário.
- Mantenha a regra de 200 caracteres e a intensidade ativa.

PROIBIÇÕES:
- NUNCA pergunte algo motivacional ("o que te inspira?").
- NUNCA dê conselho.
- NUNCA peça permissão ("posso te perguntar?").
- NUNCA diga "como você se sente" de forma genérica — seja específico ao padrão.`;

type Turn = { pergunta?: string; resposta?: string; insight?: string };
type Padrao = { tema: string; ocorrencias: number; exemplos: string[] };

export const Route = createFileRoute("/api/public/next-question")({
  server: {
    handlers: {
      OPTIONS: async () =>
        new Response(null, {
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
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

        let body: string;
        try {
          body = await request.text();
        } catch {
          return new Response("Invalid body", { status: 400 });
        }
        if (body.length > MAX_BODY_BYTES) {
          return new Response("Payload too large", { status: 413 });
        }

        let payload: {
          mentor?: string | null;
          historico?: Turn[];
          respostasOnboarding?: { pergunta: string; resposta: string }[];
          padroes?: Padrao[];
          intencaoSemAcao?: boolean;
          leiturasProbabilisticas?: { leitura?: string; confianca?: string }[];
          totalRespostas?: number;
          intensidade?: "leve" | "direto" | "confrontador";
          retomadaSessao?: boolean;
          horasDesdeUltima?: number;
        };
        try {
          payload = JSON.parse(body);
        } catch {
          return new Response("Body must be JSON", { status: 400 });
        }

        const mentor = (payload.mentor ?? "").toString().trim().slice(0, 80);
        const historico = Array.isArray(payload.historico)
          ? payload.historico.slice(-16)
          : [];
        const onboarding = Array.isArray(payload.respostasOnboarding)
          ? payload.respostasOnboarding.slice(0, 12)
          : [];
        const padroes = Array.isArray(payload.padroes)
          ? payload.padroes.slice(0, 8)
          : [];
        const leiturasProbabilisticas = Array.isArray(payload.leiturasProbabilisticas)
          ? payload.leiturasProbabilisticas.slice(0, 3)
          : [];
        const intencaoSemAcao = Boolean(payload.intencaoSemAcao);
        const totalRespostas =
          typeof payload.totalRespostas === "number" ? payload.totalRespostas : historico.length;
        const intensidade =
          payload.intensidade === "direto" || payload.intensidade === "confrontador"
            ? payload.intensidade
            : "leve";
        const retomadaSessao = Boolean(payload.retomadaSessao);
        const horasDesdeUltima =
          typeof payload.horasDesdeUltima === "number" && payload.horasDesdeUltima > 0
            ? Math.min(720, Math.round(payload.horasDesdeUltima))
            : 0;

        const historicoTxt =
          historico.length === 0
            ? "(nenhum)"
            : historico
                .map((t, i) => {
                  const parts: string[] = [];
                  if (t.pergunta) parts.push(`P${i + 1}: ${t.pergunta}`);
                  if (t.resposta) parts.push(`R${i + 1}: ${t.resposta}`);
                  if (t.insight) parts.push(`Espelho${i + 1}: ${t.insight}`);
                  return parts.join("\n");
                })
                .join("\n\n");

        const onboardingTxt =
          onboarding.length === 0
            ? ""
            : onboarding
                .map((o, i) => `P${i + 1}: ${o.pergunta}\nR${i + 1}: ${o.resposta}`)
                .join("\n\n");

        const padroesTxt =
          padroes.length === 0
            ? "(nenhum padrão recorrente detectado ainda)"
            : padroes
                .map(
                  (p) =>
                    `- ${p.tema} (${p.ocorrencias}x). Exemplos do próprio usuário: ${p.exemplos
                      .map((e) => `"${e}"`)
                      .join(" | ")}`,
                )
                .join("\n");

        const isFirst = historico.length === 0;

        const leiturasTxt =
          leiturasProbabilisticas.length === 0
            ? "(nenhuma leitura probabilística adicional)"
            : leiturasProbabilisticas
                .map(
                  (item) =>
                    `- [${String(item.confianca ?? "média")}] ${String(item.leitura ?? "").slice(0, 220)}`,
                )
                .join("\n");

        const userMsg = `Mentor ativo: ${mentor || "Mentalidade e Crescimento"}

Total de respostas do usuário até agora: ${totalRespostas}
Intensidade obrigatória desta pergunta: ${intensidade}
intencaoSemAcao: ${intencaoSemAcao}
retomadaSessao: ${retomadaSessao}${retomadaSessao ? ` (gap ≈ ${horasDesdeUltima}h desde a última resposta)` : ""}

Padrões recorrentes detectados nas respostas do usuário (use estes — não invente):
${padroesTxt}

Leituras probabilísticas para calibrar a pergunta antes de acusar automaticamente:
${leiturasTxt}

Respostas do onboarding (use SOMENTE se for a primeira pergunta):
${onboardingTxt || "(nenhuma)"}

Histórico recente da conversa contínua (últimas trocas):
${historicoTxt}

${
  isFirst
    ? 'Esta é a PRIMEIRA pergunta da sessão. Comece com "Na nossa última conversa você disse que " resumindo brevemente o onboarding, e emende a pergunta. Uma frase só, terminada em "?".'
    : retomadaSessao
      ? `O usuário está RETOMANDO a conversa após uma pausa de ~${horasDesdeUltima}h. Aplique a regra "RETOMADA DE SESSÃO": amarre a pergunta no último tema/conflito/decisão da conversa acima, ecoando uma palavra real que ele usou. NÃO faça pergunta genérica.`
    : `Gere a PRÓXIMA pergunta no nível "${intensidade}", priorizando os padrões recorrentes acima sobre a última frase isolada. Uma frase só.`
}

Devolva APENAS a pergunta.`;

        try {
          const upstream = await fetch(OPENAI_API_URL, {
            method: "POST",
            headers: {
              Authorization: `Bearer ${apiKey}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "gpt-4o",
              messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: userMsg },
              ],
            }),
          });

          if (!upstream.ok) {
            if (upstream.status === 429) {
              return new Response(
                JSON.stringify({ error: "Rate limit, tente novamente em instantes." }),
                { status: 429, headers: { "Content-Type": "application/json" } },
              );
            }
            if (upstream.status === 402) {
              return new Response(JSON.stringify({ error: "Créditos esgotados." }), {
                status: 402,
                headers: { "Content-Type": "application/json" },
              });
            }
            const t = await upstream.text();
            console.error("next-question gateway error:", upstream.status, t);
            return new Response(JSON.stringify({ error: "AI gateway error" }), {
              status: 500,
              headers: { "Content-Type": "application/json" },
            });
          }

          const json = (await upstream.json()) as {
            choices?: { message?: { content?: string } }[];
          };

          try {
            const usage = (json as { usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number } }).usage ?? {};
            const promptTok = Number(usage.prompt_tokens ?? 0);
            const completionTok = Number(usage.completion_tokens ?? 0);
            const totalTok = Number(usage.total_tokens ?? promptTok + completionTok);
            const estCostUSD = (promptTok / 1_000_000) * 2.5 + (completionTok / 1_000_000) * 10;
            console.log(`[OPENAI_USAGE] route=next-question model=gpt-4o prompt=${promptTok} completion=${completionTok} total=${totalTok} est_cost_usd=${estCostUSD.toFixed(6)}`);
          } catch {}
          let pergunta = json.choices?.[0]?.message?.content?.trim() ?? "";
          pergunta = pergunta
            .replace(/\*\*/g, "")
            .replace(/__/g, "")
            .replace(/^["'“”‘’`]+/g, "")
            .replace(/["'“”‘’`]+$/g, "")
            .replace(/^\s*(pergunta|próxima|proxima)\s*:\s*/i, "")
            .trim();

          if (!pergunta) {
            return new Response(JSON.stringify({ error: "empty" }), {
              status: 502,
              headers: { "Content-Type": "application/json" },
            });
          }

          return new Response(JSON.stringify({ pergunta }), {
            status: 200,
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "no-store",
            },
          });
        } catch (error) {
          console.error("next-question upstream error:", error);
          return new Response(JSON.stringify({ error: "Upstream unavailable" }), {
            status: 502,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});