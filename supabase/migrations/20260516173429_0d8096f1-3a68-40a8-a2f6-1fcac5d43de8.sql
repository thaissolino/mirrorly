
-- Free the email of orphan profile rows (no matching auth user) so Google OAuth re-signup works
UPDATE public.users
   SET email = '__orphan__' || id::text || '@invalid.local',
       updated_at = now()
 WHERE id NOT IN (SELECT id FROM auth.users)
   AND email IS NOT NULL
   AND email NOT LIKE '__orphan__%';

-- Make handle_new_user robust to email conflicts
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- If an existing public.users row already has this email (orphan from a
  -- previous auth user), free its email so the INSERT below doesn't 500.
  UPDATE public.users
     SET email = '__orphan__' || id::text || '@invalid.local',
         updated_at = now()
   WHERE email = NEW.email
     AND id <> NEW.id;

  INSERT INTO public.users (id, email, nome, foto_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      split_part(COALESCE(NEW.email, ''), '@', 1)
    ),
    NEW.raw_user_meta_data->>'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.progresso (user_id, total_respostas, nivel_consciencia)
  VALUES (NEW.id, 0, 12)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$function$;
