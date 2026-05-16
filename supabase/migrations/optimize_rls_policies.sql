-- Optimize RLS policies to prevent timeouts and recursive queries
-- This fixes the intermittent "Access Denied" issue

-- Drop all existing policies on profiles
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Service role can read all profiles" ON profiles;
DROP POLICY IF EXISTS "Service role can delete any profile" ON profiles;

-- Create optimized policies

-- 1. Users can view their own profile
CREATE POLICY "Users can view own profile"
ON profiles
FOR SELECT
TO authenticated
USING (auth.uid() = id);

-- 2. Users can update their own profile
CREATE POLICY "Users can update own profile"
ON profiles
FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- 3. Admins can view all profiles (using email check directly from JWT)
CREATE POLICY "Admins can view all profiles"
ON profiles
FOR SELECT
TO authenticated
USING (
  auth.uid() = id 
  OR 
  (auth.jwt() ->> 'email') = 'yannoel94@gmail.com'
);

-- 4. Admins can update all profiles (using email check directly from JWT)
CREATE POLICY "Admins can update all profiles"
ON profiles
FOR UPDATE
TO authenticated
USING (
  (auth.jwt() ->> 'email') = 'yannoel94@gmail.com'
);

-- 5. Admins can delete profiles (using email check directly from JWT)
CREATE POLICY "Admins can delete profiles"
ON profiles
FOR DELETE
TO authenticated
USING (
  (auth.jwt() ->> 'email') = 'yannoel94@gmail.com'
);

-- 6. Service role has full access (for Edge Functions)
CREATE POLICY "Service role full access"
ON profiles
FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

-- 7. Allow profile creation on signup
CREATE POLICY "Users can insert own profile on signup"
ON profiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);
