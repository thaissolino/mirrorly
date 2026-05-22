CREATE TABLE public.company_leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  corporate_email text NOT NULL,
  company_name text NOT NULL,
  phone_whatsapp text NOT NULL,
  collaborators_range text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_company_leads_created_at ON public.company_leads (created_at DESC);
CREATE INDEX idx_company_leads_corporate_email ON public.company_leads (corporate_email);

ALTER TABLE public.company_leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert company leads"
ON public.company_leads
FOR INSERT
TO anon, authenticated
WITH CHECK (true);