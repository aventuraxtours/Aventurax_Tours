/*
# Fix agency image replacement permissions

1. Purpose
- Allow the agency administrator to replace the existing logo and hero background images.
- Keep public viewing available for the website while restricting changes to the administrator account.

2. Storage objects affected
- `storage.objects` rows in the `agency-logos` bucket.
- `storage.objects` rows in the `hero-backgrounds` bucket.

3. Security changes
- Add administrator-only UPDATE policies for both buckets.
- Add administrator-only DELETE policies for both buckets.
- Existing public SELECT and administrator-only INSERT policies remain unchanged.

4. Important notes
- The settings screen uploads with replacement enabled, which requires UPDATE permission when a file with the same name already exists.
- No application data or existing files are deleted by this migration.
*/

DROP POLICY IF EXISTS "Admin can update logos" ON storage.objects;
CREATE POLICY "Admin can update logos"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'agency-logos'
    AND auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com'
  )
  WITH CHECK (
    bucket_id = 'agency-logos'
    AND auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com'
  );

DROP POLICY IF EXISTS "Admin can delete logos" ON storage.objects;
CREATE POLICY "Admin can delete logos"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'agency-logos'
    AND auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com'
  );

DROP POLICY IF EXISTS "Admin can update hero backgrounds" ON storage.objects;
CREATE POLICY "Admin can update hero backgrounds"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'hero-backgrounds'
    AND auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com'
  )
  WITH CHECK (
    bucket_id = 'hero-backgrounds'
    AND auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com'
  );

DROP POLICY IF EXISTS "Admin can delete hero backgrounds" ON storage.objects;
CREATE POLICY "Admin can delete hero backgrounds"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'hero-backgrounds'
    AND auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com'
  );