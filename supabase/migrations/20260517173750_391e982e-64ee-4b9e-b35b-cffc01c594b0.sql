-- contexto_usuario: change PK from (user_id) to (user_id, mentor_ativo)
-- so each user can have one row per mentor (independent threads per consciência).
ALTER TABLE public.contexto_usuario
  DROP CONSTRAINT IF EXISTS contexto_usuario_pkey;

-- The (user_id, mentor_ativo) unique constraint already exists; promote it
-- by adding a proper composite primary key. First drop the unique constraint
-- to avoid duplicate index, then add as PK.
ALTER TABLE public.contexto_usuario
  DROP CONSTRAINT IF EXISTS contexto_usuario_user_id_mentor_ativo_key;

ALTER TABLE public.contexto_usuario
  ADD CONSTRAINT contexto_usuario_pkey PRIMARY KEY (user_id, mentor_ativo);