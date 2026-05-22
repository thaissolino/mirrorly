-- Remove permissive SELECT policy that exposes emails and other sensitive
-- fields of all users to any authenticated user. Public ranking display uses
-- the dedicated `users_public` view + `public_rankings` view, which expose
-- only id/nome/foto_url. Users continue to see their own full profile via
-- the existing "Users can view own profile" policy.
DROP POLICY IF EXISTS "Authenticated can view public profile fields via view" ON public.users;
DROP POLICY IF EXISTS "Authenticated can view public profile fields" ON public.users;