-- Fix RLS policies to allow admin deletion via Edge Function
-- This allows the service role to delete profiles when deleting users

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Service role can delete any profile" ON profiles;

-- Create policy for service role to delete profiles
CREATE POLICY "Service role can delete any profile"
ON profiles
FOR DELETE
TO service_role
USING (true);

-- Also ensure service role can read profiles for admin check
DROP POLICY IF EXISTS "Service role can read all profiles" ON profiles;

CREATE POLICY "Service role can read all profiles"
ON profiles
FOR SELECT
TO service_role
USING (true);
