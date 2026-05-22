
-- users_public expõe intencionalmente apenas id/nome/foto_url para o ranking público.
-- Voltar para security definer para que o JOIN funcione para qualquer espectador.
ALTER VIEW public.users_public SET (security_invoker = off);

-- Recriar public_rankings juntando com users_public (em vez de users que é RLS-restrito).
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
LEFT JOIN public.users_public u ON u.id = r.user_id
LEFT JOIN public.user_ranking_prefs p ON p.user_id = r.user_id;
