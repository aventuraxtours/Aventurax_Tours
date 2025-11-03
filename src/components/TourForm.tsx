import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Upload, Image as ImageIcon } from 'lucide-react';
import { useTours } from '../hooks/useTours';
import { supabase } from '../lib/supabase';
import { Tour } from '../types';

interface TourFormProps {
  isOpen: boolean;
  onClose: () => void;
  tour?: Tour | null;
}

const TourForm: React.FC<TourFormProps> = ({ isOpen, onClose, tour }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    destination: '',
    duration: 1,
    price: 0,
    max_participants: 10,
    image_url: '',
    accepts_cancellations: true,
    status: 'active' as Tour['status'],
  });
  const [features, setFeatures] = useState<string[]>(['']);
  const [availableDates, setAvailableDates] = useState<string[]>(['']);
  const [loading, setLoading] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [uploadingImage, setUploadingImage] = useState(false);

  const { createTour, updateTour } = useTours();

  useEffect(() => {
    if (tour) {
      setFormData({
        title: tour.title,
        description: tour.description,
        destination: tour.destination,
        duration: tour.duration,
        price: tour.price,
        max_participants: tour.max_participants,
        image_url: tour.image_url,
        accepts_cancellations: tour.accepts_cancellations ?? true,
        status: tour.status,
      });
      setFeatures(tour.features.length > 0 ? tour.features : ['']);
      setAvailableDates(tour.available_dates.length > 0 ? tour.available_dates : ['']);
      setImagePreview(tour.image_url);
      setImageFile(null);
    } else {
      setFormData({
        title: '',
        description: '',
        destination: '',
        duration: 1,
        price: 0,
        max_participants: 10,
        image_url: '',
        accepts_cancellations: true,
        status: 'active',
      });
      setFeatures(['']);
      setAvailableDates(['']);
      setImageFile(null);
      setImagePreview('');
    }
  }, [tour]);

  if (!isOpen) return null;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validar que sea JPG
      if (!file.type.includes('jpeg') && !file.type.includes('jpg')) {
        alert('Por favor selecciona una imagen JPG');
        return;
      }
      
      // Validar tamaño (máximo 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('La imagen debe ser menor a 5MB');
        return;
      }
      
      setImageFile(file);
      
      // Crear preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async (): Promise<string | null> => {
    if (!imageFile) return formData.image_url;
    
    setUploadingImage(true);
    try {
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `tours/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('tour-images')
        .upload(filePath, imageFile);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('tour-images')
        .getPublicUrl(filePath);

      return data.publicUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw new Error('Error al subir la imagen');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const cleanFeatures = features.filter(f => f.trim() !== '');
    const cleanDates = availableDates.filter(d => d.trim() !== '');

    try {
      // Subir imagen si hay una nueva
      const imageUrl = await uploadImage();
      if (!imageUrl) throw new Error('Error al procesar la imagen');

      const tourData = {
        ...formData,
        image_url: imageUrl,
        features: cleanFeatures,
        available_dates: cleanDates,
      };

      if (tour) {
        const { error } = await updateTour(tour.id, tourData);
        if (error) throw new Error(error);
      } else {
        const { error } = await createTour(tourData);
        if (error) throw new Error(error);
      }
      onClose();
    } catch (err: any) {
      alert('Error al guardar el tour: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const addFeature = () => {
    setFeatures([...features, '']);
  };

  const removeFeature = (index: number) => {
    setFeatures(features.filter((_, i) => i !== index));
  };

  const updateFeature = (index: number, value: string) => {
    const newFeatures = [...features];
    newFeatures[index] = value;
    setFeatures(newFeatures);
  };

  const addDate = () => {
    setAvailableDates([...availableDates, '']);
  };

  const removeDate = (index: number) => {
    setAvailableDates(availableDates.filter((_, i) => i !== index));
  };

  const updateDate = (index: number, value: string) => {
    const newDates = [...availableDates];
    newDates[index] = value;
    setAvailableDates(newDates);
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">
              {tour ? 'Editar Tour' : 'Nuevo Tour'}
            </h2>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título del Tour
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Destino
                </label>
                <input
                  type="text"
                  value={formData.destination}
                  onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Duración (días)
                  </label>
                  <input
                    type="number"
                    value={formData.duration}
                    onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Precio ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                    min="0"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Máximo de Participantes
                </label>
                <input
                  type="number"
                  value={formData.max_participants}
                  onChange={(e) => setFormData({ ...formData, max_participants: Number(e.target.value) })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  min="1"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Imagen del Tour
                </label>
                <div className="space-y-4">
                  <div className="flex items-center justify-center w-full">
                    <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-400" />
                        <p className="mb-2 text-sm text-gray-500">
                          <span className="font-semibold">Click para subir</span> o arrastra la imagen
                        </p>
                        <p className="text-xs text-gray-500">JPG (MAX. 5MB)</p>
                      </div>
                      <input
                        type="file"
                        className="hidden"
                        accept=".jpg,.jpeg"
                        onChange={handleImageChange}
                      />
                    </label>
                  </div>
                  
                  {imagePreview && (
                    <div className="relative">
                      <img 
                        src={imagePreview} 
                        alt="Preview" 
                        className="w-full h-48 object-cover rounded-lg"
                      />
                      <div className="absolute top-2 right-2 bg-black/50 text-white px-2 py-1 rounded text-xs">
                        Preview
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado
                </label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as Tour['status'] })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                >
                  <option value="active">Activo</option>
                  <option value="inactive">Inactivo</option>
                  <option value="cancelled">Cancelado</option>
                </select>
              </div>
            </div>

            {/* Cancellation Policy */}
            <div className="flex items-center space-x-3 p-4 bg-gray-50 rounded-lg">
              <input
                type="checkbox"
                id="accepts_cancellations"
                checked={formData.accepts_cancellations}
                onChange={(e) => setFormData({ ...formData, accepts_cancellations: e.target.checked })}
                className="w-5 h-5 text-yellow-600 border-gray-300 rounded focus:ring-yellow-500"
              />
              <label htmlFor="accepts_cancellations" className="text-sm text-gray-700 cursor-pointer">
                Permitir solicitudes de cancelación para este tour
              </label>
            </div>

            {/* Description and Dynamic Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                  rows={4}
                  required
                />
              </div>

              {/* Features */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Características Incluidas
                </label>
                <div className="space-y-2">
                  {features.map((feature, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={feature}
                        onChange={(e) => updateFeature(index, e.target.value)}
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                        placeholder="Ej: Guía especializado"
                      />
                      <button
                        type="button"
                        onClick={() => removeFeature(index)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addFeature}
                    className="flex items-center space-x-2 text-yellow-600 hover:text-yellow-700 text-sm"
                  >
                    <Plus size={16} />
                    <span>Agregar característica</span>
                  </button>
                </div>
              </div>

              {/* Available Dates */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fechas Disponibles
                </label>
                <div className="space-y-2">
                  {availableDates.map((date, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <input
                        type="date"
                        value={date}
                        onChange={(e) => updateDate(index, e.target.value)}
                        className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                      />
                      <button
                        type="button"
                        onClick={() => removeDate(index)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addDate}
                    className="flex items-center space-x-2 text-yellow-600 hover:text-yellow-700 text-sm"
                  >
                    <Plus size={16} />
                    <span>Agregar fecha</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-4 pt-6 mt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || uploadingImage}
              className="px-6 py-3 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 disabled:from-gray-300 disabled:to-gray-400 text-gray-900 rounded-lg font-semibold transition-all transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed flex items-center space-x-2"
            >
              {loading || uploadingImage ? (
                <>
                  <div className="w-5 h-5 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
                  <span>{uploadingImage ? 'Subiendo imagen...' : 'Guardando...'}</span>
                </>
              ) : (
                <span>{tour ? 'Actualizar Tour' : 'Crear Tour'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TourForm;