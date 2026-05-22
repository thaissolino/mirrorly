
UPDATE public.users
SET onboarding_completo = true,
    mentor = 'Inteligência Emocional',
    perfil = 'Voz que Cala',
    updated_at = now()
WHERE id = '76a20bd3-5c6d-4056-9eb3-f438d4172f96';

SELECT public.recalc_user_progresso('76a20bd3-5c6d-4056-9eb3-f438d4172f96');
SELECT public.recalc_user_mentor_rankings('76a20bd3-5c6d-4056-9eb3-f438d4172f96');
