
-- 1) Nova curva oficial de progressão (Mirrorly v2)
CREATE OR REPLACE FUNCTION public.compute_consciousness_level(total_answers integer)
 RETURNS integer
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$
DECLARE
  remaining integer := GREATEST(0, COALESCE(total_answers, 0));
  level integer := 0;
  prev_up_to integer := 0;
  tiers constant integer[][] := ARRAY[
    ARRAY[20, 1],
    ARRAY[40, 3],
    ARRAY[60, 8],
    ARRAY[80, 50],
    ARRAY[90, 120],
    ARRAY[95, 180],
    ARRAY[98, 80],
    ARRAY[99, 180],
    ARRAY[100, 300]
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
$function$;

-- 2) Recalcula progresso e rankings de todos os usuários existentes
DO $$
DECLARE
  u record;
BEGIN
  FOR u IN SELECT id FROM public.users LOOP
    PERFORM public.recalc_user_progresso(u.id);
    PERFORM public.recalc_user_mentor_rankings(u.id);
  END LOOP;
END $$;
