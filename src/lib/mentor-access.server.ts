import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

export const FREE_DAILY_LIMIT = 10;
export const FREE_COOLDOWN_HOURS = 3;
const FREE_COOLDOWN_MS = FREE_COOLDOWN_HOURS * 60 * 60 * 1000;
const TODAY_UTC = () => new Date().toISOString().slice(0, 10);

function isWithinCooldown(updatedAt: string | null | undefined): boolean {
  if (!updatedAt) return false;
  const last = new Date(updatedAt).getTime();
  return Date.now() - last < FREE_COOLDOWN_MS;
}

export type DailyAccess = {
  allowed: boolean;
  plan: string;
  used: number;
  limit: number;
};

type UserScopedSupabase = SupabaseClient<Database>;

async function readUserPlan(client: UserScopedSupabase, userId: string): Promise<string> {
  try {
    const { data } = await client
      .from("users")
      .select("plan")
      .eq("id", userId)
      .maybeSingle();
    const raw = (data?.plan ?? "free").toString().toLowerCase().trim();
    return raw || "free";
  } catch (err) {
    console.warn("[mentor-access] failed to read plan", err);
    return "free";
  }
}

function isUnlimitedPlan(plan: string): boolean {
  return plan === "premium" || plan === "admin" || plan === "founder";
}

/**
 * Lê o uso diário atual. Retorna 0 se:
 * - ainda não existe linha do dia, OU
 * - passaram mais de 3h desde a última mensagem (cooldown Free).
 */
async function readDailyCount(client: UserScopedSupabase, userId: string): Promise<number> {
  try {
    const todayUtc = TODAY_UTC();
    const { data, error } = await client
      .from("users")
      .select("daily_messages_used, last_message_date, updated_at")
      .eq("id", userId)
      .maybeSingle();
    if (error) throw error;
    if (!data) return 0;
    const isSameDate = data.last_message_date === todayUtc;
    const withinCooldown = isWithinCooldown(data.updated_at);
    return isSameDate && withinCooldown ? Number(data.daily_messages_used ?? 0) : 0;
  } catch (err) {
    console.warn("[mentor-access] readDailyCount failed", err);
    return 0;
  }
}

/**
 * Server-side enforcement do limite FREE vs PREMIUM.
 * - PREMIUM/ADMIN/FOUNDER → ilimitado.
 * - FREE → bloqueia ao atingir FREE_DAILY_LIMIT mensagens dentro de uma
 *   janela de 3h. Após 3h sem mensagens, o contador reseta automaticamente.
 */
export async function checkDailyLimit(
  client: UserScopedSupabase,
  userId: string | null | undefined,
): Promise<DailyAccess> {
  if (!userId) {
    return { allowed: true, plan: "anonymous", used: 0, limit: FREE_DAILY_LIMIT };
  }

  const plan = await readUserPlan(client, userId);

  if (isUnlimitedPlan(plan)) {
    const used = await readDailyCount(client, userId);
    return { allowed: true, plan, used, limit: Number.POSITIVE_INFINITY };
  }

  const used = await readDailyCount(client, userId);
  return {
    allowed: used < FREE_DAILY_LIMIT,
    plan,
    used,
    limit: FREE_DAILY_LIMIT,
  };
}

/**
 * Incrementa o contador de mensagens do usuário. Reseta automaticamente
 * se passaram mais de 3h desde a última mensagem (cooldown Free).
 * Retorna o novo total e o plano vigente.
 * Chamado pelos endpoints dos mentores APÓS resposta bem-sucedida da OpenAI.
 */
export async function recordMentorUsage(
  client: UserScopedSupabase,
  userId: string | null | undefined,
): Promise<DailyAccess> {
  if (!userId) {
    return { allowed: true, plan: "anonymous", used: 0, limit: FREE_DAILY_LIMIT };
  }
  const plan = await readUserPlan(client, userId);
  const limit = isUnlimitedPlan(plan) ? Number.POSITIVE_INFINITY : FREE_DAILY_LIMIT;
  const todayUtc = TODAY_UTC();
  try {
    const currentUsed = await readDailyCount(client, userId);
    const nextUsed = currentUsed + 1;
    const updatePayload: Database["public"]["Tables"]["users"]["Update"] = {
      daily_messages_used: nextUsed,
      last_message_date: todayUtc,
      // Anchor explícito do cooldown Free. Marcamos `updated_at` SEMPRE que
      // uma mensagem é registrada para garantir que o cliente calcule o
      // tempo restante a partir do momento real da última mensagem — e
      // não de qualquer outra escrita no row de `users`.
      updated_at: new Date().toISOString(),
    };
    if (!isUnlimitedPlan(plan)) {
      updatePayload.daily_messages_limit = FREE_DAILY_LIMIT;
    }

    const { error } = await client
      .from("users")
      .update(updatePayload)
      .eq("id", userId);
    if (error) throw error;
    return { allowed: true, plan, used: nextUsed, limit };
  } catch (err) {
    console.warn("[mentor-access] recordMentorUsage failed", err);
    const used = await readDailyCount(client, userId);
    return {
      allowed: isUnlimitedPlan(plan) ? true : used < FREE_DAILY_LIMIT,
      plan,
      used,
      limit,
    };
  }
}

/**
 * Helper para serializar usage em JSON (Infinity → null).
 */
export function serializeUsage(access: DailyAccess) {
  return {
    plan: access.plan,
    used: access.used,
    limit: Number.isFinite(access.limit) ? access.limit : null,
  };
}

export const DAILY_LIMIT_MESSAGE =
  "Você atingiu o limite do plano Free. Tire um tempo — seu reflexo continua aqui quando você voltar. Volte mais tarde para seguir sua jornada no Mirrorly.";
