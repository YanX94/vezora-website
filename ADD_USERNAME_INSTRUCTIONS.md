# Instructions pour ajouter le username et avatar

## 1. Exécuter la migration SQL dans Supabase

Va sur https://supabase.com/dashboard/project/oiyymcwiprwhrighvxop/editor et exécute ce SQL :

```sql
-- Add username and avatar_style fields to profiles table
ALTER TABLE profiles
ADD COLUMN IF NOT EXISTS username TEXT UNIQUE,
ADD COLUMN IF NOT EXISTS avatar_style TEXT DEFAULT 'avataaars';

-- Create index for username lookups
CREATE INDEX IF NOT EXISTS idx_profiles_username ON profiles(username);

-- Update existing profiles to have a default username based on email
UPDATE profiles
SET username = SPLIT_PART(email, '@', 1) || '_' || SUBSTRING(id::text, 1, 4)
WHERE username IS NULL;

-- Make username required for new profiles
ALTER TABLE profiles
ALTER COLUMN username SET NOT NULL;

COMMENT ON COLUMN profiles.username IS 'Unique username for the user';
COMMENT ON COLUMN profiles.avatar_style IS 'DiceBear avatar style (avataaars, bottts, personas, etc.)';
```

## 2. Redémarrer l'application

Après avoir exécuté la migration, redémarre l'app avec:
```powershell
.\start-all.ps1
```

## 3. Tester

1. Créer un nouveau compte avec un username
2. Vérifier que l'avatar s'affiche correctement
3. Vérifier que le username s'affiche dans le Dashboard
