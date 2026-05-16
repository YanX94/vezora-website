-- Add username field to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS username TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS avatar_style TEXT DEFAULT 'avataaars';

-- Create index for username lookups
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);

-- Update existing profiles to have a default username based on email
UPDATE profiles
SET username = SPLIT_PART(email, '@', 1)
WHERE username IS NULL;

-- Make username required for new profiles
ALTER TABLE profiles
ALTER COLUMN username SET NOT NULL;

COMMENT ON COLUMN profiles.username IS 'Unique username for the user';
COMMENT ON COLUMN profiles.avatar_style IS 'DiceBear avatar style (avataaars, bottts, personas, etc.)';
