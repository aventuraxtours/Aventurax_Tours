import React, { useState } from 'react';
import { Search, Filter, MapPin } from 'lucide-react';
import { useTours } from '../hooks/useTours';
import { Tour } from '../types';
import TourCard from './TourCard';
import BookingModal from './BookingModal';

interface ToursSectionProps {
  onAuthRequired: () => void;
  isAuthenticated: boolean;
}

const ToursSection: React.FC<ToursSectionProps> = ({ onAuthRequired, isAuthenticated }) => {
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [priceFilter, setPriceFilter] = useState<'all' | 'low' | 'mid' | 'high'>('all');
  const [durationFilter, setDurationFilter] = useState<'all' | 'short' | 'medium' | 'long'>('all');

  const { tours, loading } = useTours();

  const handleBookNow = (tour: Tour) => {
    if (!isAuthenticated) {
      onAuthRequired();
      return;
    }
    setSelectedTour(tour);
  };

  const filteredTours = tours.filter(tour => {
    const matchesSearch = tour.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         tour.destination.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesPrice = priceFilter === 'all' || 
                        (priceFilter === 'low' && tour.price <= 1000) ||
                        (priceFilter === 'mid' && tour.price > 1000 && tour.price <= 2000) ||
                        (priceFilter === 'high' && tour.price > 2000);
    
    const matchesDuration = durationFilter === 'all' ||
                           (durationFilter === 'short' && tour.duration <= 3) ||
                           (durationFilter === 'medium' && tour.duration > 3 && tour.duration <= 7) ||
                           (durationFilter === 'long' && tour.duration > 7);

    return matchesSearch && matchesPrice && matchesDuration;
  });

  return (
    <section id="tours" className="py-16 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-gray-900 mb-4">
            Descubre Nuestros Tours
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Experiencias cuidadosamente seleccionadas para aventureros que buscan 
            explorar los destinos más increíbles del mundo
          </p>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <div className="flex flex-col lg:flex-row gap-4 items-center justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder="Buscar tours o destinos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
              />
            </div>

            {/* Filters */}
            <div className="flex space-x-4">
              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value as any)}
                className="border border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-yellow-500"
              >
                <option value="all">Todos los precios</option>
                <option value="low">Hasta $1,000</option>
                <option value="mid">$1,000 - $2,000</option>
                <option value="high">Más de $2,000</option>
              </select>

              <select
                value={durationFilter}
                onChange={(e) => setDurationFilter(e.target.value as any)}
                className="border border-gray-300 rounded-lg px-4 py-3 text-sm focus:ring-2 focus:ring-yellow-500"
              >
                <option value="all">Toda duración</option>
                <option value="short">1-3 días</option>
                <option value="medium">4-7 días</option>
                <option value="long">Más de 7 días</option>
              </select>
            </div>
          </div>
        </div>

        {/* Tours Grid */}
        {loading ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-600 text-lg">Cargando tours increíbles...</p>
          </div>
        ) : (
          <>
            <div id="products" className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
              {filteredTours.map((tour) => (
                <TourCard
                  key={tour.id}
                  tour={tour}
                  onBookNow={handleBookNow}
                />
              ))}
            </div>

            {filteredTours.length === 0 && (
              <div className="text-center py-16">
                <MapPin className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  No se encontraron tours
                </h3>
                <p className="text-gray-600">
                  Intenta ajustar los filtros o términos de búsqueda
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={!!selectedTour}
        onClose={() => setSelectedTour(null)}
        tour={selectedTour}
      />
    </section>
  );
};

export default ToursSection;