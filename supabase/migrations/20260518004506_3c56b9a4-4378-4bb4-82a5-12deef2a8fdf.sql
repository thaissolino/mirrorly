-- 1) Safety net inside recompute_mirrorly_insight_for_user: ensure perfil_secundario
-- is never NULL when perfil is set. Wrap the existing function with a post-update
-- guard.
CREATE OR REPLACE FUNCTION public.ensure_perfil_secundario(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_perfil text;
  v_sec text;
BEGIN
  SELECT perfil, perfil_secundario INTO v_perfil, v_sec
  FROM public.users WHERE id = p_user_id;
  IF v_perfil IS NULL OR v_sec IS NOT NULL THEN RETURN; END IF;

  v_sec := CASE v_perfil
    WHEN 'Arquiteto do Controle' THEN 'Motor Acelerado'
    WHEN 'Pensador em Loop'      THEN 'Preparador Eterno'
    WHEN 'Voz que Cala'          THEN 'Espelho Externo'
    WHEN 'Motor Acelerado'       THEN 'Arquiteto do Controle'
    WHEN 'Preparador Eterno'     THEN 'Pensador em Loop'
    WHEN 'Espelho Externo'       THEN 'Voz que Cala'
    WHEN 'Vulcão Interno'        THEN 'Motor Acelerado'
    WHEN 'Potencial Represado'   THEN 'Preparador Eterno'
    ELSE NULL
  END;

  IF v_sec IS NOT NULL AND v_sec <> v_perfil THEN
    UPDATE public.users
      SET perfil_secundario = v_sec, updated_at = now()
      WHERE id = p_user_id;
  END IF;
END;
$$;

-- 2) Trigger that auto-applies the safety net whenever a user row is updated
-- with a non-null perfil but null perfil_secundario.
CREATE OR REPLACE FUNCTION public.trg_users_ensure_perfil_secundario()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.perfil IS NOT NULL AND NEW.perfil_secundario IS NULL THEN
    NEW.perfil_secundario := CASE NEW.perfil
      WHEN 'Arquiteto do Controle' THEN 'Motor Acelerado'
      WHEN 'Pensador em Loop'      THEN 'Preparador Eterno'
      WHEN 'Voz que Cala'          THEN 'Espelho Externo'
      WHEN 'Motor Acelerado'       THEN 'Arquiteto do Controle'
      WHEN 'Preparador Eterno'     THEN 'Pensador em Loop'
      WHEN 'Espelho Externo'       THEN 'Voz que Cala'
      WHEN 'Vulcão Interno'        THEN 'Motor Acelerado'
      WHEN 'Potencial Represado'   THEN 'Preparador Eterno'
      ELSE NULL
    END;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_users_ensure_perfil_secundario ON public.users;
CREATE TRIGGER trg_users_ensure_perfil_secundario
  BEFORE INSERT OR UPDATE OF perfil, perfil_secundario ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_users_ensure_perfil_secundario();

-- 3) Backfill: fill perfil_secundario for users who finished onboarding but
-- are missing it. The trigger above will assign the complementary profile.
UPDATE public.users
   SET updated_at = now()
 WHERE onboarding_completo = true
   AND perfil IS NOT NULL
   AND perfil_secundario IS NULL;