/*
  # Fix booking system - Remove user table dependency

  1. Changes
    - Remove foreign key constraint to users table
    - Add user info directly to bookings table
    - Simplify RLS policies
    - Remove dependency on users table completely

  2. Security
    - Users can only see/modify their own bookings
    - Admin can see all bookings
*/

-- Remove the foreign key constraint
ALTER TABLE bookings DROP CONSTRAINT IF EXISTS bookings_user_id_fkey;

-- Add user information directly to bookings table
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS user_email text;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS user_name text;

-- Update existing bookings (if any) to have email info
UPDATE bookings SET user_email = 'unknown@email.com', user_name = 'Usuario' WHERE user_email IS NULL;

-- Make user_email required
ALTER TABLE bookings ALTER COLUMN user_email SET NOT NULL;
ALTER TABLE bookings ALTER COLUMN user_name SET NOT NULL;

-- Drop existing policies
DROP POLICY IF EXISTS "Users can insert their own bookings" ON bookings;
DROP POLICY IF EXISTS "Users can update their own bookings" ON bookings;
DROP POLICY IF EXISTS "Users can view their own bookings" ON bookings;

-- Create simple policies based on auth.jwt()
CREATE POLICY "Users can insert their own bookings"
  ON bookings
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.jwt() ->> 'email' = user_email);

CREATE POLICY "Users can view their own bookings or admin can view all"
  ON bookings
  FOR SELECT
  TO authenticated
  USING (
    auth.jwt() ->> 'email' = user_email OR 
    auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com'
  );

CREATE POLICY "Users can update their own bookings or admin can update all"
  ON bookings
  FOR UPDATE
  TO authenticated
  USING (
    auth.jwt() ->> 'email' = user_email OR 
    auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com'
  );