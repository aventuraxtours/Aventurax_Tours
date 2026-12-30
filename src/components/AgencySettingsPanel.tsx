import React, { useState, useEffect } from 'react';
import { Upload, X } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAgencySettings } from '../hooks/useAgencySettings';

const AgencySettingsPanel = () => {
  const { settings, loading, updateSettings } = useAgencySettings();
  const [formData, setFormData] = useState({
    agency_name: '',
    hero_title: '',
    hero_subtitle: '',
    hero_description: '',
    hero_secondary_text: '',
    contact_email: '',
    contact_email_secondary: '',
    contact_phone: '',
    contact_phone_hours: '',
    contact_address: '',
    contact_city: '',
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<{
    logo?: number;
    background?: number;
  }>({});

  useEffect(() => {
    if (settings) {
      setFormData({
        agency_name: settings.agency_name || '',
        hero_title: settings.hero_title || '',
        hero_subtitle: settings.hero_subtitle || '',
        hero_description: settings.hero_description || '',
        hero_secondary_text: settings.hero_secondary_text || '',
        contact_email: settings.contact_email || '',
        contact_email_secondary: settings.contact_email_secondary || '',
        contact_phone: settings.contact_phone || '',
        contact_phone_hours: settings.contact_phone_hours || '',
        contact_address: settings.contact_address || '',
        contact_city: settings.contact_city || '',
      });
    }
  }, [settings]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'background') => {
    const file = e.target.files?.[0];
    if (file) {
      if (type === 'logo') setLogoFile(file);
      else setBackgroundFile(file);
    }
  };

  const uploadFile = async (file: File, bucket: string, fileName: string) => {
    try {
      setUploadProgress(prev => ({ ...prev, [bucket]: 0 }));

      const { error } = await supabase.storage
        .from(bucket)
        .upload(fileName, file, { upsert: true });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(fileName);

      setUploadProgress(prev => ({ ...prev, [bucket]: 100 }));
      // La URL cambia con cada subida para evitar que el navegador muestre la imagen anterior guardada en caché
      return `${urlData.publicUrl}?v=${Date.now()}`;
    } catch (err: any) {
      throw new Error(`Error uploading to ${bucket}: ${err.message}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const updates: any = { ...formData };

      if (logoFile) {
        const logoUrl = await uploadFile(logoFile, 'agency-logos', 'logo');
        updates.logo_url = logoUrl;
      }

      if (backgroundFile) {
        const backgroundUrl = await uploadFile(backgroundFile, 'hero-backgrounds', 'hero-background');
        updates.hero_background_url = backgroundUrl;
      }

      const { error } = await updateSettings(updates);
      if (error) throw error;

      alert('Configuración actualizada exitosamente');
      setLogoFile(null);
      setBackgroundFile(null);
      setUploadProgress({});
    } catch (err: any) {
      alert('Error: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Cargando configuración...</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Configuración de la Agencia</h2>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Agency Name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Nombre de la Agencia</label>
            <input
              type="text"
              name="agency_name"
              value={formData.agency_name}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
              placeholder="ej. Aventurax"
            />
          </div>

          {/* Logo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Logo</label>
            <div className="flex items-center gap-4">
              {settings?.logo_url && (
                <div className="relative w-24 h-24 bg-gray-100 rounded-lg overflow-hidden border-2 border-gray-200">
                  <img src={settings.logo_url} alt="Logo" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="flex-1">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleFileChange(e, 'logo')}
                  className="hidden"
                  id="logo-input"
                />
                <label
                  htmlFor="logo-input"
                  className="block border-2 border-dashed border-gray-300 rounded-lg p-4 text-center cursor-pointer hover:border-yellow-500 hover:bg-yellow-50 transition-colors"
                >
                  <Upload className="mx-auto mb-2 text-gray-400" size={24} />
                  <p className="text-sm font-medium text-gray-900">
                    {logoFile ? logoFile.name : 'Subir nuevo logo'}
                  </p>
                  <p className="text-xs text-gray-500">PNG, JPG (Max 5MB)</p>
                </label>
              </div>
            </div>
          </div>

          {/* Hero Section */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Sección Hero</h3>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Título Principal</label>
                <input
                  type="text"
                  name="hero_title"
                  value={formData.hero_title}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="ej. AVENTURAX"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Subtítulo</label>
                <input
                  type="text"
                  name="hero_subtitle"
                  value={formData.hero_subtitle}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="ej. Tours"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Descripción</label>
                <textarea
                  name="hero_description"
                  value={formData.hero_description}
                  onChange={handleInputChange}
                  rows={2}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="ej. Descubre el mundo con experiencias únicas e inolvidables."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Texto Secundario</label>
                <input
                  type="text"
                  name="hero_secondary_text"
                  value={formData.hero_secondary_text}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="ej. Tu próxima aventura te está esperando."
                />
              </div>
            </div>
          </div>

          {/* Background Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Imagen de Fondo del Hero</label>
            <div className="space-y-4">
              {settings?.hero_background_url && (
                <div className="relative w-full h-48 bg-gray-100 rounded-lg overflow-hidden border-2 border-gray-200">
                  <img
                    src={settings.hero_background_url}
                    alt="Hero Background"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileChange(e, 'background')}
                className="hidden"
                id="background-input"
              />
              <label
                htmlFor="background-input"
                className="block border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-yellow-500 hover:bg-yellow-50 transition-colors"
              >
                <Upload className="mx-auto mb-2 text-gray-400" size={32} />
                <p className="text-sm font-medium text-gray-900">
                  {backgroundFile ? backgroundFile.name : 'Subir nueva imagen de fondo'}
                </p>
                <p className="text-xs text-gray-500">PNG, JPG (Max 10MB)</p>
              </label>
            </div>
          </div>

          {/* Contact Information */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Información de Contacto</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Principal</label>
                <input
                  type="email"
                  name="contact_email"
                  value={formData.contact_email}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="info@aventurax.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email Secundario</label>
                <input
                  type="email"
                  name="contact_email_secondary"
                  value={formData.contact_email_secondary}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="ventas@aventurax.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Teléfono</label>
                <input
                  type="tel"
                  name="contact_phone"
                  value={formData.contact_phone}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="+52 (55) 1234-5678"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Horario de Atención</label>
                <input
                  type="text"
                  name="contact_phone_hours"
                  value={formData.contact_phone_hours}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="Lun - Vie: 9:00 AM - 6:00 PM"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Dirección</label>
                <input
                  type="text"
                  name="contact_address"
                  value={formData.contact_address}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="Av. Reforma 123, Col. Centro"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">Ciudad</label>
                <input
                  type="text"
                  name="contact_city"
                  value={formData.contact_city}
                  onChange={handleInputChange}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  placeholder="Ciudad de México, México"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex gap-4 pt-6 border-t">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 disabled:from-gray-300 disabled:to-gray-400 text-gray-900 font-semibold py-3 px-6 rounded-lg transition-all transform hover:scale-105 disabled:hover:scale-100"
            >
              {isSubmitting ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AgencySettingsPanel;
