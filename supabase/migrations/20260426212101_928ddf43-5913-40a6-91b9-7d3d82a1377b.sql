
CREATE TABLE IF NOT EXISTS public.premium_leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  email TEXT NOT NULL,
  telefone TEXT NOT NULL,
  origem TEXT DEFAULT 'planos-prelancamento',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.premium_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert premium leads"
ON public.premium_leads
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_premium_leads_email ON public.premium_leads(email);
CREATE INDEX IF NOT EXISTS idx_premium_leads_created_at ON public.premium_leads(created_at DESC);
