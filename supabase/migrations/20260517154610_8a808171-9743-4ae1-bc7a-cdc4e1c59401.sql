-- 1) Add counter columns to users
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS daily_messages_used integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS daily_messages_limit integer,
  ADD COLUMN IF NOT EXISTS last_message_date date;

-- Backfill limit based on plan: free=10, premium/admin/founder=NULL (ilimitado)
UPDATE public.users
SET daily_messages_limit = CASE
  WHEN lower(coalesce(plan,'free')) IN ('premium','admin','founder') THEN NULL
  ELSE 10
END
WHERE daily_messages_limit IS NULL OR daily_messages_limit = 0;

-- 2) Rewrite increment_daily_usage to operate on users
CREATE OR REPLACE FUNCTION public.increment_daily_usage(p_user_id uuid, p_plan text DEFAULT 'free')
 RETURNS TABLE(messages_count integer, plan text, usage_date date)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_today date := (now() AT TIME ZONE 'utc')::date;
  v_plan text := lower(coalesce(p_plan,'free'));
  v_limit integer := CASE WHEN v_plan IN ('premium','admin','founder') THEN NULL ELSE 10 END;
  v_count integer;
  v_stored_plan text;
BEGIN
  UPDATE public.users u
  SET
    daily_messages_used = CASE
      WHEN u.last_message_date IS DISTINCT FROM v_today THEN 1
      ELSE u.daily_messages_used + 1
    END,
    last_message_date = v_today,
    daily_messages_limit = COALESCE(v_limit, u.daily_messages_limit),
    plan = COALESCE(NULLIF(u.plan,''), v_plan),
    updated_at = now()
  WHERE u.id = p_user_id
  RETURNING u.daily_messages_used, u.plan INTO v_count, v_stored_plan;

  RETURN QUERY SELECT COALESCE(v_count,0), COALESCE(v_stored_plan, v_plan), v_today;
END;
$function$;

-- 3) Rewrite get_daily_usage to read from users (with reset semantics)
CREATE OR REPLACE FUNCTION public.get_daily_usage(p_user_id uuid)
 RETURNS TABLE(messages_count integer, plan text, usage_date date)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_today date := (now() AT TIME ZONE 'utc')::date;
BEGIN
  RETURN QUERY
  SELECT
    CASE WHEN u.last_message_date = v_today THEN COALESCE(u.daily_messages_used,0) ELSE 0 END,
    COALESCE(u.plan,'free'),
    v_today
  FROM public.users u
  WHERE u.id = p_user_id;
END;
$function$;

-- Re-lock execute privileges (service_role only)
REVOKE EXECUTE ON FUNCTION public.increment_daily_usage(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_daily_usage(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_daily_usage(uuid, text) TO service_role;
GRANT EXECUTE ON FUNCTION public.get_daily_usage(uuid) TO service_role;

-- 4) Drop legacy table
DROP TABLE IF EXISTS public.daily_message_usage CASCADE;