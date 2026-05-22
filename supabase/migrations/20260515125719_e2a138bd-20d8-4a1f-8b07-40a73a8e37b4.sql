
-- Desabilita temporariamente a trigger de validação para permitir renomear perfis legados
ALTER TABLE public.users DISABLE TRIGGER USER;

-- 1. Atualiza validação para os NOVOS nomes oficiais
CREATE OR REPLACE FUNCTION public.is_valid_mirrorly_profile(p_profile text)
RETURNS boolean
LANGUAGE sql
IMMUTABLE
SET search_path TO 'public'
AS $function$
  SELECT p_profile IS NULL OR p_profile = ANY (
    ARRAY[
      'Preparador Eterno','Pensador em Loop','Espelho Externo','Motor Acelerado',
      'Arquiteto do Controle','Voz que Cala','Vulcão Interno','Potencial Represado'
    ]::text[]
  );
$function$;

-- 2. Renomeia perfis antigos
UPDATE public.users SET perfil = CASE perfil
  WHEN 'Evitador Estratégico'    THEN 'Preparador Eterno'
  WHEN 'Analítico Excessivo'     THEN 'Pensador em Loop'
  WHEN 'Dependente de Validação' THEN 'Espelho Externo'
  WHEN 'Executor Compulsivo'     THEN 'Motor Acelerado'
  WHEN 'Controlador Silencioso'  THEN 'Arquiteto do Controle'
  WHEN 'Inseguro Silencioso'     THEN 'Voz que Cala'
  WHEN 'Emocionalmente Reativo'  THEN 'Vulcão Interno'
  WHEN 'Visionário sem Execução' THEN 'Potencial Represado'
  ELSE perfil
END
WHERE perfil IN ('Evitador Estratégico','Analítico Excessivo','Dependente de Validação','Executor Compulsivo','Controlador Silencioso','Inseguro Silencioso','Emocionalmente Reativo','Visionário sem Execução');

UPDATE public.users SET perfil_secundario = CASE perfil_secundario
  WHEN 'Evitador Estratégico'    THEN 'Preparador Eterno'
  WHEN 'Analítico Excessivo'     THEN 'Pensador em Loop'
  WHEN 'Dependente de Validação' THEN 'Espelho Externo'
  WHEN 'Executor Compulsivo'     THEN 'Motor Acelerado'
  WHEN 'Controlador Silencioso'  THEN 'Arquiteto do Controle'
  WHEN 'Inseguro Silencioso'     THEN 'Voz que Cala'
  WHEN 'Emocionalmente Reativo'  THEN 'Vulcão Interno'
  WHEN 'Visionário sem Execução' THEN 'Potencial Represado'
  ELSE perfil_secundario
END
WHERE perfil_secundario IN ('Evitador Estratégico','Analítico Excessivo','Dependente de Validação','Executor Compulsivo','Controlador Silencioso','Inseguro Silencioso','Emocionalmente Reativo','Visionário sem Execução');

-- Atualiza chaves do insight_scores (jsonb)
UPDATE public.users
SET insight_scores = (
  SELECT jsonb_object_agg(
    CASE key
      WHEN 'Evitador Estratégico'    THEN 'Preparador Eterno'
      WHEN 'Analítico Excessivo'     THEN 'Pensador em Loop'
      WHEN 'Dependente de Validação' THEN 'Espelho Externo'
      WHEN 'Executor Compulsivo'     THEN 'Motor Acelerado'
      WHEN 'Controlador Silencioso'  THEN 'Arquiteto do Controle'
      WHEN 'Inseguro Silencioso'     THEN 'Voz que Cala'
      WHEN 'Emocionalmente Reativo'  THEN 'Vulcão Interno'
      WHEN 'Visionário sem Execução' THEN 'Potencial Represado'
      ELSE key
    END, value)
  FROM jsonb_each(insight_scores)
)
WHERE insight_scores IS NOT NULL;

-- Reabilita triggers
ALTER TABLE public.users ENABLE TRIGGER USER;

