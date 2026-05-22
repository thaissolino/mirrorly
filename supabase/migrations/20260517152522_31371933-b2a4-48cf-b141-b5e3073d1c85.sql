
REVOKE EXECUTE ON FUNCTION public.increment_daily_usage(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_daily_usage(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_daily_usage(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_daily_usage(uuid) TO service_role;
