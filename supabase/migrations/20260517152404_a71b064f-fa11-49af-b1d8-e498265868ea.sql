
CREATE TABLE public.daily_message_usage (
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  usage_date date NOT NULL DEFAULT (now() AT TIME ZONE 'utc')::date,
  plan text NOT NULL DEFAULT 'free',
  messages_count integer NOT NULL DEFAULT 0,
  last_message_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, usage_date)
);

ALTER TABLE public.daily_message_usage ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own daily usage"
  ON public.daily_message_usage
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX idx_daily_message_usage_date ON public.daily_message_usage(usage_date);

CREATE OR REPLACE FUNCTION public.increment_daily_usage(p_user_id uuid, p_plan text DEFAULT 'free')
RETURNS TABLE(messages_count integer, plan text, usage_date date)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_today date := (now() AT TIME ZONE 'utc')::date;
  v_count integer;
  v_plan text;
BEGIN
  INSERT INTO public.daily_message_usage (user_id, usage_date, plan, messages_count, last_message_at, updated_at)
  VALUES (p_user_id, v_today, COALESCE(p_plan, 'free'), 1, now(), now())
  ON CONFLICT (user_id, usage_date) DO UPDATE
    SET messages_count = public.daily_message_usage.messages_count + 1,
        plan = COALESCE(EXCLUDED.plan, public.daily_message_usage.plan),
        last_message_at = now(),
        updated_at = now()
  RETURNING public.daily_message_usage.messages_count, public.daily_message_usage.plan
    INTO v_count, v_plan;

  RETURN QUERY SELECT v_count, v_plan, v_today;
END;
$$;

CREATE OR REPLACE FUNCTION public.get_daily_usage(p_user_id uuid)
RETURNS TABLE(messages_count integer, plan text, usage_date date)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_today date := (now() AT TIME ZONE 'utc')::date;
BEGIN
  RETURN QUERY
  SELECT COALESCE(d.messages_count, 0), COALESCE(d.plan, 'free'), v_today
  FROM (SELECT 1) x
  LEFT JOIN public.daily_message_usage d
    ON d.user_id = p_user_id AND d.usage_date = v_today;
END;
$$;
