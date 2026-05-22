-- Replace broad public SELECT policy with one that restricts listing to own folder.
-- Public URLs still work because the bucket itself is public (served via CDN).
DROP POLICY IF EXISTS "Avatar images are publicly accessible" ON storage.objects;

CREATE POLICY "Users can list their own avatars"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'avatars'
  AND auth.uid()::text = (storage.foldername(name))[1]
);