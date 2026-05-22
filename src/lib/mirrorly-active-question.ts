import { supabase } from "@/integrations/supabase/client";

/**
 * Single source of truth para a pergunta de confronto ATIVA do usuário
 * EM CADA MENTOR. A tabela `contexto_usuario` guarda UMA linha por
 * (user_id, mentor_ativo) — cada mentor é uma consciência independente,
 * com sua própria pergunta ativa restaurada em qualquer dispositivo.
 *
 * Regra:
 *  - Toda nova pergunta gerada (hydrate inicial OU pós-resposta) é salva.
 *  - Ao reabrir em qualquer dispositivo, o app PRIMEIRO consulta o valor
 *    do mentor atual; se existir, restaura — não gera pergunta nova.
 *  - Trocar de mentor NÃO apaga a pergunta antiga: ela continua salva
 *    para que ao voltar o usuário retome exatamente de onde parou.
 *  - Refresh nunca gera nova pergunta. Apenas resposta do usuário (ou
 *    lógica oficial do mentor) avança o estado.
 */
export async function loadActiveQuestion(args?: {
  mentor?: string | null;
}): Promise<string | null> {
  if (typeof window === "undefined") return null;
  try {
    const { data: sess } = await supabase.auth.getSession();
    const uid = sess.session?.user.id;
    if (!uid) return null;
    const want = (args?.mentor ?? "").trim();
    if (!want) return null;
    const { data, error } = await supabase
      .from("contexto_usuario")
      .select("ultima_pergunta")
      .eq("user_id", uid)
      .eq("mentor_ativo", want)
      .maybeSingle();
    if (error) {
      console.warn("[mirrorly] loadActiveQuestion failed", error);
      return null;
    }
    const q = (data?.ultima_pergunta ?? "").trim();
    return q.length > 0 ? q : null;
  } catch (err) {
    console.warn("[mirrorly] loadActiveQuestion error", err);
    return null;
  }
}

/**
 * Garante que existe linha de contexto para o (user_id, mentor) atual.
 * NÃO apaga pergunta ativa anterior — cada mentor mantém a própria.
 * Usado ao trocar de mentor (premium).
 */
export async function setActiveMentor(mentor: string): Promise<void> {
  if (typeof window === "undefined") return;
  const label = (mentor ?? "").trim();
  if (!label) return;
  try {
    const { data: sess } = await supabase.auth.getSession();
    const uid = sess.session?.user.id;
    if (!uid) return;
    // INSERT-or-ignore — preserva ultima_pergunta existente desse mentor.
    const { data: existing } = await supabase
      .from("contexto_usuario")
      .select("user_id")
      .eq("user_id", uid)
      .eq("mentor_ativo", label)
      .maybeSingle();
    if (existing) return;
    await supabase.from("contexto_usuario").insert({
      user_id: uid,
      mentor_ativo: label,
      ultima_pergunta: null,
      updated_at: new Date().toISOString(),
    });
  } catch (err) {
    console.warn("[mirrorly] setActiveMentor failed", err);
  }
}

export async function saveActiveQuestion(args: {
  pergunta: string;
  mentor: string;
}): Promise<void> {
  if (typeof window === "undefined") return;
  const pergunta = (args.pergunta ?? "").trim();
  const mentor = (args.mentor ?? "").trim();
  if (!pergunta || !mentor) return;
  try {
    const { data: sess } = await supabase.auth.getSession();
    const uid = sess.session?.user.id;
    if (!uid) return;
    const { error } = await supabase
      .from("contexto_usuario")
      .upsert(
        {
          user_id: uid,
          ultima_pergunta: pergunta,
          mentor_ativo: mentor,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,mentor_ativo" },
      );
    if (error) console.warn("[mirrorly] saveActiveQuestion failed", error);
  } catch (err) {
    console.warn("[mirrorly] saveActiveQuestion error", err);
  }
}

export async function clearActiveQuestion(mentor: string): Promise<void> {
  if (typeof window === "undefined") return;
  const label = (mentor ?? "").trim();
  if (!label) return;
  try {
    const { data: sess } = await supabase.auth.getSession();
    const uid = sess.session?.user.id;
    if (!uid) return;
    await supabase
      .from("contexto_usuario")
      .update({ ultima_pergunta: null, updated_at: new Date().toISOString() })
      .eq("user_id", uid)
      .eq("mentor_ativo", label);
  } catch (err) {
    console.warn("[mirrorly] clearActiveQuestion error", err);
  }
}