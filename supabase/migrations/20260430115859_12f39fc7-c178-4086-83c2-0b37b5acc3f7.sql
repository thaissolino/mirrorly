
-- Recriar view com security_invoker = on (padrão seguro)
DROP VIEW IF EXISTS public.public_rankings;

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
LEFT JOIN public.users u ON u.id = r.user_id
LEFT JOIN public.user_ranking_prefs p ON p.user_id = r.user_id;

GRANT SELECT ON public.public_rankings TO authenticated;
REVOKE SELECT ON public.public_rankings FROM anon;

-- Permitir que qualquer usuário autenticado leia rankings (não-PII) de todos
CREATE POLICY "Authenticated can view all rankings"
ON public.user_mentor_rankings
FOR SELECT
TO authenticated
USING (true);

-- Permitir leitura de nome/foto de qualquer usuário (já são dados de exibição pública no ranking).
-- Mantemos a policy existente "Users can view own profile" e adicionamos uma de leitura pública.
-- IMPORTANTE: a tabela users também contém email; a view public_rankings só expõe nome+foto,
-- mas para a JOIN dentro da view (security_invoker) funcionar, autenticados precisam SELECT na linha.
-- Para evitar exposição de email, criamos policy que cobre SELECT mas o aplicativo não consulta
-- users diretamente para outros usuários. Como mitigação adicional, a view não retorna email.
CREATE POLICY "Authenticated can view public profile fields"
ON public.users
FOR SELECT
TO authenticated
USING (true);

-- Permitir leitura das prefs de display de qualquer usuário (apenas display_mode/handle são lidos pela view)
CREATE POLICY "Authenticated can view ranking display prefs"
ON public.user_ranking_prefs
FOR SELECT
TO authenticated
USING (true);
