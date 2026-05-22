CREATE OR REPLACE FUNCTION public.compute_effective_truth_count(p_user_id uuid)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_onboarding boolean := false;
  v_total integer := 0;
  v_onboarding_rows integer := 0;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN 0;
  END IF;

  SELECT COALESCE(onboarding_completo, false)
    INTO v_onboarding
  FROM public.users
  WHERE id = p_user_id;

  SELECT
    COUNT(*)::int,
    COUNT(*) FILTER (WHERE fase IN (1, 2, 3))::int
  INTO v_total, v_onboarding_rows
  FROM public.respostas
  WHERE user_id = p_user_id;

  IF v_onboarding THEN
    v_total := v_total + GREATEST(0, 12 - LEAST(v_onboarding_rows, 12));
  END IF;

  RETURN v_total;
END;
$function$;

CREATE OR REPLACE FUNCTION public.recalc_user_progresso(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  total integer;
  lvl integer;
BEGIN
  IF p_user_id IS NULL THEN RETURN; END IF;

  total := public.compute_effective_truth_count(p_user_id);
  lvl := public.compute_consciousness_level(total);

  INSERT INTO public.progresso (user_id, total_respostas, nivel_consciencia, updated_at)
  VALUES (p_user_id, total, lvl, now())
  ON CONFLICT (user_id) DO UPDATE
    SET total_respostas = EXCLUDED.total_respostas,
        nivel_consciencia = EXCLUDED.nivel_consciencia,
        updated_at = now();
END;
$function$;

CREATE OR REPLACE FUNCTION public.recalc_user_mentor_rankings(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_mentor_oficial text;
  v_total int;
  v_nivel int;
  v_last timestamptz;
  v_estagio text;
BEGIN
  IF p_user_id IS NULL THEN RETURN; END IF;

  SELECT NULLIF(TRIM(mentor), '')
    INTO v_mentor_oficial
  FROM public.users
  WHERE id = p_user_id;

  DELETE FROM public.user_mentor_rankings
  WHERE user_id = p_user_id
    AND (v_mentor_oficial IS NULL OR mentor_label <> v_mentor_oficial);

  IF v_mentor_oficial IS NULL THEN RETURN; END IF;

  v_total := public.compute_effective_truth_count(p_user_id);

  SELECT MAX(created_at)
    INTO v_last
  FROM public.respostas
  WHERE user_id = p_user_id;

  v_nivel := public.compute_consciousness_level(v_total);
  v_estagio := public.consciousness_stage_label(v_nivel);

  INSERT INTO public.user_mentor_rankings
    (user_id, mentor_label, nivel_consciencia, verdades_encaradas, estagio, last_activity_at, updated_at)
  VALUES
    (p_user_id, v_mentor_oficial, v_nivel, v_total, v_estagio, v_last, now())
  ON CONFLICT (user_id, mentor_label) DO UPDATE
    SET nivel_consciencia = EXCLUDED.nivel_consciencia,
        verdades_encaradas = EXCLUDED.verdades_encaradas,
        estagio = EXCLUDED.estagio,
        last_activity_at = EXCLUDED.last_activity_at,
        updated_at = now();
END;
$function$;

DO $$
DECLARE
  r record;
BEGIN
  FOR r IN SELECT id FROM public.users WHERE onboarding_completo = true LOOP
    PERFORM public.recalc_user_progresso(r.id);
    PERFORM public.recalc_user_mentor_rankings(r.id);
  END LOOP;
END $$;