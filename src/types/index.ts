export interface Tour {
  id: string;
  title: string;
  description: string;
  destination: string;
  duration: number;
  price: number;
  max_participants: number;
  current_participants: number;
  image_url: string;
  features: string[];
  available_dates: string[];
  accepts_cancellations: boolean;
  created_at: string;
  updated_at: string;
  status: 'active' | 'inactive' | 'cancelled';
}

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone?: string;
  role: 'user' | 'admin';
  created_at: string;
}

export interface Booking {
  id: string;
  user_id: string;
  user_email: string;
  user_name: string;
  tour_id: string;
  booking_date: string;
  tour_date: string;
  participants: number;
  total_price: number;
  status: 'pending' | 'confirmed' | 'paid' | 'cancelled';
  payment_status: 'pending' | 'completed' | 'failed';
  payment_method: 'stripe' | 'transfer';
  transfer_proof_url?: string;
  transfer_validated: boolean;
  transfer_validated_at?: string;
  transfer_validated_by?: string;
  created_at: string;
  updated_at: string;
}

export interface BookingWithDetails extends Booking {
  tour: Tour;
}

export interface CancellationRequest {
  id: string;
  booking_id: string;
  user_id: string;
  phone_number: string;
  clabe_account: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_notes?: string;
  refund_proof_url?: string;
  requested_at: string;
  processed_at?: string;
  processed_by?: string;
  created_at: string;
  updated_at: string;
}

export interface CancellationRequestWithDetails extends CancellationRequest {
  booking: BookingWithDetails;
}