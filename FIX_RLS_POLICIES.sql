-- Script pour corriger les Row Level Security (RLS) policies
-- Exécutez ce script dans Supabase SQL Editor

-- 1. Vérifier si la table profiles existe
SELECT EXISTS (
  SELECT FROM information_schema.tables 
  WHERE table_schema = 'public' 
  AND table_name = 'profiles'
);

-- 2. Voir les policies actuelles
SELECT * FROM pg_policies WHERE tablename = 'profiles';

-- 3. Supprimer les anciennes policies (si elles existent)
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can insert own profile" ON profiles;

-- 4. Créer les nouvelles policies (plus permissives pour le debug)
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- 5. Vérifier que RLS est activé
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- 6. Vérifier votre profil existe
SELECT * FROM profiles WHERE id = auth.uid();

-- 7. Si votre profil n'existe pas, le créer manuellement
-- Remplacez 'votre-email@example.com' par votre vrai email
-- INSERT INTO profiles (id, email, license_type, is_admin)
-- VALUES (auth.uid(), 'yannoel94@gmail.com', 'pro', true)
-- ON CONFLICT (id) DO NOTHING;
