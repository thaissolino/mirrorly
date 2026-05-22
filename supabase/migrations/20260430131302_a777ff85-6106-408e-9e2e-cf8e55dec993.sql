-- 1) Atualiza recalc_user_mentor_rankings para aplicar o piso oficial
-- de 9 verdades / nível 9 quando o usuário concluiu o onboarding.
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
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  SELECT NULLIF(TRIM(mentor), ''), COALESCE(onboarding_completo, false)
    INTO v_mentor_oficial, v_onboarding
  FROM public.users
  WHERE id = p_user_id;

  -- Limpa rankings de mentores que não são o oficial atual.
  DELETE FROM public.user_mentor_rankings
  WHERE user_id = p_user_id
    AND (v_mentor_oficial IS NULL OR mentor_label <> v_mentor_oficial);

  IF v_mentor_oficial IS NULL THEN
    RETURN;
  END IF;

  -- Agrega respostas reais.
  SELECT COALESCE(COUNT(*), 0)::int, MAX(created_at)
    INTO v_total, v_last
  FROM public.respostas
  WHERE user_id = p_user_id;

  -- REGRA OFICIAL: onboarding concluído = mínimo 9 verdades encaradas
  -- (as 3 fases iniciais equivalem a 9 perguntas respondidas).
  IF v_onboarding THEN
    v_total := GREATEST(v_total, 9);
  END IF;

  v_nivel := public.compute_consciousness_level(v_total);
  v_estagio := CASE
    WHEN v_nivel >= 96 THEN 'Maestria'
    WHEN v_nivel >= 81 THEN 'Elite'
    WHEN v_nivel >= 61 THEN 'Expansão'
    WHEN v_nivel >= 41 THEN 'Reconstrução'
    WHEN v_nivel >= 21 THEN 'Ruptura'
    ELSE 'Despertar'
  END;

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

-- 2) Atualiza recalc_user_progresso com o mesmo piso oficial.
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
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  SELECT COALESCE(onboarding_completo, false) INTO v_onboarding
  FROM public.users
  WHERE id = p_user_id;

  SELECT COUNT(*)::int INTO total
  FROM public.respostas
  WHERE user_id = p_user_id;

  -- Mesmo piso oficial: 9 respostas iniciais ao concluir onboarding.
  IF v_onboarding THEN
    total := GREATEST(total, 9);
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

-- 3) BACKFILL RETROATIVO: reprocessa todos os usuários com onboarding concluído.
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT id FROM public.users
    WHERE COALESCE(onboarding_completo, false) = true
      AND NULLIF(TRIM(mentor), '') IS NOT NULL
  LOOP
    PERFORM public.recalc_user_mentor_rankings(r.id);
    PERFORM public.recalc_user_progresso(r.id);
  END LOOP;
END $$;