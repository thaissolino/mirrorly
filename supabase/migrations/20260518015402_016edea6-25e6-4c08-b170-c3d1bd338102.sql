
-- Reattach trigger bindings that were missing. Functions already exist;
-- only the trigger objects are recreated here. Safe and idempotent.

DROP TRIGGER IF EXISTS trg_respostas_sync_progresso ON public.respostas;
CREATE TRIGGER trg_respostas_sync_progresso
AFTER INSERT OR DELETE ON public.respostas
FOR EACH ROW EXECUTE FUNCTION public.trg_respostas_sync_progresso();

DROP TRIGGER IF EXISTS trg_respostas_sync_rankings ON public.respostas;
CREATE TRIGGER trg_respostas_sync_rankings
AFTER INSERT OR DELETE ON public.respostas
FOR EACH ROW EXECUTE FUNCTION public.trg_respostas_sync_rankings();

DROP TRIGGER IF EXISTS trg_respostas_auto_recalibrate ON public.respostas;
CREATE TRIGGER trg_respostas_auto_recalibrate
AFTER INSERT ON public.respostas
FOR EACH ROW EXECUTE FUNCTION public.trg_respostas_auto_recalibrate();

DROP TRIGGER IF EXISTS trg_users_sync_progresso ON public.users;
CREATE TRIGGER trg_users_sync_progresso
AFTER INSERT OR UPDATE OF onboarding_completo ON public.users
FOR EACH ROW EXECUTE FUNCTION public.trg_users_sync_progresso();

DROP TRIGGER IF EXISTS trg_users_sync_rankings ON public.users;
CREATE TRIGGER trg_users_sync_rankings
AFTER INSERT OR UPDATE OF mentor, onboarding_completo ON public.users
FOR EACH ROW EXECUTE FUNCTION public.trg_users_sync_rankings();

DROP TRIGGER IF EXISTS trg_users_ensure_perfil_secundario ON public.users;
CREATE TRIGGER trg_users_ensure_perfil_secundario
BEFORE INSERT OR UPDATE OF perfil ON public.users
FOR EACH ROW EXECUTE FUNCTION public.trg_users_ensure_perfil_secundario();

-- Backfill: recompute progresso/rankings for every onboarded user so the
-- recently-created accounts pick up the verdades they already submitted.
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT id FROM public.users WHERE onboarding_completo = true LOOP
    PERFORM public.recalc_user_progresso(r.id);
    PERFORM public.recalc_user_mentor_rankings(r.id);
  END LOOP;
END $$;
