import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface AgencySettings {
  id: string;
  agency_name: string;
  logo_url: string | null;
  hero_background_url: string | null;
  hero_title: string;
  hero_subtitle: string;
  hero_description: string;
  hero_secondary_text: string;
  contact_email: string;
  contact_email_secondary: string;
  contact_phone: string;
  contact_phone_hours: string;
  contact_address: string;
  contact_city: string;
  updated_at: string;
  updated_by: string | null;
}

export const useAgencySettings = () => {
  const [settings, setSettings] = useState<AgencySettings | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('agency_settings')
      .select('*')
      .limit(1)
      .maybeSingle();

    if (!error && data) {
      setSettings(data);
    }
    setLoading(false);
  };

  const updateSettings = async (updates: Partial<AgencySettings>) => {
    if (!settings) return { error: 'No settings found' };

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { error: 'Not authenticated' };

    const { error } = await supabase
      .from('agency_settings')
      .update({
        ...updates,
        updated_at: new Date().toISOString(),
        updated_by: user.id,
      })
      .eq('id', settings.id);

    if (!error) {
      await loadSettings();
      return { error: null };
    }
    return { error };
  };

  return { settings, loading, updateSettings, refreshSettings: loadSettings };
};
