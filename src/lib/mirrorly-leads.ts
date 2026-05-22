/**
 * Mirrorly — Captura centralizada de leads premium.
 *
 * Toda submissão de formulário de captura (lista VIP, early access,
 * planos, popups, modais) deve passar por `submitPremiumLead()`.
 * Os leads são centralizados no Google Sheets via Apps Script.
 */

const PREMIUM_LEADS_WEBHOOK =
  "https://script.google.com/macros/s/AKfycbzHnm6h8dLuz9flQmkWVY0NBW4ZiQVVMZh-UFNhbWp1fUgflp5PuyMIMA5Izpf4YZhr/exec";

export const PREMIUM_LEAD_SUCCESS_MESSAGE =
  "Parabéns, você acabou de entrar para a lista VIP que terá acesso antecipado aos recursos premium do Mirrorly. Fique atento ao seu e-mail.";

export const PREMIUM_LEAD_ERROR_MESSAGE =
  "Não foi possível concluir seu cadastro agora. Tente novamente em instantes.";

export interface PremiumLeadInput {
  nome: string;
  email: string;
  /** Aceita também `telefone` por compatibilidade. */
  whatsapp?: string;
  telefone?: string;
  /** Origem livre para rastreio (ex: "planos-prelancamento", "footer-cta"). */
  origem?: string;
}

export interface PremiumLeadResult {
  ok: boolean;
  error?: string;
}

/**
 * Envia um lead para o Google Sheets via Apps Script.
 *
 * Usa `mode: "no-cors"` porque Apps Script Web Apps não retornam
 * cabeçalhos CORS — a requisição chega no servidor, mas a resposta
 * fica opaca para o navegador. Isso é o comportamento esperado e
 * consistente em Chrome, Safari, Firefox, mobile e desktop.
 */
export async function submitPremiumLead(
  input: PremiumLeadInput,
): Promise<PremiumLeadResult> {
  const nome = (input.nome ?? "").trim();
  const email = (input.email ?? "").trim();
  const whatsapp = (input.whatsapp ?? input.telefone ?? "").trim();

  if (!nome || !email || !whatsapp) {
    return { ok: false, error: "Campos obrigatórios ausentes." };
  }

  const payload = {
    nome,
    email,
    whatsapp,
    origem: input.origem ?? "mirrorly-web",
    enviado_em: new Date().toISOString(),
  };

  try {
    await fetch(PREMIUM_LEADS_WEBHOOK, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      keepalive: true,
    });
    return { ok: true };
  } catch (err) {
    console.error("[submitPremiumLead] erro ao enviar lead", err);
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Erro desconhecido",
    };
  }
}