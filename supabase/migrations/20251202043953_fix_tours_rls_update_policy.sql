/*
  # Fix Tours RLS UPDATE Policy

  The UPDATE policy syntax was incorrect. Using proper JSONB extraction with ->> operator.
*/

DROP POLICY IF EXISTS "Admin can update tours" ON tours;

CREATE POLICY "Admin can update tours"
  ON tours
  FOR UPDATE
  TO authenticated
  USING (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com')
  WITH CHECK (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com');
