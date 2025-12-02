/*
  # Fix Cancellation Requests RLS Policies

  The policies were checking for a users.role field which may not be reliable.
  Updated to use email-based admin check like other tables.
  
  Changes:
  - Admin policy now checks email instead of users.role
  - All policies use consistent auth.jwt() ->> 'email' syntax
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Users can read own cancellation requests" ON cancellation_requests;
DROP POLICY IF EXISTS "Admins can read all cancellation requests" ON cancellation_requests;
DROP POLICY IF EXISTS "Users can create own cancellation requests" ON cancellation_requests;
DROP POLICY IF EXISTS "Admins can update cancellation requests" ON cancellation_requests;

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
  USING (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com');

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
  USING (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com')
  WITH CHECK (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com');