-- 3. Recompute do insight com 12 perguntas + novo score map
CREATE OR REPLACE FUNCTION public.recompute_mirrorly_insight_for_user(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_completed boolean := false;
  v_perfil text;
  v_perfil_secundario text;
  v_afinidades text[] := ARRAY[]::text[];
  v_mentores text[] := ARRAY[]::text[];
  v_mentor text;
  v_scores jsonb;
BEGIN
  IF p_user_id IS NULL THEN RETURN; END IF;

  WITH official_questions(question_text) AS (
    VALUES
      ($q$Quando você precisa decidir algo importante, o que de fato acontece? Não o que deveria acontecer. O que realmente acontece.$q$),
      ($q$Qual é a desculpa que você usa com mais frequência — mesmo sem perceber?$q$),
      ($q$Quando a vida sai do roteiro que você planejou, o que você faz primeiro?$q$),
      ($q$Quando alguém te critica, o que de verdade acontece por dentro?$q$),
      ($q$Qual dessas frases te incomoda mais — porque soa verdadeira?$q$),
      ($q$Se você fosse completamente honesto sobre sua carreira hoje, o que diria?$q$),
      ($q$Nos seus relacionamentos, qual padrão você reconhece em você?$q$),
      ($q$O que você mais quer construir — e ainda não está construindo?$q$),
      ($q$Qual dessas verdades dói mais porque você sabe que é sua?$q$),
      ($q$Quando pensa em propósito, o que você sente? Não o que você acha que deveria sentir. O que aparece de verdade.$q$),
      ($q$Quando você olha para suas metas, o que de fato enxerga?$q$),
      ($q$Se o seu maior obstáculo tivesse nome, qual seria?$q$)
  ),
  latest_answers AS (
    SELECT DISTINCT ON (r.pergunta) r.pergunta, r.resposta, r.created_at
    FROM public.respostas r
    JOIN official_questions oq ON oq.question_text = r.pergunta
    WHERE r.user_id = p_user_id
    ORDER BY r.pergunta, r.created_at DESC
  ),
  score_map(question_text, answer_text, score_key, score_value) AS (
    VALUES
      ($q$Quando você precisa decidir algo importante, o que de fato acontece? Não o que deveria acontecer. O que realmente acontece.$q$, $q$Fico girando em volta da decisão até que ela perca o prazo ou alguém decida por mim.$q$, 'Pensador em Loop', 2::numeric),
      ($q$Quando você precisa decidir algo importante, o que de fato acontece? Não o que deveria acontecer. O que realmente acontece.$q$, $q$Fico girando em volta da decisão até que ela perca o prazo ou alguém decida por mim.$q$, 'Preparador Eterno', 1::numeric),
      ($q$Quando você precisa decidir algo importante, o que de fato acontece? Não o que deveria acontecer. O que realmente acontece.$q$, $q$Decido rápido. Pensar demais me parece perda de tempo.$q$, 'Motor Acelerado', 2::numeric),
      ($q$Quando você precisa decidir algo importante, o que de fato acontece? Não o que deveria acontecer. O que realmente acontece.$q$, $q$Decido rápido. Pensar demais me parece perda de tempo.$q$, 'Vulcão Interno', 1::numeric),
      ($q$Quando você precisa decidir algo importante, o que de fato acontece? Não o que deveria acontecer. O que realmente acontece.$q$, $q$Preciso ouvir alguém antes. Decidir sozinho me deixa inseguro.$q$, 'Espelho Externo', 2::numeric),
      ($q$Quando você precisa decidir algo importante, o que de fato acontece? Não o que deveria acontecer. O que realmente acontece.$q$, $q$Preciso ouvir alguém antes. Decidir sozinho me deixa inseguro.$q$, 'Voz que Cala', 1::numeric),
      ($q$Qual é a desculpa que você usa com mais frequência — mesmo sem perceber?$q$, $q$"Ainda não é o momento certo." E o momento nunca chega.$q$, 'Preparador Eterno', 2::numeric),
      ($q$Qual é a desculpa que você usa com mais frequência — mesmo sem perceber?$q$, $q$"Ainda não é o momento certo." E o momento nunca chega.$q$, 'Potencial Represado', 1::numeric),
      ($q$Qual é a desculpa que você usa com mais frequência — mesmo sem perceber?$q$, $q$"Preciso entender melhor antes de agir." E o pensamento nunca para.$q$, 'Pensador em Loop', 2::numeric),
      ($q$Qual é a desculpa que você usa com mais frequência — mesmo sem perceber?$q$, $q$"Preciso entender melhor antes de agir." E o pensamento nunca para.$q$, 'Potencial Represado', 1::numeric),
      ($q$Qual é a desculpa que você usa com mais frequência — mesmo sem perceber?$q$, $q$"E se der errado?" E o medo decide antes de você.$q$, 'Voz que Cala', 2::numeric),
      ($q$Qual é a desculpa que você usa com mais frequência — mesmo sem perceber?$q$, $q$"E se der errado?" E o medo decide antes de você.$q$, 'Arquiteto do Controle', 1::numeric),
      ($q$Quando a vida sai do roteiro que você planejou, o que você faz primeiro?$q$, $q$Começo a reorganizar tudo imediatamente. O caos me incomoda demais.$q$, 'Arquiteto do Controle', 2::numeric),
      ($q$Quando a vida sai do roteiro que você planejou, o que você faz primeiro?$q$, $q$Começo a reorganizar tudo imediatamente. O caos me incomoda demais.$q$, 'Motor Acelerado', 1::numeric),
      ($q$Quando a vida sai do roteiro que você planejou, o que você faz primeiro?$q$, $q$Empurro com a barriga. Lidar agora é difícil demais.$q$, 'Preparador Eterno', 2::numeric),
      ($q$Quando a vida sai do roteiro que você planejou, o que você faz primeiro?$q$, $q$Empurro com a barriga. Lidar agora é difícil demais.$q$, 'Voz que Cala', 1::numeric),
      ($q$Quando a vida sai do roteiro que você planejou, o que você faz primeiro?$q$, $q$Reajo antes de pensar. A emoção chega antes do raciocínio.$q$, 'Vulcão Interno', 2::numeric),
      ($q$Quando a vida sai do roteiro que você planejou, o que você faz primeiro?$q$, $q$Reajo antes de pensar. A emoção chega antes do raciocínio.$q$, 'Espelho Externo', 1::numeric),
      ($q$Quando alguém te critica, o que de verdade acontece por dentro?$q$, $q$Analiso tanto a crítica que ela vira um problema novo na minha cabeça.$q$, 'Pensador em Loop', 2::numeric),
      ($q$Quando alguém te critica, o que de verdade acontece por dentro?$q$, $q$Analiso tanto a crítica que ela vira um problema novo na minha cabeça.$q$, 'Arquiteto do Controle', 1::numeric),
      ($q$Quando alguém te critica, o que de verdade acontece por dentro?$q$, $q$Me afeta mais do que eu mostro. Finjo que não ligou, mas fica.$q$, 'Vulcão Interno', 2::numeric),
      ($q$Quando alguém te critica, o que de verdade acontece por dentro?$q$, $q$Me afeta mais do que eu mostro. Finjo que não ligou, mas fica.$q$, 'Voz que Cala', 1::numeric),
      ($q$Quando alguém te critica, o que de verdade acontece por dentro?$q$, $q$Fico preocupado com o que a pessoa está pensando de mim agora.$q$, 'Espelho Externo', 2::numeric),
      ($q$Quando alguém te critica, o que de verdade acontece por dentro?$q$, $q$Fico preocupado com o que a pessoa está pensando de mim agora.$q$, 'Voz que Cala', 1::numeric),
      ($q$Qual dessas frases te incomoda mais — porque soa verdadeira?$q$, $q$"Você ganha dinheiro, mas não constrói nada de verdade."$q$, 'Afinidade Financeira', 2::numeric),
      ($q$Qual dessas frases te incomoda mais — porque soa verdadeira?$q$, $q$"Você ganha dinheiro, mas não constrói nada de verdade."$q$, 'Motor Acelerado', 1::numeric),
      ($q$Qual dessas frases te incomoda mais — porque soa verdadeira?$q$, $q$"Você sabe o que quer, mas age como se não soubesse."$q$, 'Potencial Represado', 2::numeric),
      ($q$Qual dessas frases te incomoda mais — porque soa verdadeira?$q$, $q$"Você sabe o que quer, mas age como se não soubesse."$q$, 'Preparador Eterno', 1::numeric),
      ($q$Qual dessas frases te incomoda mais — porque soa verdadeira?$q$, $q$"Você cuida de todo mundo menos de si mesmo."$q$, 'Vulcão Interno', 2::numeric),
      ($q$Qual dessas frases te incomoda mais — porque soa verdadeira?$q$, $q$"Você cuida de todo mundo menos de si mesmo."$q$, 'Espelho Externo', 1::numeric),
      ($q$Se você fosse completamente honesto sobre sua carreira hoje, o que diria?$q$, $q$Quero construir algo meu. Trabalhar pra outro nunca foi o meu lugar.$q$, 'Afinidade Empreendedora', 2::numeric),
      ($q$Se você fosse completamente honesto sobre sua carreira hoje, o que diria?$q$, $q$Quero construir algo meu. Trabalhar pra outro nunca foi o meu lugar.$q$, 'Potencial Represado', 1::numeric),
      ($q$Se você fosse completamente honesto sobre sua carreira hoje, o que diria?$q$, $q$Estou crescendo, mas sinto que poderia estar indo muito mais rápido.$q$, 'Motor Acelerado', 2::numeric),
      ($q$Se você fosse completamente honesto sobre sua carreira hoje, o que diria?$q$, $q$Estou crescendo, mas sinto que poderia estar indo muito mais rápido.$q$, 'Arquiteto do Controle', 1::numeric),
      ($q$Se você fosse completamente honesto sobre sua carreira hoje, o que diria?$q$, $q$Ainda estou descobrindo o que quero. E isso me pesa.$q$, 'Preparador Eterno', 2::numeric),
      ($q$Se você fosse completamente honesto sobre sua carreira hoje, o que diria?$q$, $q$Ainda estou descobrindo o que quero. E isso me pesa.$q$, 'Voz que Cala', 1::numeric),
      ($q$Nos seus relacionamentos, qual padrão você reconhece em você?$q$, $q$Prefiro resolver tudo sozinho. Depender de alguém me deixa exposto.$q$, 'Arquiteto do Controle', 2::numeric),
      ($q$Nos seus relacionamentos, qual padrão você reconhece em você?$q$, $q$Prefiro resolver tudo sozinho. Depender de alguém me deixa exposto.$q$, 'Voz que Cala', 1::numeric),
      ($q$Nos seus relacionamentos, qual padrão você reconhece em você?$q$, $q$Me perco nos outros. Às vezes não sei onde termino e onde o outro começa.$q$, 'Espelho Externo', 2::numeric),
      ($q$Nos seus relacionamentos, qual padrão você reconhece em você?$q$, $q$Me perco nos outros. Às vezes não sei onde termino e onde o outro começa.$q$, 'Vulcão Interno', 1::numeric),
      ($q$Nos seus relacionamentos, qual padrão você reconhece em você?$q$, $q$Me sinto incompreendido com frequência. Como se ninguém realmente me visse.$q$, 'Voz que Cala', 2::numeric),
      ($q$Nos seus relacionamentos, qual padrão você reconhece em você?$q$, $q$Me sinto incompreendido com frequência. Como se ninguém realmente me visse.$q$, 'Preparador Eterno', 1::numeric),
      ($q$O que você mais quer construir — e ainda não está construindo?$q$, $q$Patrimônio real. Quero parar de trocar tempo por dinheiro.$q$, 'Afinidade Financeira', 2::numeric),
      ($q$O que você mais quer construir — e ainda não está construindo?$q$, $q$Patrimônio real. Quero parar de trocar tempo por dinheiro.$q$, 'Afinidade Empreendedora', 1::numeric),
      ($q$O que você mais quer construir — e ainda não está construindo?$q$, $q$Uma vida com propósito. Que quando eu olhar pra trás, faça sentido.$q$, 'Afinidade Espiritual', 2::numeric),
      ($q$O que você mais quer construir — e ainda não está construindo?$q$, $q$Uma vida com propósito. Que quando eu olhar pra trás, faça sentido.$q$, 'Potencial Represado', 1::numeric),
      ($q$O que você mais quer construir — e ainda não está construindo?$q$, $q$Paz. Clareza. Parar de carregar tanto.$q$, 'Arquiteto do Controle', 2::numeric),
      ($q$O que você mais quer construir — e ainda não está construindo?$q$, $q$Paz. Clareza. Parar de carregar tanto.$q$, 'Voz que Cala', 1::numeric),
      ($q$Qual dessas verdades dói mais porque você sabe que é sua?$q$, $q$"Você tem tudo pra ir. E fica parado."$q$, 'Potencial Represado', 3::numeric),
      ($q$Qual dessas verdades dói mais porque você sabe que é sua?$q$, $q$"Você produz sem parar, mas não sabe por quê."$q$, 'Motor Acelerado', 2::numeric),
      ($q$Qual dessas verdades dói mais porque você sabe que é sua?$q$, $q$"Você produz sem parar, mas não sabe por quê."$q$, 'Arquiteto do Controle', 1::numeric),
      ($q$Qual dessas verdades dói mais porque você sabe que é sua?$q$, $q$"Você carrega algo que nunca contou pra ninguém."$q$, 'Voz que Cala', 2::numeric),
      ($q$Qual dessas verdades dói mais porque você sabe que é sua?$q$, $q$"Você carrega algo que nunca contou pra ninguém."$q$, 'Preparador Eterno', 1::numeric),
      ($q$Quando pensa em propósito, o que você sente? Não o que você acha que deveria sentir. O que aparece de verdade.$q$, $q$Uma sensação de que existe algo maior me guiando — mas ainda não consigo ver com clareza.$q$, 'Afinidade Espiritual', 2::numeric),
      ($q$Quando pensa em propósito, o que você sente? Não o que você acha que deveria sentir. O que aparece de verdade.$q$, $q$Uma sensação de que existe algo maior me guiando — mas ainda não consigo ver com clareza.$q$, 'Potencial Represado', 1::numeric),
      ($q$Quando pensa em propósito, o que você sente? Não o que você acha que deveria sentir. O que aparece de verdade.$q$, $q$Prefiro construir do que esperar por sinal. Ação é minha resposta.$q$, 'Motor Acelerado', 1::numeric),
      ($q$Quando pensa em propósito, o que você sente? Não o que você acha que deveria sentir. O que aparece de verdade.$q$, $q$Prefiro construir do que esperar por sinal. Ação é minha resposta.$q$, 'Afinidade Empreendedora', 1::numeric),
      ($q$Quando pensa em propósito, o que você sente? Não o que você acha que deveria sentir. O que aparece de verdade.$q$, $q$Uma distância de quem eu queria ser. Como se eu tivesse me perdido no caminho.$q$, 'Voz que Cala', 2::numeric),
      ($q$Quando pensa em propósito, o que você sente? Não o que você acha que deveria sentir. O que aparece de verdade.$q$, $q$Uma distância de quem eu queria ser. Como se eu tivesse me perdido no caminho.$q$, 'Afinidade Espiritual', 1::numeric),
      ($q$Quando você olha para suas metas, o que de fato enxerga?$q$, $q$Uma lista de coisas que começam com energia e morrem no meio do caminho.$q$, 'Preparador Eterno', 2::numeric),
      ($q$Quando você olha para suas metas, o que de fato enxerga?$q$, $q$Uma lista de coisas que começam com energia e morrem no meio do caminho.$q$, 'Potencial Represado', 1::numeric),
      ($q$Quando você olha para suas metas, o que de fato enxerga?$q$, $q$Resultados. Mas nenhum descanso. A próxima meta já está esperando.$q$, 'Motor Acelerado', 2::numeric),
      ($q$Quando você olha para suas metas, o que de fato enxerga?$q$, $q$Resultados. Mas nenhum descanso. A próxima meta já está esperando.$q$, 'Arquiteto do Controle', 1::numeric),
      ($q$Quando você olha para suas metas, o que de fato enxerga?$q$, $q$Confusão. Não sei bem o que quero — e isso me paralisa.$q$, 'Pensador em Loop', 2::numeric),
      ($q$Quando você olha para suas metas, o que de fato enxerga?$q$, $q$Confusão. Não sei bem o que quero — e isso me paralisa.$q$, 'Voz que Cala', 1::numeric),
      ($q$Se o seu maior obstáculo tivesse nome, qual seria?$q$, $q$O julgamento dos outros — real ou imaginado.$q$, 'Espelho Externo', 2::numeric),
      ($q$Se o seu maior obstáculo tivesse nome, qual seria?$q$, $q$O julgamento dos outros — real ou imaginado.$q$, 'Voz que Cala', 1::numeric),
      ($q$Se o seu maior obstáculo tivesse nome, qual seria?$q$, $q$A falta de clareza sobre o que realmente quero.$q$, 'Potencial Represado', 2::numeric),
      ($q$Se o seu maior obstáculo tivesse nome, qual seria?$q$, $q$A falta de clareza sobre o que realmente quero.$q$, 'Pensador em Loop', 1::numeric),
      ($q$Se o seu maior obstáculo tivesse nome, qual seria?$q$, $q$Eu mesmo. Sempre fui eu o problema — e a solução.$q$, 'Preparador Eterno', 2::numeric),
      ($q$Se o seu maior obstáculo tivesse nome, qual seria?$q$, $q$Eu mesmo. Sempre fui eu o problema — e a solução.$q$, 'Vulcão Interno', 1::numeric)
  ),
  raw_scores AS (
    SELECT sm.score_key, SUM(sm.score_value) AS score
    FROM latest_answers la
    JOIN score_map sm ON sm.question_text = la.pergunta AND sm.answer_text = la.resposta
    GROUP BY sm.score_key
  ),
  profile_order(profile_key, ord) AS (
    VALUES ('Preparador Eterno',1),('Pensador em Loop',2),('Espelho Externo',3),('Motor Acelerado',4),
           ('Arquiteto do Controle',5),('Voz que Cala',6),('Vulcão Interno',7),('Potencial Represado',8)
  ),
  affinity_order(affinity_key, ord) AS (
    VALUES ('Afinidade Espiritual',1),('Afinidade Financeira',2),('Afinidade Empreendedora',3)
  ),
  mentor_order(mentor_label, ord) AS (
    VALUES ('Finanças e Investimentos',1),('Foco e Disciplina',2),('Clareza e Direção',3),('Autossabotagem',4),
           ('Vida Social',5),('Ansiedade e Controle Mental',6),('Carreira e Negócios',7),('Gestão e Liderança',8),
           ('Mentalidade e Crescimento',9),('Inteligência Emocional',10),('Fé, Propósito e Direção Espiritual',11),
           ('Empreendedorismo Cristão',12)
  ),
  profile_scores AS (
    SELECT po.profile_key, po.ord, COALESCE(rs.score, 0) AS score
    FROM profile_order po LEFT JOIN raw_scores rs ON rs.score_key = po.profile_key
  ),
  dominant_profile AS (
    SELECT profile_key, ord, score FROM profile_scores ORDER BY score DESC, ord ASC LIMIT 1
  ),
  secondary_profile AS (
    SELECT ps.profile_key, ps.ord, ps.score FROM profile_scores ps CROSS JOIN dominant_profile dp
    WHERE ps.profile_key <> dp.profile_key AND ps.score > 0 ORDER BY ps.score DESC, ps.ord ASC LIMIT 1
  ),
  affinity_scores AS (
    SELECT ao.affinity_key, ao.ord, COALESCE(rs.score, 0) AS score
    FROM affinity_order ao LEFT JOIN raw_scores rs ON rs.score_key = ao.affinity_key
  ),
  profile_to_mentor(profile_key, mentor_label, priority_index) AS (
    VALUES
      ('Preparador Eterno','Autossabotagem',1),('Preparador Eterno','Foco e Disciplina',2),('Preparador Eterno','Clareza e Direção',3),
      ('Pensador em Loop','Clareza e Direção',1),('Pensador em Loop','Foco e Disciplina',2),('Pensador em Loop','Mentalidade e Crescimento',3),
      ('Espelho Externo','Inteligência Emocional',1),('Espelho Externo','Mentalidade e Crescimento',2),('Espelho Externo','Vida Social',3),
      ('Motor Acelerado','Inteligência Emocional',1),('Motor Acelerado','Ansiedade e Controle Mental',2),('Motor Acelerado','Mentalidade e Crescimento',3),
      ('Arquiteto do Controle','Ansiedade e Controle Mental',1),('Arquiteto do Controle','Inteligência Emocional',2),('Arquiteto do Controle','Autossabotagem',3),
      ('Voz que Cala','Mentalidade e Crescimento',1),('Voz que Cala','Inteligência Emocional',2),('Voz que Cala','Clareza e Direção',3),
      ('Vulcão Interno','Inteligência Emocional',1),('Vulcão Interno','Ansiedade e Controle Mental',2),('Vulcão Interno','Autossabotagem',3),
      ('Potencial Represado','Foco e Disciplina',1),('Potencial Represado','Clareza e Direção',2),('Potencial Represado','Carreira e Negócios',3)
  ),
  affinity_to_mentor(affinity_key, mentor_label) AS (
    VALUES ('Afinidade Financeira','Finanças e Investimentos'),
           ('Afinidade Empreendedora','Carreira e Negócios'),
           ('Afinidade Espiritual','Fé, Propósito e Direção Espiritual')
  ),
  mentor_seed AS (
    SELECT ptm.mentor_label, ((4 - ptm.priority_index) * 3)::numeric AS score
    FROM dominant_profile dp JOIN profile_to_mentor ptm ON ptm.profile_key = dp.profile_key
  ),
  mentor_secondary AS (
    SELECT ptm.mentor_label, (4 - ptm.priority_index)::numeric AS score
    FROM secondary_profile sp JOIN profile_to_mentor ptm ON ptm.profile_key = sp.profile_key
  ),
  mentor_affinity AS (
    SELECT atm.mentor_label, (COALESCE(rs.score, 0) * 1.5)::numeric AS score
    FROM affinity_scores rs JOIN affinity_to_mentor atm ON atm.affinity_key = rs.affinity_key
    WHERE rs.score > 0
  ),
  mentor_special AS (
    SELECT 'Empreendedorismo Cristão'::text AS mentor_label, 4::numeric AS score
    WHERE COALESCE((SELECT score FROM affinity_scores WHERE affinity_key='Afinidade Espiritual'),0) >= 2
      AND COALESCE((SELECT score FROM affinity_scores WHERE affinity_key='Afinidade Empreendedora'),0) >= 2
  ),
  mentor_direct AS (
    SELECT rs.score_key AS mentor_label, (rs.score * 1.5)::numeric AS score
    FROM raw_scores rs
    WHERE rs.score_key NOT IN (
      'Preparador Eterno','Pensador em Loop','Espelho Externo','Motor Acelerado',
      'Arquiteto do Controle','Voz que Cala','Vulcão Interno','Potencial Represado',
      'Afinidade Espiritual','Afinidade Financeira','Afinidade Empreendedora','Fé e Propósito'
    )
  ),
  mentor_scores AS (
    SELECT mentor_label, SUM(score) AS score FROM (
      SELECT * FROM mentor_seed UNION ALL SELECT * FROM mentor_secondary UNION ALL
      SELECT * FROM mentor_affinity UNION ALL SELECT * FROM mentor_special UNION ALL
      SELECT * FROM mentor_direct
    ) s GROUP BY mentor_label
  ),
  mentor_ranked AS (
    SELECT ms.mentor_label, ms.score, mo.ord FROM mentor_scores ms
    JOIN mentor_order mo ON mo.mentor_label = ms.mentor_label
    WHERE ms.score > 0 ORDER BY ms.score DESC, mo.ord ASC
  ),
  score_json AS (SELECT jsonb_object_agg(score_key, score) AS payload FROM raw_scores)
  SELECT
    ((SELECT COUNT(*) FROM latest_answers) = 12),
    (SELECT profile_key FROM dominant_profile),
    (SELECT profile_key FROM secondary_profile),
    COALESCE((SELECT array_agg(affinity_key ORDER BY score DESC, ord ASC) FROM affinity_scores WHERE score > 0), ARRAY[]::text[]),
    COALESCE((SELECT array_agg(mentor_label ORDER BY score DESC, ord ASC) FROM (SELECT mentor_label, score, ord FROM mentor_ranked LIMIT 3) tm), ARRAY[]::text[]),
    (SELECT mentor_label FROM mentor_ranked LIMIT 1),
    (SELECT payload FROM score_json)
  INTO v_completed, v_perfil, v_perfil_secundario, v_afinidades, v_mentores, v_mentor, v_scores;

  IF NOT COALESCE(v_completed, false) OR v_perfil IS NULL THEN
    UPDATE public.users SET onboarding_completo=false, perfil=NULL, perfil_secundario=NULL,
      mentor=NULL, afinidades=ARRAY[]::text[], mentores_recomendados=ARRAY[]::text[],
      insight_scores=NULL, insight_at=NULL, updated_at=now() WHERE id=p_user_id;
    RETURN;
  END IF;

  UPDATE public.users SET onboarding_completo=true, perfil=v_perfil, perfil_secundario=v_perfil_secundario,
    mentor=COALESCE(v_mentor,'Mentalidade e Crescimento'),
    afinidades=COALESCE(v_afinidades, ARRAY[]::text[]),
    mentores_recomendados = CASE WHEN COALESCE(array_length(v_mentores,1),0) > 0 THEN v_mentores
                                 ELSE ARRAY[COALESCE(v_mentor,'Mentalidade e Crescimento')]::text[] END,
    insight_scores=v_scores, insight_at=now(), updated_at=now()
  WHERE id=p_user_id;
END;
$function$;
