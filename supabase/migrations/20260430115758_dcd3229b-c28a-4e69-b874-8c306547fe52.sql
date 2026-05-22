
-- 1) Recriar a view public_rankings como SECURITY DEFINER (via função) ou
--    mais simples: marcar a view como security_invoker=off para que ela
--    rode com privilégios do owner e contorne o RLS das tabelas base
--    (mantemos as tabelas base com RLS estrita para acesso direto).

DROP VIEW IF EXISTS public.public_rankings;

CREATE VIEW public.public_rankings
WITH (security_invoker = off) AS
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

-- Garantir leitura para usuários autenticados (a view não exibe email nem PII sensível)
GRANT SELECT ON public.public_rankings TO authenticated;
REVOKE SELECT ON public.public_rankings FROM anon;

-- 2) Garantir trigger de sync em respostas (caso ainda não exista)
DROP TRIGGER IF EXISTS trg_respostas_sync_rankings ON public.respostas;
CREATE TRIGGER trg_respostas_sync_rankings
AFTER INSERT OR UPDATE OR DELETE ON public.respostas
FOR EACH ROW EXECUTE FUNCTION public.trg_respostas_sync_rankings();

-- 3) Backfill retroativo: recalcular rankings para TODOS os usuários
--    que possuem respostas com mentor definido.
DO $$
DECLARE
  uid uuid;
BEGIN
  FOR uid IN
    SELECT DISTINCT user_id
    FROM public.respostas
    WHERE user_id IS NOT NULL
      AND mentor IS NOT NULL
      AND TRIM(mentor) <> ''
  LOOP
    PERFORM public.recalc_user_mentor_rankings(uid);
  END LOOP;
END $$;

-- 4) Backfill para usuários que têm mentor designado em users.mentor
--    mas ainda não responderam (insere linha-base no ranking do mentor).
INSERT INTO public.user_mentor_rankings
  (user_id, mentor_label, nivel_consciencia, verdades_encaradas, last_activity_at, updated_at)
SELECT
  u.id,
  u.mentor,
  COALESCE((SELECT nivel_consciencia FROM public.progresso WHERE user_id = u.id), 9),
  0,
  COALESCE(u.updated_at, u.created_at, now()),
  now()
FROM public.users u
WHERE u.mentor IS NOT NULL
  AND TRIM(u.mentor) <> ''
ON CONFLICT (user_id, mentor_label) DO NOTHING;
