
-- ============================================================
-- 1. Tabela: preferências de privacidade no ranking
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_ranking_prefs (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_mode TEXT NOT NULL DEFAULT 'real' CHECK (display_mode IN ('real', 'anonymous')),
  anonymous_handle TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.user_ranking_prefs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own ranking prefs"
  ON public.user_ranking_prefs FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own ranking prefs"
  ON public.user_ranking_prefs FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own ranking prefs"
  ON public.user_ranking_prefs FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- 2. Tabela: ranking por usuário x mentor
-- ============================================================
CREATE TABLE IF NOT EXISTS public.user_mentor_rankings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  mentor_label TEXT NOT NULL,
  nivel_consciencia INTEGER NOT NULL DEFAULT 0,
  verdades_encaradas INTEGER NOT NULL DEFAULT 0,
  estagio TEXT,
  last_activity_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, mentor_label)
);

CREATE INDEX IF NOT EXISTS idx_umr_mentor_score
  ON public.user_mentor_rankings (mentor_label, nivel_consciencia DESC, verdades_encaradas DESC, last_activity_at DESC NULLS LAST);

CREATE INDEX IF NOT EXISTS idx_umr_user
  ON public.user_mentor_rankings (user_id);

ALTER TABLE public.user_mentor_rankings ENABLE ROW LEVEL SECURITY;

-- O acesso público ao leaderboard é feito via view (abaixo).
-- Aqui restringimos acesso direto à tabela:
CREATE POLICY "Users can view own rankings rows"
  ON public.user_mentor_rankings FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- ============================================================
-- 3. View pública: leaderboard seguro (sem PII sensível)
-- ============================================================
CREATE OR REPLACE VIEW public.public_rankings
WITH (security_invoker = on) AS
SELECT
  r.user_id,
  r.mentor_label,
  r.nivel_consciencia,
  r.verdades_encaradas,
  r.estagio,
  r.last_activity_at,
  r.updated_at,
  CASE
    WHEN COALESCE(p.display_mode, 'real') = 'anonymous'
      THEN COALESCE(p.anonymous_handle, 'Mentorando #' || SUBSTRING(r.user_id::text, 1, 4))
    ELSE COALESCE(NULLIF(TRIM(u.nome), ''), 'Mentorando')
  END AS display_name,
  CASE
    WHEN COALESCE(p.display_mode, 'real') = 'anonymous' THEN NULL
    ELSE u.foto_url
  END AS display_avatar,
  COALESCE(p.display_mode, 'real') AS display_mode
FROM public.user_mentor_rankings r
LEFT JOIN public.users u ON u.id = r.user_id
LEFT JOIN public.user_ranking_prefs p ON p.user_id = r.user_id;

GRANT SELECT ON public.public_rankings TO authenticated, anon;

-- ============================================================
-- 4. Função: recalcula ranking de um usuário (todos os mentores)
--    A partir das respostas reais já salvas — RETROATIVO
-- ============================================================
CREATE OR REPLACE FUNCTION public.recalc_user_mentor_rankings(p_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  -- Apaga linhas com 0 respostas (caso mentor antigo não esteja mais ativo)
  DELETE FROM public.user_mentor_rankings
  WHERE user_id = p_user_id
    AND mentor_label NOT IN (
      SELECT DISTINCT mentor FROM public.respostas
      WHERE user_id = p_user_id AND mentor IS NOT NULL AND TRIM(mentor) <> ''
    );

  -- Upsert agregado
  INSERT INTO public.user_mentor_rankings
    (user_id, mentor_label, nivel_consciencia, verdades_encaradas, last_activity_at, updated_at)
  SELECT
    p_user_id,
    r.mentor,
    public.compute_consciousness_level(COUNT(*)::int),
    COUNT(*)::int,
    MAX(r.created_at),
    now()
  FROM public.respostas r
  WHERE r.user_id = p_user_id
    AND r.mentor IS NOT NULL
    AND TRIM(r.mentor) <> ''
  GROUP BY r.mentor
  ON CONFLICT (user_id, mentor_label) DO UPDATE
    SET nivel_consciencia = EXCLUDED.nivel_consciencia,
        verdades_encaradas = EXCLUDED.verdades_encaradas,
        last_activity_at = EXCLUDED.last_activity_at,
        updated_at = now();
END;
$$;

-- ============================================================
-- 5. Trigger: ao inserir/atualizar resposta, recalcula ranking
-- ============================================================
CREATE OR REPLACE FUNCTION public.trg_respostas_sync_rankings()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM public.recalc_user_mentor_rankings(OLD.user_id);
    RETURN OLD;
  ELSE
    PERFORM public.recalc_user_mentor_rankings(NEW.user_id);
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS respostas_sync_rankings ON public.respostas;
CREATE TRIGGER respostas_sync_rankings
AFTER INSERT OR UPDATE OR DELETE ON public.respostas
FOR EACH ROW
EXECUTE FUNCTION public.trg_respostas_sync_rankings();

-- ============================================================
-- 6. RETROATIVIDADE: aplica para todos os usuários existentes
-- ============================================================
DO $$
DECLARE
  uid UUID;
BEGIN
  FOR uid IN SELECT DISTINCT user_id FROM public.respostas WHERE user_id IS NOT NULL LOOP
    PERFORM public.recalc_user_mentor_rankings(uid);
  END LOOP;
END $$;
