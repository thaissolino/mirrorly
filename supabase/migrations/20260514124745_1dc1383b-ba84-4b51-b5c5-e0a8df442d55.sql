
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS perfil_secundario text,
  ADD COLUMN IF NOT EXISTS afinidades text[] DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS mentores_recomendados text[] DEFAULT '{}'::text[],
  ADD COLUMN IF NOT EXISTS insight_scores jsonb,
  ADD COLUMN IF NOT EXISTS insight_at timestamptz;
