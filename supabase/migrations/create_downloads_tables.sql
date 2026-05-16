-- Create downloads system for community content
-- Tables: downloads, download_categories, download_likes, download_comments

-- Download categories enum
CREATE TYPE download_category AS ENUM ('page', 'iconpack', 'plugin');

-- Downloads table
CREATE TABLE downloads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category download_category NOT NULL,
  author_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  file_url TEXT NOT NULL,
  file_size BIGINT NOT NULL, -- in bytes
  thumbnail_url TEXT,
  version TEXT DEFAULT '1.0.0',
  downloads_count INTEGER DEFAULT 0,
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Download likes
CREATE TABLE download_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  download_id UUID REFERENCES downloads(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(download_id, user_id)
);

-- Download comments
CREATE TABLE download_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  download_id UUID REFERENCES downloads(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE downloads ENABLE ROW LEVEL SECURITY;
ALTER TABLE download_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE download_comments ENABLE ROW LEVEL SECURITY;

-- RLS Policies for downloads
CREATE POLICY "Anyone can view downloads"
ON downloads FOR SELECT
TO authenticated, anon
USING (true);

CREATE POLICY "Authenticated users can create downloads"
ON downloads FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = author_id);

CREATE POLICY "Authors can update their downloads"
ON downloads FOR UPDATE
TO authenticated
USING (auth.uid() = author_id);

CREATE POLICY "Authors and admins can delete downloads"
ON downloads FOR DELETE
TO authenticated
USING (
  auth.uid() = author_id 
  OR 
  (auth.jwt() ->> 'email') = 'yannoel94@gmail.com'
);

-- RLS Policies for likes
CREATE POLICY "Anyone can view likes"
ON download_likes FOR SELECT
TO authenticated, anon
USING (true);

CREATE POLICY "Authenticated users can like"
ON download_likes FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unlike their own likes"
ON download_likes FOR DELETE
TO authenticated
USING (auth.uid() = user_id);

-- RLS Policies for comments
CREATE POLICY "Anyone can view comments"
ON download_comments FOR SELECT
TO authenticated, anon
USING (true);

CREATE POLICY "Authenticated users can comment"
ON download_comments FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their comments"
ON download_comments FOR UPDATE
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Users and admins can delete comments"
ON download_comments FOR DELETE
TO authenticated
USING (
  auth.uid() = user_id 
  OR 
  (auth.jwt() ->> 'email') = 'yannoel94@gmail.com'
);

-- Indexes for performance
CREATE INDEX idx_downloads_category ON downloads(category);
CREATE INDEX idx_downloads_author ON downloads(author_id);
CREATE INDEX idx_downloads_created ON downloads(created_at DESC);
CREATE INDEX idx_download_likes_download ON download_likes(download_id);
CREATE INDEX idx_download_comments_download ON download_comments(download_id);

-- Function to increment download count
CREATE OR REPLACE FUNCTION increment_download_count(download_uuid UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE downloads
  SET downloads_count = downloads_count + 1
  WHERE id = download_uuid;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Function to update likes count
CREATE OR REPLACE FUNCTION update_likes_count()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE downloads
    SET likes_count = likes_count + 1
    WHERE id = NEW.download_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE downloads
    SET likes_count = likes_count - 1
    WHERE id = OLD.download_id;
  END IF;
  RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update likes count
CREATE TRIGGER update_download_likes_count
AFTER INSERT OR DELETE ON download_likes
FOR EACH ROW EXECUTE FUNCTION update_likes_count();

-- Storage bucket for downloads
INSERT INTO storage.buckets (id, name, public)
VALUES ('downloads', 'downloads', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies
CREATE POLICY "Anyone can view download files"
ON storage.objects FOR SELECT
TO authenticated, anon
USING (bucket_id = 'downloads');

CREATE POLICY "Authenticated users can upload files"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'downloads');

CREATE POLICY "Users can update their own files"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'downloads' AND auth.uid()::text = (storage.foldername(name))[1]);

CREATE POLICY "Users can delete their own files"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'downloads' AND auth.uid()::text = (storage.foldername(name))[1]);
