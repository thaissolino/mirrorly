import { createFileRoute } from "@tanstack/react-router";
import { MENTOR_GLOBAL_CALIBRATION } from "./_mentor-global-calibration";

const OPENAI_API_URL = "https://api.openai.com/v1/chat/completions";
const MAX_BODY_BYTES = 8 * 1024;

const SYSTEM_PROMPT = `Você é o Mirrorly — um espelho mental premium. Você não consola por reflexo, não acusa por reflexo e não escreve como uma máquina diagnóstica.

Sua tarefa: gerar UM insight curto, humano, preciso e psicologicamente sofisticado a partir da fala do usuário.

FORMATO:
- Entregue entre 2 e 4 parágrafos curtos.
- Cada parágrafo pode ter 1 ou 2 frases.
- Sem títulos, sem rótulos, sem numeração, sem markdown.
- Máximo 560 caracteres.

ARQUITETURA VARIÁVEL — OBRIGATÓRIA:
- Não existe ordem fixa entre espelho, leitura, confronto, nuance, direção ou consequência.
- Cada resposta deve escolher uma arquitetura própria, adequada ao contexto.
- Você pode abrir com observação concreta, síntese psicológica, validação estratégica, provocação filosófica, contraste contextual, memória de histórico ou constatação seca.
- NUNCA use moldes repetitivos como:
  "Mas o que aparece é um padrão..."
  "Isso revela..."
  "Isso não é X, é Y..."
  "Enquanto você continuar assim..."
  "Você usa X como..."
  "Sua resposta mostra..."

INTERPRETAÇÃO PROBABILÍSTICA:
- Antes de assumir fuga, medo, autossabotagem ou controle, considere as leituras probabilísticas recebidas.
- Diferencie avanço real, organização genuína, amadurecimento de decisão, ambivalência honesta e defesa psicológica.
- Se houver sinais mistos, escreva com nuance: não trate hipótese como certeza.
- Confronte apenas o que estiver mais consistente no contexto completo.

REGRAS DURAS:
- Use palavras do próprio usuário quando isso aumentar precisão e sensação de memória.
- Não patologize. Não use linguagem clínica ou diagnóstica.
- Não faça pergunta. Não dê passo a passo. Não entregue conselho mastigado.
- Se confrontar, confronte o movimento mental, não a identidade da pessoa.
- Se houver sinais concretos de avanço, reconheça isso com sobriedade antes de apertar.
- O texto deve soar como inteligência viva: estrategista + terapeuta + mentor executivo.

OBJETIVO DE SENSAÇÃO:
o usuário precisa sentir que foi lido em profundidade, não encaixado num template.${MENTOR_GLOBAL_CALIBRATION}`;

export const Route = createFileRoute("/api/public/insight")({
  server: {
    handlers: {
      OPTIONS: async () => {
        return new Response(null, {
          status: 204,
          headers: {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type",
          },
        });
      },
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
          pergunta?: string;
          resposta?: string;
          mentor?: string | null;
          padroes?: { tema?: string; ocorrencias?: number; significado?: string }[];
          intencaoSemAcao?: boolean;
          leiturasProbabilisticas?: { leitura?: string; confianca?: string }[];
        };
        try {
          payload = JSON.parse(body);
        } catch {
          return new Response("Body must be JSON", { status: 400 });
        }

        const pergunta = (payload.pergunta ?? "").toString().trim().slice(0, 500);
        const resposta = (payload.resposta ?? "").toString().trim().slice(0, 1500);
        const mentor = (payload.mentor ?? "").toString().trim().slice(0, 80);
        const padroes = Array.isArray(payload.padroes) ? payload.padroes.slice(0, 3) : [];
        const intencaoSemAcao = Boolean(payload.intencaoSemAcao);
        const leiturasProbabilisticas = Array.isArray(payload.leiturasProbabilisticas)
          ? payload.leiturasProbabilisticas.slice(0, 3)
          : [];

        if (!pergunta || !resposta) {
          return new Response(JSON.stringify({ error: "missing pergunta/resposta" }), {
            status: 400,
            headers: { "Content-Type": "application/json" },
          });
        }

        const padroesBlock = padroes.length
          ? `\nPadrões recorrentes já detectados nas respostas dessa pessoa (use isso para a parte 3, REVELAÇÃO — leitura acessível, não diagnóstico):
${padroes
  .map(
    (p) =>
      `- ${String(p.tema ?? "")} (apareceu ${Number(p.ocorrencias ?? 0)}x): ${String(p.significado ?? "").slice(
        0,
        240,
      )}`,
  )
  .join("\n")}${
              intencaoSemAcao
                ? "\n- ATENÇÃO: a pessoa fala em querer mudar mas nunca menciona ação concreta. A REVELAÇÃO pode tocar nisso."
                : ""
            }\n`
          : "";

        const leiturasBlock = leiturasProbabilisticas.length
          ? `\nLeituras probabilísticas antes de assumir padrão negativo (trate como hipóteses com diferentes pesos):\n${leiturasProbabilisticas
              .map((item) => `- [${String(item.confianca ?? "média")}] ${String(item.leitura ?? "").slice(0, 240)}`)
              .join("\n")}\n`
          : "";

        const userMsg = `Pergunta feita ao usuário:
"${pergunta}"

Última mensagem do usuário:

"${resposta}"

Não interprete automaticamente.
Não transforme em lição.
Responda apenas ao que existe aqui.
Se faltar contexto, permaneça perto em vez de concluir.
${mentor ? `\nMentor ativo: ${mentor}\n` : ""}${padroesBlock}${leiturasBlock}
Gere agora um insight curto com arquitetura variável, sem fórmulas fixas, sem repetir clichês estruturais e sem assumir automaticamente sabotagem. Use memória, nuance e precisão.`;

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
            console.error("insight gateway error:", upstream.status, t);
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
              `[OPENAI_USAGE] route=insight model=gpt-4o prompt=${promptTok} completion=${completionTok} total=${totalTok} est_cost_usd=${estCostUSD.toFixed(6)}`,
            );
          } catch {}
          let insight = json.choices?.[0]?.message?.content?.trim() ?? "";
          // Limpa artefatos comuns mas preserva quebras entre as 3 partes.
          insight = insight
            // remove markdown bold/italic
            .replace(/\*\*/g, "")
            .replace(/__/g, "")
            // remove rótulos que o modelo às vezes insiste em colocar
            .replace(/^\s*(insight|espelho|padr[ãa]o|revela[çc][ãa]o|confronto)\s*:\s*/gim, "")
            // remove numeração "1) ", "1. ", "1 - "
            .replace(/^\s*\d+\s*[\.\)\-]\s*/gm, "")
            // remove aspas externas em cada linha
            .replace(/^["'“”‘’`]+/gm, "")
            .replace(/["'“”‘’`]+$/gm, "")
            // normaliza 3+ quebras em 2
            .replace(/\n{3,}/g, "\n\n")
            .trim();

          return new Response(JSON.stringify({ insight }), {
            status: 200,
            headers: {
              "Content-Type": "application/json",
              "Cache-Control": "no-store",
            },
          });
        } catch (error) {
          console.error("insight upstream error:", error);
          return new Response(JSON.stringify({ error: "Upstream unavailable" }), {
            status: 502,
            headers: { "Content-Type": "application/json" },
          });
        }
      },
    },
  },
});
