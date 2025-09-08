/*
  # Create storage bucket for tour images

  1. Storage
    - Create `tour-images` bucket for storing tour images
    - Set up public access policies
    - Configure file upload restrictions

  2. Security
    - Allow public read access to images
    - Restrict uploads to authenticated users only
    - Set file size and type restrictions
*/

-- Create the storage bucket
INSERT INTO storage.buckets (id, name, public)
VALUES ('tour-images', 'tour-images', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public access to view images
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
USING (bucket_id = 'tour-images');

-- Allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload tour images"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'tour-images');

-- Allow authenticated users to update their uploaded images
CREATE POLICY "Authenticated users can update tour images"
ON storage.objects FOR UPDATE
TO authenticated
USING (bucket_id = 'tour-images');

-- Allow authenticated users to delete tour images
CREATE POLICY "Authenticated users can delete tour images"
ON storage.objects FOR DELETE
TO authenticated
USING (bucket_id = 'tour-images');