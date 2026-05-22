-- =====================================================================
-- 1) NOVA CURVA OFICIAL DE NÍVEL DE CONSCIÊNCIA
-- =====================================================================
CREATE OR REPLACE FUNCTION public.compute_consciousness_level(total_answers integer)
 RETURNS integer
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
DECLARE
  remaining integer := GREATEST(0, COALESCE(total_answers, 0));
  level integer := 0;
  prev_up_to integer := 0;
  tiers constant integer[][] := ARRAY[
    ARRAY[20, 1],
    ARRAY[40, 2],
    ARRAY[60, 3],
    ARRAY[80, 5],
    ARRAY[90, 7],
    ARRAY[95, 10],
    ARRAY[98, 15],
    ARRAY[100, 12]
  ];
  i integer;
  up_to integer;
  per_level integer;
  levels_in_tier integer;
  cost integer;
BEGIN
  FOR i IN 1..array_length(tiers, 1) LOOP
    up_to := tiers[i][1];
    per_level := tiers[i][2];
    levels_in_tier := up_to - prev_up_to;
    cost := levels_in_tier * per_level;
    IF remaining >= cost THEN
      level := up_to;
      remaining := remaining - cost;
      prev_up_to := up_to;
    ELSE
      level := level + (remaining / per_level);
      RETURN LEAST(100, level);
    END IF;
  END LOOP;
  RETURN 100;
END;
$function$;

-- =====================================================================
-- 2) NOVA FUNÇÃO DE LABEL DE ESTÁGIO (8 OFICIAIS)
-- =====================================================================
CREATE OR REPLACE FUNCTION public.consciousness_stage_label(nivel integer)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
  SELECT CASE
    WHEN COALESCE(nivel,0) >= 99 THEN 'Maestria'
    WHEN nivel >= 96 THEN 'Elite'
    WHEN nivel >= 91 THEN 'Identidade'
    WHEN nivel >= 81 THEN 'Ascensão'
    WHEN nivel >= 61 THEN 'Expansão'
    WHEN nivel >= 41 THEN 'Reconstrução'
    WHEN nivel >= 21 THEN 'Ruptura'
    ELSE 'Despertar'
  END;
$function$;

-- =====================================================================
-- 3) ATUALIZA recalc_user_mentor_rankings PARA USAR OS NOVOS ESTÁGIOS
-- =====================================================================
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

  DELETE FROM public.user_mentor_rankings
  WHERE user_id = p_user_id
    AND (v_mentor_oficial IS NULL OR mentor_label <> v_mentor_oficial);

  IF v_mentor_oficial IS NULL THEN
    RETURN;
  END IF;

  SELECT COALESCE(COUNT(*), 0)::int, MAX(created_at)
    INTO v_total, v_last
  FROM public.respostas
  WHERE user_id = p_user_id;

  IF v_onboarding THEN
    v_total := GREATEST(v_total, 9);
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

-- =====================================================================
-- 4) RECÁLCULO RETROATIVO — TODOS OS USUÁRIOS EXISTENTES
-- =====================================================================
-- 4a) progresso: recalcula nivel_consciencia a partir do total real
UPDATE public.progresso p
SET nivel_consciencia = public.compute_consciousness_level(
      GREATEST(
        COALESCE((SELECT COUNT(*)::int FROM public.respostas r WHERE r.user_id = p.user_id), 0),
        CASE WHEN COALESCE((SELECT u.onboarding_completo FROM public.users u WHERE u.id = p.user_id), false)
             THEN 9 ELSE 0 END
      )
    ),
    total_respostas = GREATEST(
      COALESCE((SELECT COUNT(*)::int FROM public.respostas r WHERE r.user_id = p.user_id), 0),
      CASE WHEN COALESCE((SELECT u.onboarding_completo FROM public.users u WHERE u.id = p.user_id), false)
           THEN 9 ELSE 0 END
    ),
    updated_at = now();

-- 4b) user_mentor_rankings: recalcula nível + estágio para cada linha
UPDATE public.user_mentor_rankings r
SET nivel_consciencia = public.compute_consciousness_level(r.verdades_encaradas),
    estagio = public.consciousness_stage_label(public.compute_consciousness_level(r.verdades_encaradas)),
    updated_at = now();
