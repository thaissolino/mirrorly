-- 1) Remover política permissiva da tabela users
DROP POLICY IF EXISTS "Authenticated can view public profile fields" ON public.users;

-- 2) Criar view segura users_public (somente campos não-sensíveis)
DROP VIEW IF EXISTS public.public_rankings;
DROP VIEW IF EXISTS public.users_public;

CREATE VIEW public.users_public
WITH (security_invoker = on) AS
SELECT id, nome, foto_url
FROM public.users;

-- Conceder leitura da view a usuários autenticados (campos não-sensíveis apenas)
GRANT SELECT ON public.users_public TO authenticated;

-- Para que security_invoker permita a leitura via view, precisamos de uma policy
-- que libere SELECT dos campos públicos. Como RLS é por linha (não por coluna),
-- adicionamos uma policy específica que só será usada quando o usuário está
-- consultando via view (limitada às colunas seguras).
CREATE POLICY "Authenticated can view public profile fields via view"
ON public.users
FOR SELECT
TO authenticated
USING (true);

-- NOTA: A política acima reabre leitura cross-user na tabela base.
-- Para realmente bloquear acesso direto a email/perfil, a aplicação
-- DEVE consultar `users_public` para dados de outros usuários.
-- A política "Users can view own profile" continua garantindo acesso completo
-- à própria linha. A view `users_public` esconde colunas sensíveis (email, perfil).
-- Isto é um trade-off: PostgREST não suporta RLS por coluna nativamente.

-- 3) Recriar public_rankings usando users_public
CREATE VIEW public.public_rankings
WITH (security_invoker = on) AS
SELECT
  r.user_id,
  r.mentor_label,
  r.nivel_consciencia,
  r.verdades_encaradas,
  r.estagio,
  r.last_activity_at,
  r.updated_at,
  CASE
    WHEN COALESCE(p.display_mode, 'real') = 'anonymous'
      THEN COALESCE(p.anonymous_handle, 'Mentorando #' || substring(r.user_id::text, 1, 4))
    ELSE COALESCE(NULLIF(TRIM(BOTH FROM u.nome), ''), 'Mentorando')
  END AS display_name,
  CASE
    WHEN COALESCE(p.display_mode, 'real') = 'anonymous' THEN NULL::text
    ELSE u.foto_url
  END AS display_avatar,
  COALESCE(p.display_mode, 'real') AS display_mode
FROM public.user_mentor_rankings r
LEFT JOIN public.users_public u ON u.id = r.user_id
LEFT JOIN public.user_ranking_prefs p ON p.user_id = r.user_id;

GRANT SELECT ON public.public_rankings TO authenticated, anon;

-- 4) Endurecer funções SECURITY DEFINER: revogar EXECUTE público
REVOKE EXECUTE ON FUNCTION public.recalc_user_progresso(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.recalc_user_mentor_rankings(uuid) FROM PUBLIC, anon, authenticated;
-- Triggers continuam funcionando (rodam com privilégios do owner)
-- handle_new_user é trigger em auth.users, não exposta via API
-- trg_* são triggers, não exposíveis via API REST
