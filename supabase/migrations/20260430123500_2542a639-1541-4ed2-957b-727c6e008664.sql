-- 0) Limpeza de órfãos baseada em auth.users (que é a fonte da FK)
DELETE FROM public.respostas
WHERE user_id IS NOT NULL
  AND user_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.user_mentor_rankings
WHERE user_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.progresso
WHERE user_id NOT IN (SELECT id FROM auth.users);

DELETE FROM public.users
WHERE id NOT IN (SELECT id FROM auth.users);

-- 1) Função recalc atualizada (popula estagio)
CREATE OR REPLACE FUNCTION public.recalc_user_mentor_rankings(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  DELETE FROM public.user_mentor_rankings
  WHERE user_id = p_user_id
    AND mentor_label NOT IN (
      SELECT DISTINCT mentor FROM public.respostas
      WHERE user_id = p_user_id AND mentor IS NOT NULL AND TRIM(mentor) <> ''
    );

  INSERT INTO public.user_mentor_rankings
    (user_id, mentor_label, nivel_consciencia, verdades_encaradas, estagio, last_activity_at, updated_at)
  SELECT
    p_user_id,
    r.mentor,
    public.compute_consciousness_level(COUNT(*)::int),
    COUNT(*)::int,
    CASE
      WHEN public.compute_consciousness_level(COUNT(*)::int) >= 96 THEN 'Maestria'
      WHEN public.compute_consciousness_level(COUNT(*)::int) >= 81 THEN 'Elite'
      WHEN public.compute_consciousness_level(COUNT(*)::int) >= 61 THEN 'Expansão'
      WHEN public.compute_consciousness_level(COUNT(*)::int) >= 41 THEN 'Reconstrução'
      WHEN public.compute_consciousness_level(COUNT(*)::int) >= 21 THEN 'Ruptura'
      ELSE 'Despertar'
    END,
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
        estagio = EXCLUDED.estagio,
        last_activity_at = EXCLUDED.last_activity_at,
        updated_at = now();
END;
$function$;

-- 2) Triggers
DROP TRIGGER IF EXISTS respostas_sync_progresso ON public.respostas;
CREATE TRIGGER respostas_sync_progresso
  AFTER INSERT OR UPDATE OR DELETE ON public.respostas
  FOR EACH ROW EXECUTE FUNCTION public.trg_respostas_sync_progresso();

DROP TRIGGER IF EXISTS respostas_sync_rankings ON public.respostas;
CREATE TRIGGER respostas_sync_rankings
  AFTER INSERT OR UPDATE OR DELETE ON public.respostas
  FOR EACH ROW EXECUTE FUNCTION public.trg_respostas_sync_rankings();

-- 3) Backfill: respostas sem mentor → users.mentor
UPDATE public.respostas r
SET mentor = u.mentor
FROM public.users u
WHERE r.user_id = u.id
  AND (r.mentor IS NULL OR TRIM(r.mentor) = '')
  AND u.mentor IS NOT NULL
  AND TRIM(u.mentor) <> '';

-- 4) Recálculo total
DO $$
DECLARE uid uuid;
BEGIN
  FOR uid IN SELECT id FROM public.users LOOP
    PERFORM public.recalc_user_progresso(uid);
    PERFORM public.recalc_user_mentor_rankings(uid);
  END LOOP;
END $$;
