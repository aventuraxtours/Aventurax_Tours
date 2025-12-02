/*
  # Fix Tours RLS Policies

  The UPDATE policy was using incorrect JWT operator syntax which prevented admin updates.
  Changed from auth.jwt() ->> 'email' to (auth.jwt() -> 'email')::text for proper JSONB handling.
*/

-- Drop the incorrect UPDATE policy
DROP POLICY IF EXISTS "Admin can update tours" ON tours;

-- Create corrected UPDATE policy
CREATE POLICY "Admin can update tours"
  ON tours
  FOR UPDATE
  TO authenticated
  USING ((auth.jwt() -> 'email')::text = 'aventuraxtours@gmail.com')
  WITH CHECK ((auth.jwt() -> 'email')::text = 'aventuraxtours@gmail.com');
