-- Revogar EXECUTE das funções de trigger (continuam ativas via triggers internas)
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.trg_respostas_sync_progresso() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.trg_respostas_sync_rankings() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.trg_users_sync_rankings() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.update_updated_at_column() FROM PUBLIC, anon, authenticated;

-- Remover política duplicada de UPDATE em users (já coberta por "Allow users update own data")
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
