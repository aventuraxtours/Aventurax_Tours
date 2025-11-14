import React, { useState } from 'react';
import { X, AlertCircle, Phone, CreditCard } from 'lucide-react';
import { BookingWithDetails } from '../types';
import { supabase } from '../lib/supabase';
import { formatDateShort } from '../lib/dateUtils';

interface CancellationRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  booking: BookingWithDetails;
  onSuccess: () => void;
}

const CancellationRequestModal: React.FC<CancellationRequestModalProps> = ({
  isOpen,
  onClose,
  booking,
  onSuccess,
}) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [clabeAccount, setClabeAccount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!phoneNumber || !clabeAccount) {
      alert('Por favor completa todos los campos');
      return;
    }

    if (clabeAccount.length !== 18) {
      alert('La CLABE debe tener 18 dígitos');
      return;
    }

    setIsSubmitting(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuario no autenticado');

      const { error } = await supabase
        .from('cancellation_requests')
        .insert({
          booking_id: booking.id,
          user_id: user.id,
          phone_number: phoneNumber,
          clabe_account: clabeAccount,
          status: 'pending',
        });

      if (error) throw error;

      alert('Solicitud de cancelación enviada exitosamente');
      onSuccess();
      onClose();
    } catch (err: any) {
      alert('Error al enviar la solicitud: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Solicitar Cancelación</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="mb-6 p-4 bg-blue-50 rounded-lg">
          <div className="flex items-start space-x-3">
            <AlertCircle className="text-blue-600 flex-shrink-0 mt-0.5" size={20} />
            <div className="text-sm text-gray-700">
              <p className="font-medium mb-2">Información importante:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Tu solicitud será revisada por un administrador</li>
                <li>El reembolso está sujeto a aprobación</li>
                <li>Recibirás una notificación con la decisión</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mb-6 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-medium text-gray-900 mb-2">Detalles de la Reserva</h3>
          <div className="space-y-1 text-sm text-gray-600">
            <p><span className="font-medium">Tour:</span> {booking.tour.title}</p>
            <p><span className="font-medium">Fecha:</span> {formatDateShort(booking.tour_date)}</p>
            <p><span className="font-medium">Participantes:</span> {booking.participants}</p>
            <p><span className="font-medium">Total:</span> ${booking.total_price.toLocaleString()}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <Phone size={16} className="inline mr-2" />
              Número de Celular
            </label>
            <input
              type="tel"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
              placeholder="Ej: 5512345678"
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Para contactarte sobre tu solicitud
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              <CreditCard size={16} className="inline mr-2" />
              CLABE Interbancaria
            </label>
            <input
              type="text"
              value={clabeAccount}
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '');
                if (value.length <= 18) {
                  setClabeAccount(value);
                }
              }}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 font-mono"
              placeholder="18 dígitos"
              maxLength={18}
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Para depositar el reembolso en caso de aprobación ({clabeAccount.length}/18)
            </p>
          </div>

          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSubmitting || clabeAccount.length !== 18}
              className="flex-1 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 disabled:from-gray-300 disabled:to-gray-400 text-white py-3 px-4 rounded-lg font-semibold transition-all disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Enviando...' : 'Enviar Solicitud'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CancellationRequestModal;
