import React from 'react';
import { Calendar, Users, Clock, MapPin, Star } from 'lucide-react';
import { Tour } from '../types';

interface TourCardProps {
  tour: Tour;
  onBookNow: (tour: Tour) => void;
}

const TourCard: React.FC<TourCardProps> = ({ tour, onBookNow }) => {
  const availableSpots = tour.max_participants - tour.current_participants;
  const availabilityPercentage = (tour.current_participants / tour.max_participants) * 100;

  return (
    <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 group">
      <div className="relative overflow-hidden">
        <img
          src={tour.image_url}
          alt={tour.title}
          className="w-full h-64 object-cover group-hover:scale-110 transition-transform duration-500"
        />
        <div className="absolute top-4 right-4 bg-yellow-500 text-gray-900 px-3 py-1 rounded-full font-semibold text-sm">
          ${tour.price.toLocaleString()}
        </div>
        <div className="absolute bottom-4 left-4 bg-black/70 text-white px-3 py-1 rounded-full text-sm flex items-center space-x-1">
          <Clock size={14} />
          <span>{tour.duration} días</span>
        </div>
      </div>

      <div className="p-6">
        <div className="flex items-start justify-between mb-3">
          <h3 className="text-xl font-bold text-gray-900 group-hover:text-yellow-600 transition-colors">
            {tour.title}
          </h3>
          <div className="flex items-center space-x-1 text-yellow-500">
            <Star size={16} fill="currentColor" />
            <span className="text-sm text-gray-600">4.8</span>
          </div>
        </div>

        <div className="flex items-center text-gray-600 mb-3">
          <MapPin size={16} className="mr-2" />
          <span className="text-sm">{tour.destination}</span>
        </div>

        <p className="text-gray-600 text-sm mb-4 line-clamp-2">
          {tour.description}
        </p>

        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Disponibilidad:</span>
            <div className="flex items-center space-x-2">
              <div className="w-20 bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full transition-all duration-300 ${
                    availabilityPercentage > 80 ? 'bg-red-500' :
                    availabilityPercentage > 50 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}
                  style={{ width: `${availabilityPercentage}%` }}
                />
              </div>
              <span className="text-gray-700 font-medium">
                {availableSpots}/{tour.max_participants}
              </span>
            </div>
          </div>
          
          <div className="flex items-center text-sm text-gray-600">
            <Users size={16} className="mr-2" />
            <span>Máx. {tour.max_participants} viajeros</span>
          </div>
          
          <div className="flex items-center text-sm text-gray-600">
            <Calendar size={16} className="mr-2" />
            <span>{tour.available_dates.length} fechas disponibles</span>
          </div>
        </div>
        
        <div className="border-t pt-4">
          <div className="flex flex-wrap gap-2 mb-4">
            {tour.features.slice(0, 3).map((feature, index) => (
              <span 
                key={index}
                className="bg-gray-100 text-gray-700 px-2 py-1 rounded-full text-xs"
              >
                {feature}
              </span>
            ))}
            {tour.features.length > 3 && (
              <span className="text-gray-500 text-xs">+{tour.features.length - 3} más</span>
            )}
          </div>
          
          <button 
            onClick={() => onBookNow(tour)}
            disabled={tour.current_participants >= tour.max_participants}
            className={`w-full py-3 px-4 rounded-lg font-semibold transition-all duration-200 ${
              tour.current_participants >= tour.max_participants
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-gray-900 transform hover:scale-105 shadow-lg hover:shadow-xl'
            }`}
          >
            {tour.current_participants >= tour.max_participants ? 'Completo' : 'Reservar Ahora'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TourCard;