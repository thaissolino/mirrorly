-- 1. Atualiza a função para SEMPRE materializar a linha do mentor oficial,
-- mesmo quando o usuário ainda não tem respostas (zero verdades).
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
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  SELECT NULLIF(TRIM(mentor), '') INTO v_mentor_oficial
  FROM public.users
  WHERE id = p_user_id;

  -- Limpa rankings de mentores que não são o oficial atual.
  DELETE FROM public.user_mentor_rankings
  WHERE user_id = p_user_id
    AND (v_mentor_oficial IS NULL OR mentor_label <> v_mentor_oficial);

  IF v_mentor_oficial IS NULL THEN
    RETURN;
  END IF;

  -- Agrega respostas (pode ser zero). COALESCE garante linha mesmo sem respostas.
  SELECT COALESCE(COUNT(*), 0)::int, MAX(created_at)
    INTO v_total, v_last
  FROM public.respostas
  WHERE user_id = p_user_id;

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

-- 2. Atualiza trigger users → recalcula sempre que mentor ou onboarding_completo mudarem.
CREATE OR REPLACE FUNCTION public.trg_users_sync_rankings()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF TG_OP = 'INSERT'
     OR NEW.mentor IS DISTINCT FROM OLD.mentor
     OR NEW.onboarding_completo IS DISTINCT FROM OLD.onboarding_completo
  THEN
    PERFORM public.recalc_user_mentor_rankings(NEW.id);
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS users_sync_rankings ON public.users;
CREATE TRIGGER users_sync_rankings
AFTER INSERT OR UPDATE OF mentor, onboarding_completo ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.trg_users_sync_rankings();

-- 3. Backfill: todos os usuários elegíveis (onboarding completo + mentor definido).
DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT id FROM public.users
    WHERE onboarding_completo = true
      AND NULLIF(TRIM(mentor), '') IS NOT NULL
  LOOP
    PERFORM public.recalc_user_mentor_rankings(r.id);
  END LOOP;
END $$;