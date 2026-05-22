REVOKE ALL ON FUNCTION public.recalibrate_user_profile(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.trg_respostas_auto_recalibrate() FROM PUBLIC, anon, authenticated;