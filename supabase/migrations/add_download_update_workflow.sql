-- Add workflow for author-submitted updates on existing downloads.
-- Goal:
-- - Keep approved version public while an update is under review.
-- - Let admins identify and moderate update submissions quickly.

ALTER TABLE downloads
  ADD COLUMN IF NOT EXISTS has_pending_update BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS pending_title TEXT,
  ADD COLUMN IF NOT EXISTS pending_description TEXT,
  ADD COLUMN IF NOT EXISTS pending_version TEXT,
  ADD COLUMN IF NOT EXISTS pending_file_url TEXT,
  ADD COLUMN IF NOT EXISTS pending_file_name TEXT,
  ADD COLUMN IF NOT EXISTS pending_file_format TEXT,
  ADD COLUMN IF NOT EXISTS pending_file_size BIGINT,
  ADD COLUMN IF NOT EXISTS pending_thumbnail_url TEXT,
  ADD COLUMN IF NOT EXISTS pending_change_notes TEXT,
  ADD COLUMN IF NOT EXISTS pending_submitted_at TIMESTAMPTZ;

UPDATE downloads
SET has_pending_update = false
WHERE has_pending_update IS NULL;

CREATE INDEX IF NOT EXISTS idx_downloads_has_pending_update
  ON downloads(has_pending_update);

CREATE INDEX IF NOT EXISTS idx_downloads_pending_submitted_at
  ON downloads(pending_submitted_at DESC);
