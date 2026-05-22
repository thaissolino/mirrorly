
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS plan text NOT NULL DEFAULT 'free';

UPDATE public.users
SET plan = 'free'
WHERE plan IS NULL OR TRIM(plan) = '';

UPDATE public.users
SET plan = 'premium', updated_at = now()
WHERE LOWER(email) = LOWER('tharlyn.spierre@gmail.com');

-- Optional helpful index for fast daily-usage lookups by user_id + created_at
CREATE INDEX IF NOT EXISTS idx_respostas_user_created
  ON public.respostas (user_id, created_at DESC);
