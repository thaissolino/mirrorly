export type SemanticInputAssessment = {
  meaningful: boolean;
  reason:
    | "valid"
    | "empty"
    | "too_short"
    | "numbers_only"
    | "symbols_only"
    | "repeated_characters"
    | "test_pattern"
    | "keyboard_smash"
    | "gibberish"
    | "noisy_symbols";
};

const MEANINGFUL_SHORT_INPUTS = new Set([
  "sim",
  "não",
  "nao",
  "ok",
  "oi",
  "olá",
  "ola",
  "medo",
  "dor",
  "raiva",
  "culpa",
  "triste",
  "ansiedade",
  "vazio",
  "cansei",
  "parei",
  "voltei",
  "confuso",
  "confusa",
  "travado",
  "travada",
  "cansaço",
  "cansaco",
]);

const TEST_PATTERN = /^(?:qwerty|asdfg?|zxcvb?|hjkl|qaz|wsx|edc|rfv|tgb|teste?|teste123|abcd?|1234|0000|9999|lorem|ipsum)$/i;
const KEYBOARD_SMASH_PATTERN = /(qwer|asdf|zxcv|hjkl|qaz|wsx|edc|rfv|tgb)/i;
const VOWEL_PATTERN = /[aeiouáéíóúàâêôãõäëïöü]/gi;

function normalizeSemanticText(input: string): string {
  return input
    .trim()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function assessSemanticInput(input: string): SemanticInputAssessment {
  const trimmed = input.trim();
  if (!trimmed) return { meaningful: false, reason: "empty" };

  const normalized = normalizeSemanticText(trimmed);
  if (MEANINGFUL_SHORT_INPUTS.has(normalized)) {
    return { meaningful: true, reason: "valid" };
  }

  const tokens = normalized.match(/[\p{L}\p{N}]+/gu) ?? [];
  const letters = trimmed.match(/\p{L}/gu) ?? [];
  const digits = trimmed.match(/\p{N}/gu) ?? [];
  const symbols = trimmed.match(/[^\p{L}\p{N}\s.,!?;:'"()\-–—]/gu) ?? [];

  if (letters.length === 0 && digits.length > 0) {
    return { meaningful: false, reason: "numbers_only" };
  }

  if (letters.length === 0 && digits.length === 0) {
    return { meaningful: false, reason: "symbols_only" };
  }

  if (normalized.length <= 1) {
    return { meaningful: false, reason: "too_short" };
  }

  if (tokens.length === 0 || tokens.every((token) => token.length <= 1)) {
    return { meaningful: false, reason: "too_short" };
  }

  const joinedAlpha = tokens.join("");
  if (/^(.)\1{2,}$/u.test(joinedAlpha)) {
    return { meaningful: false, reason: "repeated_characters" };
  }

  if (TEST_PATTERN.test(joinedAlpha)) {
    return { meaningful: false, reason: "test_pattern" };
  }

  if (tokens.length === 1) {
    const word = tokens[0];
    if (/^\d+$/u.test(word)) {
      return { meaningful: false, reason: "numbers_only" };
    }
    if (word.length <= 2) {
      return { meaningful: false, reason: "too_short" };
    }
    if (KEYBOARD_SMASH_PATTERN.test(word)) {
      return { meaningful: false, reason: "keyboard_smash" };
    }

    const vowelMatches = word.match(VOWEL_PATTERN) ?? [];
    const vowelRatio = vowelMatches.length / Math.max(word.length, 1);
    if (/^[a-z]+$/u.test(word) && word.length >= 4 && (vowelMatches.length === 0 || vowelRatio < 0.2)) {
      return { meaningful: false, reason: "gibberish" };
    }
  }

  const symbolRatio = symbols.length / Math.max(trimmed.length, 1);
  if (symbolRatio > 0.45 && letters.length < 5) {
    return { meaningful: false, reason: "noisy_symbols" };
  }

  return { meaningful: true, reason: "valid" };
}

export function buildSemanticInterruptionResponse(args: {
  attempt: number;
  mentor: string;
  firstName?: string | null;
}): string {
  const name = args.firstName?.trim().split(/\s+/)[0] ?? null;
  const prefix = args.attempt >= 2 && name ? `${name}, ` : "";

  if (args.attempt <= 1) {
    return `${prefix}você pode até jogar qualquer coisa aqui só para continuar andando, mas isso não te move um centímetro.

Quando você responde no ruído, não é o mentor de ${args.mentor} que fica sem contexto — é você que escapa do ponto que precisava encarar.

Volta para a pergunta real e responde com honestidade.`;
  }

  if (args.attempt === 2) {
    return `${prefix}de novo você tenta preencher o silêncio com ruído.

Isso já não parece distração; parece defesa. E enquanto você responder para escapar, essa conversa para de trabalhar a seu favor.

Se quiser seguir de verdade, para de testar a borda e entra no que está evitando dizer.`;
  }

  return `${prefix}agora o ruído já virou padrão.

Não é falta de inteligência nem de pergunta — é resistência a se encontrar com a resposta. Continuar fingindo só prolonga exatamente o ponto que está te travando.

Quando você decidir falar sério, eu retomo daqui sem perder o fio.`;
}

export function countSemanticInterruptionsInHistory(
  turns: Array<{ insight?: string | null }>,
): number {
  return turns.slice(-6).reduce((count, turn) => {
    const insight = (turn.insight ?? "").toLowerCase();
    return insight.includes("volta para a pergunta real") ||
      insight.includes("responde com honestidade") ||
      insight.includes("para de testar a borda")
      ? count + 1
      : count;
  }, 0);
}