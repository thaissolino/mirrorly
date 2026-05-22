-- 1) Renomear mentor em todas as tabelas
DO $$
DECLARE
  old_name CONSTANT text := 'Batalha Espiritual';
  new_name CONSTANT text := 'Fé, Propósito e Direção Espiritual';
BEGIN
  -- users.mentor
  UPDATE public.users SET mentor = new_name WHERE mentor = old_name;

  -- respostas.mentor
  UPDATE public.respostas SET mentor = new_name WHERE mentor = old_name;

  -- contexto_usuario.mentor_ativo
  UPDATE public.contexto_usuario SET mentor_ativo = new_name WHERE mentor_ativo = old_name;

  -- user_mentor_rankings.mentor_label
  -- Pode haver conflito se já existir linha com new_name para o mesmo user.
  -- Resolve mesclando: deletar a antiga se a nova existir; senão renomear.
  DELETE FROM public.user_mentor_rankings r_old
  USING public.user_mentor_rankings r_new
  WHERE r_old.user_id = r_new.user_id
    AND r_old.mentor_label = old_name
    AND r_new.mentor_label = new_name;

  UPDATE public.user_mentor_rankings
     SET mentor_label = new_name
   WHERE mentor_label = old_name;
END $$;

-- 2) Recálculo retroativo de progresso e rankings (apenas usuários auth válidos)
DO $$
DECLARE
  u RECORD;
BEGIN
  FOR u IN
    SELECT pu.id
    FROM public.users pu
    INNER JOIN auth.users au ON au.id = pu.id
  LOOP
    PERFORM public.recalc_user_progresso(u.id);
    PERFORM public.recalc_user_mentor_rankings(u.id);
  END LOOP;
END $$;