DO $$
DECLARE r record;
BEGIN
  FOR r IN SELECT id FROM public.users WHERE onboarding_completo = true LOOP
    PERFORM public.recalc_user_progresso(r.id);
    PERFORM public.recalc_user_mentor_rankings(r.id);
  END LOOP;
END $$;