import type { StoredMirrorlySession } from "@/lib/mirrorly-session-storage";
import type { MentorPersona } from "@/lib/mirrorly-mentor-registry";
import type { HistoricoTurn } from "@/lib/mirrorly-next-question";

/**
 * Constrói o "Insight baseado em você" exibido no topo do /app.
 * Combina:
 *  - respostas reais das 3 fases do onboarding
 *  - perfil identificado
 *  - mentor designado + persona
 *
 * Resultado é específico, contextual e diagnóstico — nunca genérico.
 */
export function buildPersonalInsight(args: {
  stored: StoredMirrorlySession | null;
  mentor: MentorPersona;
  perfil: string;
  firstName?: string | null;
}): string {
  const { stored, mentor, perfil, firstName } = args;

  const answers = stored?.answers ?? {};
  const fase1 = pickAnswers(answers, ["c1", "c2", "c3"]);
  const fase2 = pickAnswers(answers, ["d1", "d2", "d3"]);
  const fase3 = pickAnswers(answers, ["i1", "i2", "i3"]);

  const dorPrincipal = firstSignificant(fase1) ?? firstSignificant(fase2);
  const desejo = firstSignificant(fase3) ?? firstSignificant(fase2);

  const nome = firstName?.trim() ? firstName.trim().split(/\s+/)[0] : null;
  const abertura = nome ? `${nome}, ` : "";

  if (dorPrincipal && desejo) {
    return `${abertura}seu padrão revela um perfil ${perfil.toLowerCase()}: você carrega ${reflect(dorPrincipal)}, e ao mesmo tempo deseja ${reflect(desejo)}. O mentor de ${mentor.label} foi designado porque é ele quem confronta exatamente esse ponto — onde sua ${mentor.personaKeywords[0]} ainda não virou rotina.`;
  }

  if (dorPrincipal) {
    return `${abertura}seu perfil ${perfil.toLowerCase()} mostra que você já entende o que precisa mudar — você falou sobre ${reflect(dorPrincipal)}. O mentor de ${mentor.label} vai trabalhar com você o ponto de fricção entre o que você sabe e o que você executa.`;
  }

  if (desejo) {
    return `${abertura}você descreveu um desejo claro: ${reflect(desejo)}. Como perfil ${perfil.toLowerCase()}, sua próxima fronteira está em transformar essa visão em ${mentor.personaKeywords[0]} concreta — e é por isso que o mentor de ${mentor.label} foi designado pra você.`;
  }

  // Fallback ainda específico ao mentor designado.
  return `${abertura}seu perfil ${perfil.toLowerCase()} foi alinhado ao mentor de ${mentor.label}. A partir daqui, o foco é ${mentor.personaKeywords.slice(0, 3).join(", ")} — sem rodeios.`;
}

function pickAnswers(map: Record<string, string>, keys: string[]): string[] {
  return keys
    .map((k) => map[k])
    .filter((v): v is string => typeof v === "string" && v.trim().length > 0);
}

function firstSignificant(list: string[]): string | null {
  for (const v of list) {
    const t = v.trim();
    if (t.length >= 8) return t;
  }
  return null;
}

/**
 * Refrasea a resposta crua do usuário pra primeira pessoa narrativa,
 * sem distorcer o conteúdo. Mantém curto e legível.
 */
function reflect(raw: string): string {
  const cleaned = raw
    .replace(/\s+/g, " ")
    .replace(/^[—–-]\s*/, "")
    .trim();
  const lower = cleaned.charAt(0).toLowerCase() + cleaned.slice(1);
  const truncated =
    lower.length > 140 ? lower.slice(0, 140).trimEnd() + "…" : lower;
  return `"${truncated}"`;
}

/**
 * Insight dinâmico — usa a ÚLTIMA conversa real com o mentor quando existe.
 * Se ainda não há turnos (usuário recém-saiu do onboarding), cai no
 * `buildPersonalInsight` baseado nas respostas do onboarding.
 */
export function buildLatestConversationInsight(args: {
  stored: StoredMirrorlySession | null;
  mentor: MentorPersona;
  perfil: string;
  firstName?: string | null;
  turns: HistoricoTurn[];
}): string {
  const { turns, mentor, perfil, firstName } = args;
  const nome = firstName?.trim() ? firstName.trim().split(/\s+/)[0] : null;
  const abertura = nome ? `${nome}, ` : "";

  if (!turns || turns.length === 0) {
    return buildPersonalInsight({
      stored: args.stored,
      mentor: args.mentor,
      perfil: args.perfil,
      firstName: args.firstName,
    });
  }

  const last = turns[turns.length - 1];
  const lastInsight =
    last.insight?.trim() ||
    [...turns].reverse().find((t) => t.insight)?.insight?.trim() ||
    null;
  const respostaCurta = reflect(last.resposta ?? "");

  if (lastInsight) {
    return `${abertura}sua última camada revelou ${respostaCurta}. Seu espelho devolveu: ${lastInsight} O próximo passo do seu mentor de ${mentor.label} é transformar essa consciência em ${mentor.personaKeywords[0]}.`;
  }

  return `${abertura}na sua última conversa você reconheceu ${respostaCurta}. Como perfil ${perfil.toLowerCase()}, o mentor de ${mentor.label} agora vai te confrontar com a próxima camada — ${mentor.personaKeywords.slice(0, 2).join(" e ")}.`;
}