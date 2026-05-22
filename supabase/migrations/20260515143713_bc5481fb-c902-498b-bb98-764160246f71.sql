-- 1) handle_new_user: start new users at level 12
CREATE OR REPLACE FUNCTION public.handle_new_user()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  INSERT INTO public.users (id, email, nome, foto_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      split_part(COALESCE(NEW.email, ''), '@', 1)
    ),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.progresso (user_id, total_respostas, nivel_consciencia)
  VALUES (NEW.id, 0, 12)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$function$;

-- 2) recalc_user_progresso: floor 12 when onboarding completo
CREATE OR REPLACE FUNCTION public.recalc_user_progresso(p_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_onboarding boolean;
  total integer;
  lvl integer;
BEGIN
  IF p_user_id IS NULL THEN RETURN; END IF;

  SELECT COALESCE(onboarding_completo, false) INTO v_onboarding
  FROM public.users WHERE id = p_user_id;

  SELECT COUNT(*)::int INTO total
  FROM public.respostas WHERE user_id = p_user_id;

  IF v_onboarding THEN
    total := GREATEST(total, 12);
  END IF;

  lvl := public.compute_consciousness_level(total);

  INSERT INTO public.progresso (user_id, total_respostas, nivel_consciencia, updated_at)
  VALUES (p_user_id, total, lvl, now())
  ON CONFLICT (user_id) DO UPDATE
    SET total_respostas = EXCLUDED.total_respostas,
        nivel_consciencia = EXCLUDED.nivel_consciencia,
        updated_at = now();
END;
$function$;

-- 3) recalc_user_mentor_rankings: floor 12 when onboarding completo
CREATE OR REPLACE FUNCTION public.recalc_user_mentor_rankings(p_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_mentor_oficial text;
  v_onboarding boolean;
  v_total int;
  v_nivel int;
  v_last timestamptz;
  v_estagio text;
BEGIN
  IF p_user_id IS NULL THEN RETURN; END IF;

  SELECT NULLIF(TRIM(mentor), ''), COALESCE(onboarding_completo, false)
    INTO v_mentor_oficial, v_onboarding
  FROM public.users WHERE id = p_user_id;

  DELETE FROM public.user_mentor_rankings
  WHERE user_id = p_user_id
    AND (v_mentor_oficial IS NULL OR mentor_label <> v_mentor_oficial);

  IF v_mentor_oficial IS NULL THEN RETURN; END IF;

  SELECT COALESCE(COUNT(*), 0)::int, MAX(created_at)
    INTO v_total, v_last
  FROM public.respostas WHERE user_id = p_user_id;

  IF v_onboarding THEN
    v_total := GREATEST(v_total, 12);
  END IF;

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

-- 4) Backfill existing rows
DO $$
DECLARE u record;
BEGIN
  FOR u IN SELECT id FROM public.users LOOP
    PERFORM public.recalc_user_progresso(u.id);
    PERFORM public.recalc_user_mentor_rankings(u.id);
  END LOOP;
END $$;