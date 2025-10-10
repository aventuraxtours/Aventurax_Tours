/*
  # Add Cancellation System

  1. New Columns in Tours
    - `accepts_cancellations` (boolean) - Whether the tour accepts cancellation requests
  
  2. New Table: cancellation_requests
    - `id` (uuid, primary key)
    - `booking_id` (uuid, foreign key to bookings)
    - `user_id` (uuid, foreign key to auth.users)
    - `phone_number` (text) - User's phone number for refund coordination
    - `clabe_account` (text) - User's CLABE account for refund
    - `status` (enum: pending, approved, rejected)
    - `admin_notes` (text) - Rejection reason or admin notes
    - `refund_proof_url` (text) - URL to refund proof uploaded by admin
    - `requested_at` (timestamptz)
    - `processed_at` (timestamptz)
    - `processed_by` (uuid, foreign key to auth.users)
    - `created_at` (timestamptz)
    - `updated_at` (timestamptz)

  3. Security
    - Enable RLS on cancellation_requests table
    - Users can read their own cancellation requests
    - Admins can read and update all cancellation requests
    - Users can create cancellation requests for their own bookings
*/

-- Add accepts_cancellations column to tours
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tours' AND column_name = 'accepts_cancellations'
  ) THEN
    ALTER TABLE tours ADD COLUMN accepts_cancellations boolean DEFAULT true;
  END IF;
END $$;

-- Create cancellation_requests table
CREATE TABLE IF NOT EXISTS cancellation_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id uuid NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  phone_number text NOT NULL,
  clabe_account text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_notes text,
  refund_proof_url text,
  requested_at timestamptz DEFAULT now(),
  processed_at timestamptz,
  processed_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on cancellation_requests
ALTER TABLE cancellation_requests ENABLE ROW LEVEL SECURITY;

-- Policy: Users can read their own cancellation requests
CREATE POLICY "Users can read own cancellation requests"
  ON cancellation_requests
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Policy: Admins can read all cancellation requests
CREATE POLICY "Admins can read all cancellation requests"
  ON cancellation_requests
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Policy: Users can create cancellation requests for their own bookings
CREATE POLICY "Users can create own cancellation requests"
  ON cancellation_requests
  FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM bookings
      WHERE bookings.id = booking_id
      AND bookings.user_id = auth.uid()
    )
  );

-- Policy: Admins can update cancellation requests
CREATE POLICY "Admins can update cancellation requests"
  ON cancellation_requests
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_cancellation_requests_booking_id ON cancellation_requests(booking_id);
CREATE INDEX IF NOT EXISTS idx_cancellation_requests_user_id ON cancellation_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_cancellation_requests_status ON cancellation_requests(status);

-- Create storage bucket for refund proofs if not exists
INSERT INTO storage.buckets (id, name, public)
VALUES ('refund-proofs', 'refund-proofs', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for refund-proofs bucket
CREATE POLICY "Admins can upload refund proofs"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'refund-proofs'
    AND EXISTS (
      SELECT 1 FROM users
      WHERE users.id = auth.uid()
      AND users.role = 'admin'
    )
  );

CREATE POLICY "Anyone can view refund proofs"
  ON storage.objects FOR SELECT
  TO authenticated
  USING (bucket_id = 'refund-proofs');
