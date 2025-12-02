/*
  # Ensure Consistent RLS Policies for Tours

  Make sure all policies use consistent JSONB operators for auth.jwt() email extraction.
*/

DROP POLICY IF EXISTS "Everyone can view active tours" ON tours;
DROP POLICY IF EXISTS "Admin can insert tours" ON tours;
DROP POLICY IF EXISTS "Admin can update tours" ON tours;
DROP POLICY IF EXISTS "Admin can delete tours" ON tours;

CREATE POLICY "Everyone can view active tours"
  ON tours
  FOR SELECT
  TO public
  USING (
    status = 'active' OR 
    auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com'
  );

CREATE POLICY "Admin can insert tours"
  ON tours
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com');

CREATE POLICY "Admin can update tours"
  ON tours
  FOR UPDATE
  TO authenticated
  USING (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com')
  WITH CHECK (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com');

CREATE POLICY "Admin can delete tours"
  ON tours
  FOR DELETE
  TO authenticated
  USING (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com');
