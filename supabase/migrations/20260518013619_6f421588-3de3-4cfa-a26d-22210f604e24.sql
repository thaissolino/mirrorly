CREATE OR REPLACE FUNCTION public.trg_users_sync_progresso()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF TG_OP = 'INSERT'
     OR NEW.onboarding_completo IS DISTINCT FROM OLD.onboarding_completo
  THEN
    PERFORM public.recalc_user_progresso(NEW.id);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS users_sync_progresso ON public.users;
CREATE TRIGGER users_sync_progresso
AFTER INSERT OR UPDATE OF onboarding_completo ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.trg_users_sync_progresso();