/*
  # Add Agency Settings Table

  1. New Table: agency_settings
    - `id` (uuid, primary key)
    - `agency_name` (text) - Name of the agency
    - `logo_url` (text) - URL to the logo image
    - `hero_background_url` (text) - URL to the hero section background image
    - `hero_title` (text) - Main title in hero section
    - `hero_subtitle` (text) - Subtitle in hero section
    - `hero_description` (text) - Description text in hero section
    - `updated_at` (timestamptz)
    - `updated_by` (uuid) - ID of the admin who updated

  2. Security
    - Enable RLS on agency_settings
    - Everyone can read settings
    - Only admin can update settings

  3. Storage
    - Create buckets for logos and hero backgrounds if they don't exist
*/

CREATE TABLE IF NOT EXISTS agency_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agency_name text NOT NULL DEFAULT 'Aventurax',
  logo_url text,
  hero_background_url text,
  hero_title text NOT NULL DEFAULT 'AVENTURAX',
  hero_subtitle text NOT NULL DEFAULT 'Tours',
  hero_description text,
  hero_secondary_text text,
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

ALTER TABLE agency_settings ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read settings
CREATE POLICY "Everyone can read agency settings"
  ON agency_settings
  FOR SELECT
  TO public
  USING (true);

-- Policy: Only admin can update settings
CREATE POLICY "Admin can update agency settings"
  ON agency_settings
  FOR UPDATE
  TO authenticated
  USING (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com')
  WITH CHECK (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com');

-- Insert default settings
INSERT INTO agency_settings (agency_name, hero_title, hero_subtitle, hero_description, hero_secondary_text)
VALUES ('Aventurax', 'AVENTURAX', 'Tours', 'Descubre el mundo con experiencias únicas e inolvidables.', 'Tu próxima aventura te está esperando.')
ON CONFLICT DO NOTHING;

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public)
VALUES 
  ('agency-logos', 'agency-logos', true),
  ('hero-backgrounds', 'hero-backgrounds', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for logos
CREATE POLICY "Admin can upload logos"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'agency-logos'
    AND auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com'
  );

CREATE POLICY "Anyone can view logos"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'agency-logos');

-- Storage policies for hero backgrounds
CREATE POLICY "Admin can upload hero backgrounds"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'hero-backgrounds'
    AND auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com'
  );

CREATE POLICY "Anyone can view hero backgrounds"
  ON storage.objects FOR SELECT
  TO public
  USING (bucket_id = 'hero-backgrounds');
