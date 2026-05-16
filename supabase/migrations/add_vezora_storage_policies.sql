-- Add explicit RLS policies for the "vezora" storage bucket.
-- This script is additive and safe to run even if other storage policies exist.

INSERT INTO storage.buckets (id, name, public)
VALUES ('vezora', 'vezora', true)
ON CONFLICT (id) DO UPDATE
SET public = EXCLUDED.public;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname = 'Anyone can view vezora files'
  ) THEN
    CREATE POLICY "Anyone can view vezora files"
    ON storage.objects FOR SELECT
    TO authenticated, anon
    USING (bucket_id = 'vezora');
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname = 'Authenticated users can upload to vezora'
  ) THEN
    CREATE POLICY "Authenticated users can upload to vezora"
    ON storage.objects FOR INSERT
    TO authenticated
    WITH CHECK (bucket_id = 'vezora');
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname = 'Users can update own vezora files'
  ) THEN
    CREATE POLICY "Users can update own vezora files"
    ON storage.objects FOR UPDATE
    TO authenticated
    USING (
      bucket_id = 'vezora'
      AND auth.uid()::text = (storage.foldername(name))[1]
    );
  END IF;
END
$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname = 'Users can delete own vezora files'
  ) THEN
    CREATE POLICY "Users can delete own vezora files"
    ON storage.objects FOR DELETE
    TO authenticated
    USING (
      bucket_id = 'vezora'
      AND auth.uid()::text = (storage.foldername(name))[1]
    );
  END IF;
END
$$;
