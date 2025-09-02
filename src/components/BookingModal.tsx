import React, { useState } from 'react';
import { X, Calendar, Users, CreditCard, CheckCircle } from 'lucide-react';
import { Tour } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useBookings } from '../hooks/useBookings';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  tour: Tour | null;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, tour }) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [participants, setParticipants] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingComplete, setBookingComplete] = useState(false);
  
  const { user } = useAuth();
  const { createBooking } = useBookings();

  if (!isOpen || !tour) return null;

  const totalPrice = tour.price * participants;

  const handleBooking = async () => {
    if (!user || !selectedDate) return;

    setIsProcessing(true);
    try {
      const { data, error } = await createBooking({
        user_id: user.id,
        tour_id: tour.id,
        tour_date: selectedDate,
        participants,
        total_price: totalPrice,
        status: 'confirmed',
        payment_status: 'pending',
      });

      if (error) {
        alert('Error al crear la reserva: ' + error);
      } else {
        setBookingComplete(true);
      }
    } catch (err) {
      alert('Error inesperado al procesar la reserva');
    } finally {
      setIsProcessing(false);
    }
  };

  const resetModal = () => {
    setSelectedDate('');
    setParticipants(1);
    setBookingComplete(false);
    onClose();
  };

  if (bookingComplete) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 mb-2">¡Reserva Confirmada!</h3>
          <p className="text-gray-600 mb-6">
            Tu reserva para <strong>{tour.title}</strong> ha sido confirmada. 
            Recibirás un email con los detalles del pago.
          </p>
          <button
            onClick={resetModal}
            className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-gray-900 py-3 px-4 rounded-lg font-semibold transition-all"
          >
            Aceptar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Reservar Tour</h2>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Tour Info */}
          <div className="mb-6">
            <img 
              src={tour.image_url} 
              alt={tour.title}
              className="w-full h-48 object-cover rounded-lg mb-4"
            />
            <h3 className="text-xl font-bold text-gray-900 mb-2">{tour.title}</h3>
            <p className="text-gray-600 mb-3">{tour.description}</p>
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center space-x-1">
                <Calendar size={16} />
                <span>{tour.duration} días</span>
              </div>
              <div className="flex items-center space-x-1">
                <Users size={16} />
                <span>Máx. {tour.max_participants} personas</span>
              </div>
            </div>
          </div>

          {/* Booking Form */}
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fecha del Tour
              </label>
              <select 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                required
              >
                <option value="">Selecciona una fecha</option>
                {tour.available_dates.map((date) => (
                  <option key={date} value={date}>
                    {new Date(date).toLocaleDateString('es-ES', {
                      weekday: 'long',
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Número de Participantes
              </label>
              <select 
                value={participants}
                onChange={(e) => setParticipants(Number(e.target.value))}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
              >
                {Array.from({ length: Math.min(10, tour.max_participants - tour.current_participants) }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    {num} {num === 1 ? 'persona' : 'personas'}
                  </option>
                ))}
              </select>
            </div>

            {/* Features */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Incluye:</h4>
              <div className="grid grid-cols-2 gap-2">
                {tour.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                    <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Price Summary */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Precio por persona:</span>
                <span className="font-semibold">${tour.price.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600">Participantes:</span>
                <span className="font-semibold">{participants}</span>
              </div>
              <div className="border-t pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-gray-900">Total:</span>
                  <span className="text-2xl font-bold text-yellow-600">${totalPrice.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex space-x-4 pt-4">
              <button 
                onClick={onClose}
                className="flex-1 py-3 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button 
                onClick={handleBooking}
                disabled={!selectedDate || isProcessing}
                className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 disabled:from-gray-300 disabled:to-gray-400 text-gray-900 py-3 px-4 rounded-lg font-semibold transition-all transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
                    <span>Procesando...</span>
                  </>
                ) : (
                  <>
                    <CreditCard size={20} />
                    <span>Confirmar Reserva</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;