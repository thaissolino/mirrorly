-- 1. New columns on users
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS emerging_profile text,
  ADD COLUMN IF NOT EXISTS behavioral_trends jsonb,
  ADD COLUMN IF NOT EXISTS recalibrated_at timestamptz;

-- 2. Evolution history table
CREATE TABLE IF NOT EXISTS public.user_profile_evolution (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  dominant_profile text,
  secondary_profile text,
  emerging_profile text,
  profile_scores jsonb,
  behavioral_trends jsonb,
  trigger_reason text NOT NULL DEFAULT 'manual',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_upe_user_created
  ON public.user_profile_evolution (user_id, created_at DESC);

ALTER TABLE public.user_profile_evolution ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own profile evolution" ON public.user_profile_evolution;
CREATE POLICY "Users can view own profile evolution"
  ON public.user_profile_evolution
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- No INSERT/UPDATE/DELETE policies → only SECURITY DEFINER funcs can write.

-- 3. Recalibration function
CREATE OR REPLACE FUNCTION public.recalibrate_user_profile(
  p_user_id uuid,
  p_trigger_reason text DEFAULT 'manual'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_dominant text;
  v_secondary text;
  v_emerging text;
  v_scores jsonb;
  v_trends jsonb;
  v_prev_scores jsonb;
  v_text_blob text;
BEGIN
  IF p_user_id IS NULL THEN RETURN; END IF;

  -- Aggregate the latest 100 answers as a single text blob for trend detection
  SELECT string_agg(lower(coalesce(resposta,'')), ' ' ORDER BY created_at DESC)
    INTO v_text_blob
  FROM (
    SELECT resposta, created_at
    FROM public.respostas
    WHERE user_id = p_user_id
    ORDER BY created_at DESC
    LIMIT 100
  ) r;

  v_text_blob := COALESCE(v_text_blob, '');

  -- Recompute scores from the existing scoring logic (reuses
  -- recompute_mirrorly_insight_for_user via users.insight_scores). We do NOT
  -- recompute from the score_map here to avoid duplicating the rule table —
  -- instead we trust users.insight_scores as the canonical scoreboard and
  -- read it back. If absent, we exit gracefully.
  SELECT insight_scores INTO v_scores
  FROM public.users WHERE id = p_user_id;

  IF v_scores IS NULL THEN
    RETURN;
  END IF;

  -- Pick dominant / secondary among the 8 official profiles
  WITH only_profiles AS (
    SELECT key AS profile_key, (value)::numeric AS score
    FROM jsonb_each_text(v_scores)
    WHERE key = ANY (ARRAY[
      'Preparador Eterno','Pensador em Loop','Espelho Externo','Motor Acelerado',
      'Arquiteto do Controle','Voz que Cala','Vulcão Interno','Potencial Represado'
    ])
  ),
  ranked AS (
    SELECT profile_key, score, row_number() OVER (ORDER BY score DESC, profile_key ASC) AS rn
    FROM only_profiles
    WHERE score > 0
  )
  SELECT
    (SELECT profile_key FROM ranked WHERE rn = 1),
    (SELECT profile_key FROM ranked WHERE rn = 2)
  INTO v_dominant, v_secondary;

  -- Emerging: biggest positive delta vs. previous snapshot
  SELECT profile_scores INTO v_prev_scores
  FROM public.user_profile_evolution
  WHERE user_id = p_user_id
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_prev_scores IS NOT NULL THEN
    WITH curr AS (
      SELECT key AS profile_key, (value)::numeric AS s
      FROM jsonb_each_text(v_scores)
      WHERE key = ANY (ARRAY[
        'Preparador Eterno','Pensador em Loop','Espelho Externo','Motor Acelerado',
        'Arquiteto do Controle','Voz que Cala','Vulcão Interno','Potencial Represado'
      ])
    ),
    prev AS (
      SELECT key AS profile_key, (value)::numeric AS s
      FROM jsonb_each_text(v_prev_scores)
    ),
    delta AS (
      SELECT c.profile_key, (c.s - COALESCE(p.s, 0)) AS d
      FROM curr c LEFT JOIN prev p ON p.profile_key = c.profile_key
    )
    SELECT profile_key INTO v_emerging
    FROM delta
    WHERE d > 0
      AND profile_key <> COALESCE(v_dominant,'')
      AND profile_key <> COALESCE(v_secondary,'')
    ORDER BY d DESC, profile_key ASC
    LIMIT 1;
  END IF;

  -- Behavioral trends: lightweight keyword-bag scoring (0..1)
  v_trends := jsonb_build_object(
    'clareza', LEAST(1.0, (
      (length(v_text_blob) - length(replace(v_text_blob, 'sei o que', ''))) / 8.0
      + (length(v_text_blob) - length(replace(v_text_blob, 'tenho clareza', ''))) / 13.0
    ) / 5.0),
    'fuga', LEAST(1.0, (
      (length(v_text_blob) - length(replace(v_text_blob, 'depois', ''))) / 6.0
      + (length(v_text_blob) - length(replace(v_text_blob, 'mais tarde', ''))) / 10.0
      + (length(v_text_blob) - length(replace(v_text_blob, 'não consigo', ''))) / 11.0
    ) / 6.0),
    'impulsividade', LEAST(1.0, (
      (length(v_text_blob) - length(replace(v_text_blob, 'agora', ''))) / 5.0
      + (length(v_text_blob) - length(replace(v_text_blob, 'rápido', ''))) / 6.0
    ) / 6.0),
    'controle', LEAST(1.0, (
      (length(v_text_blob) - length(replace(v_text_blob, 'controle', ''))) / 8.0
      + (length(v_text_blob) - length(replace(v_text_blob, 'plano', ''))) / 5.0
      + (length(v_text_blob) - length(replace(v_text_blob, 'organizar', ''))) / 9.0
    ) / 6.0),
    'validacao_externa', LEAST(1.0, (
      (length(v_text_blob) - length(replace(v_text_blob, 'o que vão pensar', ''))) / 17.0
      + (length(v_text_blob) - length(replace(v_text_blob, 'julg', ''))) / 4.0
      + (length(v_text_blob) - length(replace(v_text_blob, 'aprov', ''))) / 5.0
    ) / 5.0),
    'vulnerabilidade', LEAST(1.0, (
      (length(v_text_blob) - length(replace(v_text_blob, 'tenho medo', ''))) / 10.0
      + (length(v_text_blob) - length(replace(v_text_blob, 'inseguro', ''))) / 8.0
      + (length(v_text_blob) - length(replace(v_text_blob, 'doi', ''))) / 3.0
    ) / 5.0),
    'acao_vs_paralisia', LEAST(1.0, (
      (length(v_text_blob) - length(replace(v_text_blob, 'fiz', ''))) / 3.0
      + (length(v_text_blob) - length(replace(v_text_blob, 'comecei', ''))) / 7.0
    ) / 6.0),
    'consistencia', LEAST(1.0, (
      (length(v_text_blob) - length(replace(v_text_blob, 'todo dia', ''))) / 8.0
      + (length(v_text_blob) - length(replace(v_text_blob, 'continuo', ''))) / 8.0
    ) / 5.0)
  );

  -- Persist on users
  UPDATE public.users
  SET perfil = COALESCE(v_dominant, perfil),
      perfil_secundario = v_secondary,
      emerging_profile = v_emerging,
      behavioral_trends = v_trends,
      recalibrated_at = now(),
      updated_at = now()
  WHERE id = p_user_id;

  -- Snapshot in evolution history
  INSERT INTO public.user_profile_evolution
    (user_id, dominant_profile, secondary_profile, emerging_profile,
     profile_scores, behavioral_trends, trigger_reason)
  VALUES
    (p_user_id, v_dominant, v_secondary, v_emerging,
     v_scores, v_trends, COALESCE(p_trigger_reason, 'manual'));
END;
$function$;

-- 4. Auto-recalibration trigger on respostas
CREATE OR REPLACE FUNCTION public.trg_respostas_auto_recalibrate()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_count int;
  v_last timestamptz;
  v_reason text := NULL;
BEGIN
  IF NEW.user_id IS NULL THEN RETURN NEW; END IF;

  SELECT COUNT(*) INTO v_count
  FROM public.respostas WHERE user_id = NEW.user_id;

  SELECT recalibrated_at INTO v_last
  FROM public.users WHERE id = NEW.user_id;

  IF v_count > 0 AND v_count % 100 = 0 THEN
    v_reason := '100_answers';
  ELSIF v_last IS NULL OR (now() - v_last) > interval '30 days' THEN
    -- Don't trigger immediately for brand-new users still in onboarding
    IF v_count >= 12 THEN
      v_reason := CASE WHEN v_last IS NULL THEN 'onboarding' ELSE '30d_window' END;
    END IF;
  END IF;

  IF v_reason IS NOT NULL THEN
    PERFORM public.recalibrate_user_profile(NEW.user_id, v_reason);
  END IF;

  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS respostas_auto_recalibrate ON public.respostas;
CREATE TRIGGER respostas_auto_recalibrate
  AFTER INSERT ON public.respostas
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_respostas_auto_recalibrate();

-- 5. Backfill: seed an initial evolution snapshot for users with onboarding done
DO $$
DECLARE r record;
BEGIN
  FOR r IN
    SELECT id FROM public.users
    WHERE onboarding_completo = true
      AND insight_scores IS NOT NULL
      AND NOT EXISTS (
        SELECT 1 FROM public.user_profile_evolution e WHERE e.user_id = users.id
      )
  LOOP
    PERFORM public.recalibrate_user_profile(r.id, 'onboarding');
  END LOOP;
END$$;