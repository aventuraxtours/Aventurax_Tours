import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Booking, BookingWithDetails } from '../types';

export const useBookings = () => {
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchBookings = async (userEmail?: string) => {
    try {
      setLoading(true);
      let query = supabase
        .from('bookings')
        .select(`
          *,
          tour:tours(*)
        `)
        .order('created_at', { ascending: false });

      if (userEmail) {
        query = query.eq('user_email', userEmail);
      }

      const { data, error } = await query;

      if (error) throw error;
      setBookings(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error fetching bookings');
    } finally {
      setLoading(false);
    }
  };

  const createBooking = async (bookingData: {
    tour_id: string;
    tour_date: string;
    participants: number;
    total_price: number;
    status: Booking['status'];
    payment_status: Booking['payment_status'];
    stripe_session_id?: string;
  }) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuario no autenticado');

      const fullBookingData = {
        ...bookingData,
        user_id: user.id,
        user_email: user.email!,
        user_name: user.user_metadata?.full_name || user.email!.split('@')[0],
      };

      const { data, error } = await supabase
        .from('bookings')
        .insert([fullBookingData])
        .select(`
          *,
          tour:tours(*)
        `)
        .single();

      if (error) throw error;
      await fetchBookings(); // Refresh the list
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'Error creating booking' };
    }
  };

  const updateBookingByStripeSession = async (sessionId: string, updates: Partial<Booking>) => {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .update(updates)
        .eq('stripe_session_id', sessionId)
        .select(`
          *,
          tour:tours(*)
        `)
        .single();

      if (error) throw error;
      await fetchBookings(); // Refresh the list
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'Error updating booking' };
    }
  };
  const updateBookingStatus = async (id: string, status: Booking['status'], paymentStatus?: Booking['payment_status']) => {
    try {
      const updates: Partial<Booking> = { status };
      if (paymentStatus) updates.payment_status = paymentStatus;

      const { data, error } = await supabase
        .from('bookings')
        .update(updates)
        .eq('id', id)
        .select(`
          *,
          tour:tours(*)
        `)
        .single();

      if (error) throw error;
      await fetchBookings(); // Refresh the list
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'Error updating booking' };
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  return {
    bookings,
    loading,
    error,
    fetchBookings,
    createBooking,
    updateBookingStatus,
    updateBookingByStripeSession,
  };
};