-- =============================================================
-- FREE TIER: cada usuário aparece APENAS no ranking do seu mentor oficial
-- (users.mentor). Lógica multi-mentor fica reservada para o premium futuro.
-- =============================================================

-- 1) Atualiza a função para restringir ao mentor oficial do usuário.
CREATE OR REPLACE FUNCTION public.recalc_user_mentor_rankings(p_user_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_mentor_oficial text;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  -- Mentor oficial designado no onboarding (free tier: apenas 1).
  SELECT NULLIF(TRIM(mentor), '') INTO v_mentor_oficial
  FROM public.users
  WHERE id = p_user_id;

  -- Remove qualquer ranking que NÃO seja do mentor oficial atual
  -- (corrige cruzamentos antigos e troca de mentor).
  DELETE FROM public.user_mentor_rankings
  WHERE user_id = p_user_id
    AND (v_mentor_oficial IS NULL OR mentor_label <> v_mentor_oficial);

  -- Sem mentor oficial → nada a inserir.
  IF v_mentor_oficial IS NULL THEN
    RETURN;
  END IF;

  -- Insere/atualiza somente a linha do mentor oficial,
  -- agregando TODAS as respostas do usuário (independente do label salvo
  -- em respostas.mentor) para refletir progresso real no mentor oficial.
  INSERT INTO public.user_mentor_rankings
    (user_id, mentor_label, nivel_consciencia, verdades_encaradas, estagio, last_activity_at, updated_at)
  SELECT
    p_user_id,
    v_mentor_oficial,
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
  GROUP BY r.user_id
  ON CONFLICT (user_id, mentor_label) DO UPDATE
    SET nivel_consciencia = EXCLUDED.nivel_consciencia,
        verdades_encaradas = EXCLUDED.verdades_encaradas,
        estagio = EXCLUDED.estagio,
        last_activity_at = EXCLUDED.last_activity_at,
        updated_at = now();
END;
$function$;

-- 2) Trigger: quando users.mentor muda, recalcula rankings do usuário.
CREATE OR REPLACE FUNCTION public.trg_users_sync_rankings()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
BEGIN
  IF NEW.mentor IS DISTINCT FROM OLD.mentor THEN
    PERFORM public.recalc_user_mentor_rankings(NEW.id);
  END IF;
  RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS users_sync_rankings ON public.users;
CREATE TRIGGER users_sync_rankings
AFTER UPDATE OF mentor ON public.users
FOR EACH ROW EXECUTE FUNCTION public.trg_users_sync_rankings();

-- 3) Limpeza retroativa global: remove rankings que não correspondem ao
-- mentor oficial de cada usuário.
DELETE FROM public.user_mentor_rankings umr
USING public.users u
WHERE umr.user_id = u.id
  AND (
    u.mentor IS NULL
    OR TRIM(u.mentor) = ''
    OR umr.mentor_label <> TRIM(u.mentor)
  );

-- 4) Recalcula todos os usuários com mentor oficial definido.
DO $$
DECLARE
  uid uuid;
BEGIN
  FOR uid IN
    SELECT id FROM public.users
    WHERE mentor IS NOT NULL AND TRIM(mentor) <> ''
  LOOP
    PERFORM public.recalc_user_mentor_rankings(uid);
  END LOOP;
END $$;