-- Add optional public username override
ALTER TABLE public.user_ranking_prefs
  ADD COLUMN IF NOT EXISTS public_handle text;

-- Recreate users_public WITHOUT security_invoker so cross-user reads work
-- (it only exposes id, nome, foto_url — safe public fields).
DROP VIEW IF EXISTS public.public_rankings;
DROP VIEW IF EXISTS public.users_public;

CREATE VIEW public.users_public
WITH (security_invoker = off)
AS
SELECT id, nome, foto_url
FROM public.users;

GRANT SELECT ON public.users_public TO anon, authenticated;

-- Recreate public_rankings: real name + avatar by default, public_handle
-- override when set, anonymous handle when display_mode='anonymous'.
CREATE VIEW public.public_rankings
WITH (security_invoker = off)
AS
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
      THEN COALESCE(NULLIF(TRIM(p.anonymous_handle), ''), 'Mentorando #' || substring(r.user_id::text, 1, 4))
    ELSE COALESCE(
      NULLIF(TRIM(p.public_handle), ''),
      NULLIF(TRIM(u.nome), ''),
      'Mentorando'
    )
  END AS display_name,
  CASE
    WHEN COALESCE(p.display_mode, 'real') = 'anonymous' THEN NULL
    ELSE u.foto_url
  END AS display_avatar,
  COALESCE(p.display_mode, 'real') AS display_mode
FROM public.user_mentor_rankings r
LEFT JOIN public.users u ON u.id = r.user_id
LEFT JOIN public.user_ranking_prefs p ON p.user_id = r.user_id;

GRANT SELECT ON public.public_rankings TO anon, authenticated;