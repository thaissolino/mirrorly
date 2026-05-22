
-- Ressincronização isolada do perfil 76a20bd3-5c6d-4056-9eb3-f438d4172f96
-- (Alicia Pereira / aliceegiovanadepapsi@gmail.com)
-- Não altera estruturas globais; apenas reexecuta as funções oficiais
-- de recompute para garantir que progresso + ranking refletem as 23
-- respostas reais armazenadas.
SELECT public.recompute_mirrorly_insight_for_user('76a20bd3-5c6d-4056-9eb3-f438d4172f96');
SELECT public.recalc_user_progresso('76a20bd3-5c6d-4056-9eb3-f438d4172f96');
SELECT public.recalc_user_mentor_rankings('76a20bd3-5c6d-4056-9eb3-f438d4172f96');
