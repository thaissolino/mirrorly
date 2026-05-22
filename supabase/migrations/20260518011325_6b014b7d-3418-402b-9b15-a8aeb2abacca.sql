DROP TRIGGER IF EXISTS trg_users_ensure_perfil_secundario ON public.users;
CREATE TRIGGER trg_users_ensure_perfil_secundario
  BEFORE INSERT OR UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.trg_users_ensure_perfil_secundario();

UPDATE public.users
   SET perfil_secundario = CASE perfil
     WHEN 'Arquiteto do Controle' THEN 'Motor Acelerado'
     WHEN 'Pensador em Loop'      THEN 'Preparador Eterno'
     WHEN 'Voz que Cala'          THEN 'Espelho Externo'
     WHEN 'Motor Acelerado'       THEN 'Arquiteto do Controle'
     WHEN 'Preparador Eterno'     THEN 'Pensador em Loop'
     WHEN 'Espelho Externo'       THEN 'Voz que Cala'
     WHEN 'Vulcão Interno'        THEN 'Motor Acelerado'
     WHEN 'Potencial Represado'   THEN 'Preparador Eterno'
   END,
   updated_at = now()
 WHERE onboarding_completo = true
   AND perfil IS NOT NULL
   AND perfil_secundario IS NULL;