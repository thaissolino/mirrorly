ALTER TABLE public.contexto_usuario
  ALTER COLUMN mentor_ativo SET NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'contexto_usuario_user_id_mentor_ativo_key'
      AND conrelid = 'public.contexto_usuario'::regclass
  ) THEN
    ALTER TABLE public.contexto_usuario
      ADD CONSTRAINT contexto_usuario_user_id_mentor_ativo_key
      UNIQUE (user_id, mentor_ativo);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS idx_contexto_usuario_user_updated_at
  ON public.contexto_usuario (user_id, updated_at DESC);

ALTER TABLE public.insights
  ADD COLUMN IF NOT EXISTS mentor text;

WITH inferred AS (
  SELECT
    i.id,
    (
      SELECT r.mentor
      FROM public.respostas r
      WHERE r.user_id = i.user_id
        AND r.mentor IS NOT NULL
        AND r.created_at <= i.created_at
        AND r.created_at >= i.created_at - interval '10 minutes'
      ORDER BY r.created_at DESC
      LIMIT 1
    ) AS mentor
  FROM public.insights i
  WHERE i.mentor IS NULL
    AND i.user_id IS NOT NULL
)
UPDATE public.insights ins
SET mentor = inferred.mentor
FROM inferred
WHERE ins.id = inferred.id
  AND inferred.mentor IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_insights_user_mentor_created_at
  ON public.insights (user_id, mentor, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_respostas_user_mentor_created_at
  ON public.respostas (user_id, mentor, created_at DESC);