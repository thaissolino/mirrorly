-- Ajuste 2 — Recálculo retroativo (apenas usuários com conta de auth válida)
DO $$
DECLARE
  u RECORD;
BEGIN
  FOR u IN
    SELECT pu.id
    FROM public.users pu
    INNER JOIN auth.users au ON au.id = pu.id
  LOOP
    PERFORM public.recalc_user_progresso(u.id);
    PERFORM public.recalc_user_mentor_rankings(u.id);
  END LOOP;
END $$;