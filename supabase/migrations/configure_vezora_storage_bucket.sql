-- Configure storage bucket used by community downloads
-- Supports both legacy bucket "downloads" and new bucket "vezora".

INSERT INTO storage.buckets (id, name, public)
VALUES ('vezora', 'vezora', true)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public;

-- Recreate policies to allow either bucket name during transition.
DROP POLICY IF EXISTS "Anyone can view download files" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload files" ON storage.objects;
DROP POLICY IF EXISTS "Users can update their own files" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their own files" ON storage.objects;

CREATE POLICY "Anyone can view download files"
ON storage.objects FOR SELECT
TO authenticated, anon
USING (bucket_id IN ('downloads', 'vezora'));

CREATE POLICY "Authenticated users can upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id IN ('downloads', 'vezora'));

CREATE POLICY "Users can update their own files"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id IN ('downloads', 'vezora')
  AND auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete their own files"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id IN ('downloads', 'vezora')
  AND auth.uid()::text = (storage.foldername(name))[1]
);
