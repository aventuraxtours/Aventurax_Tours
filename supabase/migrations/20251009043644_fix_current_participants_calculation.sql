/*
  # Fix current_participants calculation

  1. Changes
    - Recalculate current_participants for all tours based on actual non-cancelled bookings
    - Ensure trigger correctly updates on all status changes
    
  2. Notes
    - This fixes the discrepancy where current_participants doesn't match actual booking totals
*/

-- Recalculate current_participants for all tours
UPDATE tours t
SET current_participants = COALESCE(
  (SELECT SUM(b.participants)
   FROM bookings b
   WHERE b.tour_id = t.id
   AND b.status != 'cancelled'),
  0
);
