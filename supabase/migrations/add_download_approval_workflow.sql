-- Add approval workflow for community downloads
-- Status flow: pending -> approved | rejected

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_type
    WHERE typname = 'download_approval_status'
  ) THEN
    CREATE TYPE download_approval_status AS ENUM ('pending', 'approved', 'rejected');
  END IF;
END
$$;

ALTER TABLE downloads
  ADD COLUMN IF NOT EXISTS approval_status download_approval_status NOT NULL DEFAULT 'pending',
  ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS file_format TEXT NOT NULL DEFAULT 'bin',
  ADD COLUMN IF NOT EXISTS file_name TEXT NOT NULL DEFAULT '';

-- Keep existing community uploads visible after rollout
UPDATE downloads
SET approval_status = 'approved'
WHERE approval_status = 'pending';

CREATE INDEX IF NOT EXISTS idx_downloads_approval_status ON downloads(approval_status);
CREATE INDEX IF NOT EXISTS idx_downloads_status_category ON downloads(approval_status, category);

-- Replace downloads policies with approval-aware versions
DROP POLICY IF EXISTS "Anyone can view downloads" ON downloads;
DROP POLICY IF EXISTS "Authenticated users can create downloads" ON downloads;
DROP POLICY IF EXISTS "Authors can update their downloads" ON downloads;
DROP POLICY IF EXISTS "Authors and admins can delete downloads" ON downloads;

CREATE POLICY "Approved downloads are public, authors/admin can see all"
ON downloads FOR SELECT
TO authenticated, anon
USING (
  approval_status = 'approved'
  OR auth.uid() = author_id
  OR (auth.jwt() ->> 'email') = 'yannoel94@gmail.com'
);

CREATE POLICY "Authenticated users can submit downloads"
ON downloads FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = author_id
  AND approval_status = 'pending'
  AND approved_by IS NULL
  AND approved_at IS NULL
);

CREATE POLICY "Authors and admins can update downloads"
ON downloads FOR UPDATE
TO authenticated
USING (
  auth.uid() = author_id
  OR (auth.jwt() ->> 'email') = 'yannoel94@gmail.com'
)
WITH CHECK (
  auth.uid() = author_id
  OR (auth.jwt() ->> 'email') = 'yannoel94@gmail.com'
);

CREATE POLICY "Authors and admins can delete downloads"
ON downloads FOR DELETE
TO authenticated
USING (
  auth.uid() = author_id
  OR (auth.jwt() ->> 'email') = 'yannoel94@gmail.com'
);

-- Prevent non-admin users from tampering with moderation fields
CREATE OR REPLACE FUNCTION lock_download_moderation_fields()
RETURNS TRIGGER AS $$
DECLARE
  is_admin BOOLEAN;
  is_service_role BOOLEAN;
BEGIN
  is_admin := (auth.jwt() ->> 'email') = 'yannoel94@gmail.com';
  is_service_role := auth.role() = 'service_role';

  IF NOT is_admin AND NOT is_service_role THEN
    IF TG_OP = 'INSERT' THEN
      NEW.approval_status := 'pending';
      NEW.approved_by := NULL;
      NEW.approved_at := NULL;
      NEW.rejection_reason := NULL;
    ELSE
      NEW.approval_status := OLD.approval_status;
      NEW.approved_by := OLD.approved_by;
      NEW.approved_at := OLD.approved_at;
      NEW.rejection_reason := OLD.rejection_reason;
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_lock_download_moderation_fields ON downloads;
CREATE TRIGGER trg_lock_download_moderation_fields
BEFORE INSERT OR UPDATE ON downloads
FOR EACH ROW
EXECUTE FUNCTION lock_download_moderation_fields();
