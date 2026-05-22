-- Backfill onboarded users: recalc progresso + rankings so they land at >=12 truths immediately.
DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT id FROM public.users WHERE onboarding_completo = true LOOP
    PERFORM public.recalc_user_progresso(r.id);
    PERFORM public.recalc_user_mentor_rankings(r.id);
  END LOOP;
END $$;

-- Ensure RPC helpers are callable by authenticated users so the client can
-- trigger a recompute after replaying onboarding answers.
GRANT EXECUTE ON FUNCTION public.recalc_user_progresso(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.recalc_user_mentor_rankings(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.recompute_mirrorly_insight_for_user(uuid) TO authenticated;