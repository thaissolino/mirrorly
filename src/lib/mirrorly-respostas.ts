import { supabase } from "@/integrations/supabase/client";

export type RespostaInput = {
  pergunta: string;
  resposta: string;
  fase: number | null;
  mentor?: string | null;
};

/**
 * Insere uma ou várias respostas do usuário na tabela `respostas`.
 * Cada item gera uma nova linha. Não sobrescreve respostas anteriores.
 * Requer usuário autenticado (RLS exige auth.uid() = user_id).
 */
export async function saveRespostas(items: RespostaInput[]): Promise<void> {
  if (typeof window === "undefined") return;
  if (!items || items.length === 0) return;
  try {
    const { data } = await supabase.auth.getSession();
    const session = data.session;
    if (!session) return; // sem usuário, RLS bloquearia — apenas ignora

    const rows = items
      .filter((it) => (it.resposta ?? "").trim().length > 0)
      .map((it) => ({
        user_id: session.user.id,
        pergunta: it.pergunta,
        resposta: it.resposta,
        fase: it.fase,
        mentor: it.mentor ?? null,
      }));

    if (rows.length === 0) return;

    const { error } = await supabase.from("respostas").insert(rows);
    if (error) {
      console.warn("[mirrorly] saveRespostas insert failed", error);
    }
  } catch (err) {
    console.warn("[mirrorly] saveRespostas failed", err);
  }
}
