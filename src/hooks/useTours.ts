import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Tour } from '../types';

export const useTours = () => {
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTours = async () => {
    try {
      setLoading(true);
      
      // Si es admin, obtener todos los tours, si no, solo los activos
      const { data: { user } } = await supabase.auth.getUser();
      const isAdmin = user?.email === 'aventuraxtours@gmail.com';
      
      let query = supabase
        .from('tours')
        .select('*')
        .order('created_at', { ascending: false });
      
      // Si no es admin, filtrar solo tours activos
      if (!isAdmin) {
        query = query.eq('status', 'active');
      }
      
      const { data, error } = await query;

      if (error) throw error;
      setTours(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error fetching tours');
    } finally {
      setLoading(false);
    }
  };

  const createTour = async (tourData: Omit<Tour, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('tours')
        .insert([tourData])
        .select()
        .single();

      if (error) throw error;
      await fetchTours(); // Refresh the list
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'Error creating tour' };
    }
  };

  const updateTour = async (id: string, updates: Partial<Tour>) => {
    try {
      const { data, error } = await supabase
        .from('tours')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      await fetchTours(); // Refresh the list
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err instanceof Error ? err.message : 'Error updating tour' };
    }
  };

  const deleteTour = async (id: string) => {
    try {
      const { error } = await supabase
        .from('tours')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await fetchTours(); // Refresh the list
      return { error: null };
    } catch (err) {
      return { error: err instanceof Error ? err.message : 'Error deleting tour' };
    }
  };

  useEffect(() => {
    fetchTours();
  }, []);

  return {
    tours,
    loading,
    error,
    fetchTours,
    createTour,
    updateTour,
    deleteTour,
  };
};