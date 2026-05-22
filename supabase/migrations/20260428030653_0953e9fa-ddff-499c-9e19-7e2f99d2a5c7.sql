CREATE TABLE public.founder_state (
  user_id UUID NOT NULL PRIMARY KEY,
  activated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.founder_state ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own founder state"
ON public.founder_state
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);
