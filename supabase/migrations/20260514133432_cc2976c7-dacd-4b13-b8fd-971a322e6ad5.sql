CREATE OR REPLACE FUNCTION public.is_valid_mirrorly_profile(p_profile text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT p_profile IS NULL OR p_profile = ANY (
    ARRAY[
      'Evitador Estratégico',
      'Analítico Excessivo',
      'Dependente de Validação',
      'Executor Compulsivo',
      'Controlador Silencioso',
      'Inseguro Silencioso',
      'Emocionalmente Reativo',
      'Visionário sem Execução'
    ]::text[]
  );
$$;

CREATE OR REPLACE FUNCTION public.validate_mirrorly_user_profile_fields()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NOT public.is_valid_mirrorly_profile(NEW.perfil) THEN
    RAISE EXCEPTION 'Invalid Mirrorly profile for users.perfil: %', NEW.perfil;
  END IF;

  IF NOT public.is_valid_mirrorly_profile(NEW.perfil_secundario) THEN
    RAISE EXCEPTION 'Invalid Mirrorly profile for users.perfil_secundario: %', NEW.perfil_secundario;
  END IF;

  IF NEW.perfil IS NOT NULL AND NEW.perfil_secundario IS NOT NULL AND NEW.perfil = NEW.perfil_secundario THEN
    RAISE EXCEPTION 'Primary and secondary Mirrorly profiles must be different';
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_validate_mirrorly_user_profile_fields ON public.users;
CREATE TRIGGER trg_validate_mirrorly_user_profile_fields
BEFORE INSERT OR UPDATE OF perfil, perfil_secundario
ON public.users
FOR EACH ROW
EXECUTE FUNCTION public.validate_mirrorly_user_profile_fields();

CREATE OR REPLACE FUNCTION public.recompute_mirrorly_insight_for_user(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_completed boolean := false;
  v_perfil text;
  v_perfil_secundario text;
  v_afinidades text[] := ARRAY[]::text[];
  v_mentores text[] := ARRAY[]::text[];
  v_mentor text;
  v_scores jsonb;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN;
  END IF;

  WITH official_questions(question_text) AS (
    VALUES
      ($q$Quando uma decisão importante aparece na sua vida, o que normalmente acontece?$q$),
      ($q$O que mais costuma travar você hoje?$q$),
      ($q$Quando algo foge do seu controle…$q$),
      ($q$Qual dessas áreas mais ocupa sua mente atualmente?$q$),
      ($q$Qual dessas frases mais representa você hoje?$q$),
      ($q$Quando você pensa sobre futuro…$q$),
      ($q$Qual frase mais conversa com você hoje?$q$),
      ($q$Quando você pensa sobre propósito…$q$),
      ($q$O que você mais busca construir hoje?$q$)
  ),
  latest_answers AS (
    SELECT DISTINCT ON (r.pergunta)
      r.pergunta,
      r.resposta,
      r.created_at
    FROM public.respostas r
    JOIN official_questions oq ON oq.question_text = r.pergunta
    WHERE r.user_id = p_user_id
    ORDER BY r.pergunta, r.created_at DESC
  ),
  score_map(question_text, answer_text, score_key, score_value) AS (
    VALUES
      ($q$Quando uma decisão importante aparece na sua vida, o que normalmente acontece?$q$, $q$Analiso tanto as possibilidades que acabo demorando mais do que deveria.$q$, 'Analítico Excessivo', 2::numeric),
      ($q$Quando uma decisão importante aparece na sua vida, o que normalmente acontece?$q$, $q$Analiso tanto as possibilidades que acabo demorando mais do que deveria.$q$, 'Evitador Estratégico', 1::numeric),
      ($q$Quando uma decisão importante aparece na sua vida, o que normalmente acontece?$q$, $q$Decido rápido, mesmo sem ter certeza total.$q$, 'Executor Compulsivo', 2::numeric),
      ($q$Quando uma decisão importante aparece na sua vida, o que normalmente acontece?$q$, $q$Decido rápido, mesmo sem ter certeza total.$q$, 'Emocionalmente Reativo', 1::numeric),
      ($q$Quando uma decisão importante aparece na sua vida, o que normalmente acontece?$q$, $q$Costumo buscar confirmação ou opinião antes de decidir.$q$, 'Dependente de Validação', 2::numeric),
      ($q$Quando uma decisão importante aparece na sua vida, o que normalmente acontece?$q$, $q$Costumo buscar confirmação ou opinião antes de decidir.$q$, 'Inseguro Silencioso', 1::numeric),

      ($q$O que mais costuma travar você hoje?$q$, $q$Pensar demais e agir menos.$q$, 'Analítico Excessivo', 2::numeric),
      ($q$O que mais costuma travar você hoje?$q$, $q$Pensar demais e agir menos.$q$, 'Visionário sem Execução', 2::numeric),
      ($q$O que mais costuma travar você hoje?$q$, $q$Falta de constância para continuar.$q$, 'Evitador Estratégico', 2::numeric),
      ($q$O que mais costuma travar você hoje?$q$, $q$Falta de constância para continuar.$q$, 'Emocionalmente Reativo', 1::numeric),
      ($q$O que mais costuma travar você hoje?$q$, $q$Medo de tomar a decisão errada.$q$, 'Inseguro Silencioso', 2::numeric),
      ($q$O que mais costuma travar você hoje?$q$, $q$Medo de tomar a decisão errada.$q$, 'Controlador Silencioso', 1::numeric),

      ($q$Quando algo foge do seu controle…$q$, $q$Tento reorganizar tudo imediatamente.$q$, 'Controlador Silencioso', 2::numeric),
      ($q$Quando algo foge do seu controle…$q$, $q$Evito lidar com aquilo naquele momento.$q$, 'Evitador Estratégico', 2::numeric),
      ($q$Quando algo foge do seu controle…$q$, $q$Reajo emocionalmente antes de refletir.$q$, 'Emocionalmente Reativo', 2::numeric),

      ($q$Qual dessas áreas mais ocupa sua mente atualmente?$q$, $q$Minha vida financeira e construção de futuro.$q$, 'Afinidade Financeira', 2::numeric),
      ($q$Qual dessas áreas mais ocupa sua mente atualmente?$q$, $q$Minha vida financeira e construção de futuro.$q$, 'Executor Compulsivo', 1::numeric),
      ($q$Qual dessas áreas mais ocupa sua mente atualmente?$q$, $q$Entender minha direção e clareza de vida.$q$, 'Visionário sem Execução', 2::numeric),
      ($q$Qual dessas áreas mais ocupa sua mente atualmente?$q$, $q$Entender minha direção e clareza de vida.$q$, 'Inseguro Silencioso', 1::numeric),
      ($q$Qual dessas áreas mais ocupa sua mente atualmente?$q$, $q$Minhas emoções e relações pessoais.$q$, 'Vendas', 2::numeric),
      ($q$Qual dessas áreas mais ocupa sua mente atualmente?$q$, $q$Minhas emoções e relações pessoais.$q$, 'Dependente de Validação', 1::numeric),

      ($q$Qual dessas frases mais representa você hoje?$q$, $q$Tenho potencial, mas sinto que não consigo transformar tudo em ação.$q$, 'Visionário sem Execução', 3::numeric),
      ($q$Qual dessas frases mais representa você hoje?$q$, $q$Me cobro o tempo inteiro e raramente desacelero.$q$, 'Executor Compulsivo', 2::numeric),
      ($q$Qual dessas frases mais representa você hoje?$q$, $q$Me cobro o tempo inteiro e raramente desacelero.$q$, 'Controlador Silencioso', 1::numeric),
      ($q$Qual dessas frases mais representa você hoje?$q$, $q$Sinto que estou carregando algo internamente que ninguém percebe.$q$, 'Inseguro Silencioso', 2::numeric),
      ($q$Qual dessas frases mais representa você hoje?$q$, $q$Sinto que estou carregando algo internamente que ninguém percebe.$q$, 'Evitador Estratégico', 1::numeric),

      ($q$Quando você pensa sobre futuro…$q$, $q$Quero construir algo grande e ter liberdade financeira.$q$, 'Afinidade Empreendedora', 2::numeric),
      ($q$Quando você pensa sobre futuro…$q$, $q$Quero construir algo grande e ter liberdade financeira.$q$, 'Afinidade Financeira', 2::numeric),
      ($q$Quando você pensa sobre futuro…$q$, $q$Quero encontrar mais clareza, equilíbrio e paz mental.$q$, 'Ansiedade e Controle Mental', 2::numeric),
      ($q$Quando você pensa sobre futuro…$q$, $q$Quero encontrar mais clareza, equilíbrio e paz mental.$q$, 'Clareza e Direção', 1::numeric),
      ($q$Quando você pensa sobre futuro…$q$, $q$Quero sentir que minha vida tem propósito real.$q$, 'Afinidade Espiritual', 2::numeric),
      ($q$Quando você pensa sobre futuro…$q$, $q$Quero sentir que minha vida tem propósito real.$q$, 'Fé e Propósito', 1::numeric),

      ($q$Qual frase mais conversa com você hoje?$q$, $q$Eu sei mais do que consigo executar.$q$, 'Visionário sem Execução', 2::numeric),
      ($q$Qual frase mais conversa com você hoje?$q$, $q$Eu sei mais do que consigo executar.$q$, 'Analítico Excessivo', 1::numeric),
      ($q$Qual frase mais conversa com você hoje?$q$, $q$Eu me cobro mais do que deveria.$q$, 'Executor Compulsivo', 2::numeric),
      ($q$Qual frase mais conversa com você hoje?$q$, $q$Eu me cobro mais do que deveria.$q$, 'Controlador Silencioso', 1::numeric),
      ($q$Qual frase mais conversa com você hoje?$q$, $q$Às vezes nem eu consigo entender o que estou sentindo.$q$, 'Inseguro Silencioso', 2::numeric),
      ($q$Qual frase mais conversa com você hoje?$q$, $q$Às vezes nem eu consigo entender o que estou sentindo.$q$, 'Emocionalmente Reativo', 1::numeric),

      ($q$Quando você pensa sobre propósito…$q$, $q$Sinto que existe algo maior me direcionando, mas ainda não consigo enxergar claramente.$q$, 'Afinidade Espiritual', 2::numeric),
      ($q$Quando você pensa sobre propósito…$q$, $q$Sinto que existe algo maior me direcionando, mas ainda não consigo enxergar claramente.$q$, 'Visionário sem Execução', 1::numeric),
      ($q$Quando você pensa sobre propósito…$q$, $q$Acredito mais em construção prática do que em direção espiritual.$q$, 'Executor Compulsivo', 1::numeric),
      ($q$Quando você pensa sobre propósito…$q$, $q$Acredito mais em construção prática do que em direção espiritual.$q$, 'Afinidade Empreendedora', 1::numeric),
      ($q$Quando você pensa sobre propósito…$q$, $q$Sinto que me desconectei de quem eu realmente gostaria de ser.$q$, 'Inseguro Silencioso', 2::numeric),
      ($q$Quando você pensa sobre propósito…$q$, $q$Sinto que me desconectei de quem eu realmente gostaria de ser.$q$, 'Afinidade Espiritual', 1::numeric),

      ($q$O que você mais busca construir hoje?$q$, $q$Segurança emocional e financeira.$q$, 'Inseguro Silencioso', 2::numeric),
      ($q$O que você mais busca construir hoje?$q$, $q$Segurança emocional e financeira.$q$, 'Afinidade Financeira', 1::numeric),
      ($q$O que você mais busca construir hoje?$q$, $q$Resultados concretos e crescimento.$q$, 'Executor Compulsivo', 2::numeric),
      ($q$O que você mais busca construir hoje?$q$, $q$Resultados concretos e crescimento.$q$, 'Afinidade Empreendedora', 1::numeric),
      ($q$O que você mais busca construir hoje?$q$, $q$Paz, clareza e direção interior.$q$, 'Afinidade Espiritual', 2::numeric),
      ($q$O que você mais busca construir hoje?$q$, $q$Paz, clareza e direção interior.$q$, 'Visionário sem Execução', 1::numeric)
  ),
  raw_scores AS (
    SELECT sm.score_key, SUM(sm.score_value) AS score
    FROM latest_answers la
    JOIN score_map sm
      ON sm.question_text = la.pergunta
     AND sm.answer_text = la.resposta
    GROUP BY sm.score_key
  ),
  profile_order(profile_key, ord) AS (
    VALUES
      ('Evitador Estratégico', 1),
      ('Analítico Excessivo', 2),
      ('Dependente de Validação', 3),
      ('Executor Compulsivo', 4),
      ('Controlador Silencioso', 5),
      ('Inseguro Silencioso', 6),
      ('Emocionalmente Reativo', 7),
      ('Visionário sem Execução', 8)
  ),
  affinity_order(affinity_key, ord) AS (
    VALUES
      ('Afinidade Espiritual', 1),
      ('Afinidade Financeira', 2),
      ('Afinidade Empreendedora', 3)
  ),
  mentor_order(mentor_label, ord) AS (
    VALUES
      ('Finanças e Investimentos', 1),
      ('Foco e Disciplina', 2),
      ('Clareza e Direção', 3),
      ('Comportamento e Autossabotagem', 4),
      ('Relacionamentos', 5),
      ('Ansiedade e Controle Mental', 6),
      ('Empreendedorismo e Negócios', 7),
      ('Gestão e Liderança', 8),
      ('Mentalidade e Crescimento', 9),
      ('Vendas', 10),
      ('Fé, Propósito e Direção Espiritual', 11),
      ('Empreendedorismo Cristão', 12)
  ),
  profile_scores AS (
    SELECT po.profile_key, po.ord, COALESCE(rs.score, 0) AS score
    FROM profile_order po
    LEFT JOIN raw_scores rs ON rs.score_key = po.profile_key
  ),
  dominant_profile AS (
    SELECT profile_key, ord, score
    FROM profile_scores
    ORDER BY score DESC, ord ASC
    LIMIT 1
  ),
  secondary_profile AS (
    SELECT ps.profile_key, ps.ord, ps.score
    FROM profile_scores ps
    CROSS JOIN dominant_profile dp
    WHERE ps.profile_key <> dp.profile_key
      AND ps.score > 0
    ORDER BY ps.score DESC, ps.ord ASC
    LIMIT 1
  ),
  affinity_scores AS (
    SELECT ao.affinity_key, ao.ord, COALESCE(rs.score, 0) AS score
    FROM affinity_order ao
    LEFT JOIN raw_scores rs ON rs.score_key = ao.affinity_key
  ),
  profile_to_mentor(profile_key, mentor_label, priority_index) AS (
    VALUES
      ('Evitador Estratégico', 'Comportamento e Autossabotagem', 1),
      ('Evitador Estratégico', 'Foco e Disciplina', 2),
      ('Evitador Estratégico', 'Clareza e Direção', 3),
      ('Analítico Excessivo', 'Clareza e Direção', 1),
      ('Analítico Excessivo', 'Foco e Disciplina', 2),
      ('Analítico Excessivo', 'Mentalidade e Crescimento', 3),
      ('Dependente de Validação', 'Vendas', 1),
      ('Dependente de Validação', 'Mentalidade e Crescimento', 2),
      ('Dependente de Validação', 'Relacionamentos', 3),
      ('Executor Compulsivo', 'Vendas', 1),
      ('Executor Compulsivo', 'Ansiedade e Controle Mental', 2),
      ('Executor Compulsivo', 'Mentalidade e Crescimento', 3),
      ('Controlador Silencioso', 'Ansiedade e Controle Mental', 1),
      ('Controlador Silencioso', 'Vendas', 2),
      ('Controlador Silencioso', 'Comportamento e Autossabotagem', 3),
      ('Inseguro Silencioso', 'Mentalidade e Crescimento', 1),
      ('Inseguro Silencioso', 'Vendas', 2),
      ('Inseguro Silencioso', 'Clareza e Direção', 3),
      ('Emocionalmente Reativo', 'Vendas', 1),
      ('Emocionalmente Reativo', 'Ansiedade e Controle Mental', 2),
      ('Emocionalmente Reativo', 'Comportamento e Autossabotagem', 3),
      ('Visionário sem Execução', 'Foco e Disciplina', 1),
      ('Visionário sem Execução', 'Clareza e Direção', 2),
      ('Visionário sem Execução', 'Empreendedorismo e Negócios', 3)
  ),
  affinity_to_mentor(affinity_key, mentor_label) AS (
    VALUES
      ('Afinidade Financeira', 'Finanças e Investimentos'),
      ('Afinidade Empreendedora', 'Empreendedorismo e Negócios'),
      ('Afinidade Espiritual', 'Fé, Propósito e Direção Espiritual')
  ),
  mentor_seed AS (
    SELECT ptm.mentor_label, ((4 - ptm.priority_index) * 3)::numeric AS score
    FROM dominant_profile dp
    JOIN profile_to_mentor ptm ON ptm.profile_key = dp.profile_key
  ),
  mentor_secondary AS (
    SELECT ptm.mentor_label, (4 - ptm.priority_index)::numeric AS score
    FROM secondary_profile sp
    JOIN profile_to_mentor ptm ON ptm.profile_key = sp.profile_key
  ),
  mentor_affinity AS (
    SELECT atm.mentor_label, (COALESCE(rs.score, 0) * 1.5)::numeric AS score
    FROM affinity_scores rs
    JOIN affinity_to_mentor atm ON atm.affinity_key = rs.affinity_key
    WHERE rs.score > 0
  ),
  mentor_special AS (
    SELECT 'Empreendedorismo Cristão'::text AS mentor_label, 4::numeric AS score
    WHERE COALESCE((SELECT score FROM affinity_scores WHERE affinity_key = 'Afinidade Espiritual'), 0) >= 2
      AND COALESCE((SELECT score FROM affinity_scores WHERE affinity_key = 'Afinidade Empreendedora'), 0) >= 2
  ),
  mentor_direct AS (
    SELECT rs.score_key AS mentor_label, (rs.score * 1.5)::numeric AS score
    FROM raw_scores rs
    WHERE rs.score_key NOT IN (
      'Evitador Estratégico',
      'Analítico Excessivo',
      'Dependente de Validação',
      'Executor Compulsivo',
      'Controlador Silencioso',
      'Inseguro Silencioso',
      'Emocionalmente Reativo',
      'Visionário sem Execução',
      'Afinidade Espiritual',
      'Afinidade Financeira',
      'Afinidade Empreendedora',
      'Fé e Propósito'
    )
  ),
  mentor_scores AS (
    SELECT mentor_label, SUM(score) AS score
    FROM (
      SELECT * FROM mentor_seed
      UNION ALL
      SELECT * FROM mentor_secondary
      UNION ALL
      SELECT * FROM mentor_affinity
      UNION ALL
      SELECT * FROM mentor_special
      UNION ALL
      SELECT * FROM mentor_direct
    ) s
    GROUP BY mentor_label
  ),
  mentor_ranked AS (
    SELECT ms.mentor_label, ms.score, mo.ord
    FROM mentor_scores ms
    JOIN mentor_order mo ON mo.mentor_label = ms.mentor_label
    WHERE ms.score > 0
    ORDER BY ms.score DESC, mo.ord ASC
  ),
  score_json AS (
    SELECT jsonb_object_agg(score_key, score) AS payload
    FROM raw_scores
  )
  SELECT
    ((SELECT COUNT(*) FROM latest_answers) = 9) AS completed,
    (SELECT profile_key FROM dominant_profile) AS perfil,
    (SELECT profile_key FROM secondary_profile) AS perfil_secundario,
    COALESCE(
      (
        SELECT array_agg(affinity_key ORDER BY score DESC, ord ASC)
        FROM affinity_scores
        WHERE score > 0
      ),
      ARRAY[]::text[]
    ) AS afinidades,
    COALESCE(
      (
        SELECT array_agg(mentor_label ORDER BY score DESC, ord ASC)
        FROM (
          SELECT mentor_label, score, ord
          FROM mentor_ranked
          LIMIT 3
        ) top_mentors
      ),
      ARRAY[]::text[]
    ) AS mentores,
    (SELECT mentor_label FROM mentor_ranked LIMIT 1) AS mentor,
    (SELECT payload FROM score_json) AS scores
  INTO
    v_completed,
    v_perfil,
    v_perfil_secundario,
    v_afinidades,
    v_mentores,
    v_mentor,
    v_scores;

  IF NOT COALESCE(v_completed, false) OR v_perfil IS NULL THEN
    UPDATE public.users
    SET
      onboarding_completo = false,
      perfil = NULL,
      perfil_secundario = NULL,
      mentor = NULL,
      afinidades = ARRAY[]::text[],
      mentores_recomendados = ARRAY[]::text[],
      insight_scores = NULL,
      insight_at = NULL,
      updated_at = now()
    WHERE id = p_user_id;
    RETURN;
  END IF;

  UPDATE public.users
  SET
    onboarding_completo = true,
    perfil = v_perfil,
    perfil_secundario = v_perfil_secundario,
    mentor = COALESCE(v_mentor, 'Mentalidade e Crescimento'),
    afinidades = COALESCE(v_afinidades, ARRAY[]::text[]),
    mentores_recomendados = CASE
      WHEN COALESCE(array_length(v_mentores, 1), 0) > 0 THEN v_mentores
      ELSE ARRAY[COALESCE(v_mentor, 'Mentalidade e Crescimento')]::text[]
    END,
    insight_scores = v_scores,
    insight_at = now(),
    updated_at = now()
  WHERE id = p_user_id;
END;
$$;

DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT id
    FROM public.users
    WHERE onboarding_completo = true
       OR perfil IS NOT NULL
       OR perfil_secundario IS NOT NULL
       OR mentor IS NOT NULL
       OR EXISTS (
         SELECT 1
         FROM public.respostas rp
         WHERE rp.user_id = public.users.id
       )
  LOOP
    PERFORM public.recompute_mirrorly_insight_for_user(r.id);
  END LOOP;
END;
$$;