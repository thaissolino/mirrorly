-- 1. Função que calcula nível de consciência a partir do total de respostas
-- usando a curva oficial escalonada do Mirrorly.
CREATE OR REPLACE FUNCTION public.compute_consciousness_level(total_answers integer)
RETURNS integer
LANGUAGE plpgsql
IMMUTABLE
SET search_path = public
AS $$
DECLARE
  remaining integer := GREATEST(0, COALESCE(total_answers, 0));
  level integer := 0;
  prev_up_to integer := 0;
  tier record;
  tiers constant integer[][] := ARRAY[
    ARRAY[20, 1],
    ARRAY[40, 2],
    ARRAY[60, 3],
    ARRAY[80, 4],
    ARRAY[90, 5],
    ARRAY[95, 7],
    ARRAY[98, 10],
    ARRAY[100, 12]
  ];
  i integer;
  up_to integer;
  per_level integer;
  levels_in_tier integer;
  cost integer;
BEGIN
  FOR i IN 1..array_length(tiers, 1) LOOP
    up_to := tiers[i][1];
    per_level := tiers[i][2];
    levels_in_tier := up_to - prev_up_to;
    cost := levels_in_tier * per_level;
    IF remaining >= cost THEN
      level := up_to;
      remaining := remaining - cost;
      prev_up_to := up_to;
    ELSE
      level := level + (remaining / per_level);
      RETURN LEAST(100, level);
    END IF;
  END LOOP;
  RETURN 100;
END;
$$;

-- 2. Função que recalcula o progresso de UM usuário a partir do histórico real.
CREATE OR REPLACE FUNCTION public.recalc_user_progresso(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  total integer;
  lvl integer;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  SELECT COUNT(*)::int INTO total
  FROM public.respostas
  WHERE user_id = p_user_id;

  lvl := public.compute_consciousness_level(total);

  INSERT INTO public.progresso (user_id, total_respostas, nivel_consciencia, updated_at)
  VALUES (p_user_id, total, lvl, now())
  ON CONFLICT (user_id) DO UPDATE
    SET total_respostas = EXCLUDED.total_respostas,
        nivel_consciencia = EXCLUDED.nivel_consciencia,
        updated_at = now();
END;
$$;

-- 3. Trigger function para INSERT/DELETE em respostas.
CREATE OR REPLACE FUNCTION public.trg_respostas_sync_progresso()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    PERFORM public.recalc_user_progresso(OLD.user_id);
    RETURN OLD;
  ELSE
    PERFORM public.recalc_user_progresso(NEW.user_id);
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS respostas_sync_progresso ON public.respostas;
CREATE TRIGGER respostas_sync_progresso
AFTER INSERT OR DELETE ON public.respostas
FOR EACH ROW
EXECUTE FUNCTION public.trg_respostas_sync_progresso();

-- 4. BACKFILL: recalcula progresso para todos os usuários existentes
-- (tanto os que já têm linha em progresso quanto os que só têm respostas).
DO $$
DECLARE
  uid uuid;
BEGIN
  FOR uid IN
    SELECT user_id FROM public.progresso
    UNION
    SELECT DISTINCT user_id FROM public.respostas WHERE user_id IS NOT NULL
  LOOP
    PERFORM public.recalc_user_progresso(uid);
  END LOOP;
END $$;