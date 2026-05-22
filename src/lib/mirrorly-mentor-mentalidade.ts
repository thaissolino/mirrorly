import { supabase } from "@/integrations/supabase/client";

export type MentalidadeResult = {
  insight: string | null;
  pergunta: string | null;
};

/**
 * Chama o webhook do mentor "Mentalidade" (n8n) via proxy server-side.
 *
 * Body enviado:
 *   { user_id, resposta, onboarding: [{ pergunta, resposta }] }
 *
 * Aceita várias formas de resposta do n8n e normaliza para
 * { insight, pergunta }.
 */
export async function callMentorMentalidade(args: {
  resposta: string;
  onboarding?: { pergunta: string; resposta: string }[];
}): Promise<MentalidadeResult> {
  if (typeof window === "undefined") return { insight: null, pergunta: null };
  try {
    let userId: string | null = null;
    try {
      const { data } = await supabase.auth.getSession();
      userId = data.session?.user.id ?? null;
    } catch {
      /* noop */
    }

    const res = await fetch("/api/public/mentor-mentalidade", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user_id: userId,
        resposta: args.resposta,
        onboarding: args.onboarding ?? [],
      }),
    });
    if (!res.ok) {
      console.warn("[mirrorly] mentor-mentalidade failed", res.status);
      return { insight: null, pergunta: null };
    }

    const ct = res.headers.get("content-type") ?? "";
    let insight: string | null = null;
    let pergunta: string | null = null;

    if (ct.includes("application/json")) {
      const data = (await res.json()) as unknown;
      const node = Array.isArray(data) ? (data[0] ?? {}) : (data ?? {});
      const obj = node as Record<string, unknown>;
      const pickStr = (v: unknown): string | null =>
        typeof v === "string" && v.trim().length > 0 ? v.trim() : null;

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

      // Fallback: alguns workflows devolvem { output: "..." } com
      // insight + pergunta concatenados.
      if (!insight && !pergunta) {
        const raw =
          pickStr(obj.output) ??
          pickStr(obj.text) ??
          pickStr(obj.message) ??
          pickStr(obj.content);
        if (raw) {
          const parsed = splitInsightAndQuestion(raw);
          insight = parsed.insight;
          pergunta = parsed.pergunta;
        }
      }
    } else {
      const raw = (await res.text()).trim();
      const parsed = splitInsightAndQuestion(raw);
      insight = parsed.insight;
      pergunta = parsed.pergunta;
    }

    return { insight, pergunta };
  } catch (err) {
    console.warn("[mirrorly] mentor-mentalidade error", err);
    return { insight: null, pergunta: null };
  }
}

/**
 * Quebra um texto livre em insight + pergunta. A pergunta é, por
 * convenção, a última frase que termina com "?". Tudo antes é insight.
 */
function splitInsightAndQuestion(raw: string): MentalidadeResult {
  const text = raw.trim();
  if (!text) return { insight: null, pergunta: null };

  // Procura a última ocorrência de "?" para isolar a pergunta.
  const lastQ = text.lastIndexOf("?");
  if (lastQ === -1) {
    return { insight: text, pergunta: null };
  }

  // Caminha de trás pra frente até encontrar início da última frase.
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
  return { insight, pergunta: pergunta || null };
}
