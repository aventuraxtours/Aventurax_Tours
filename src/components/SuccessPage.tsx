import React, { useEffect, useState } from 'react';
import { CheckCircle, ArrowRight, Home } from 'lucide-react';
import { useStripe } from '../hooks/useStripe';
import { useBookings } from '../hooks/useBookings';

const SuccessPage = () => {
  const { refetch } = useStripe();
  const { updateBookingStatus } = useBookings();
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const sessionIdParam = urlParams.get('session_id');
    setSessionId(sessionIdParam);

    // Actualizar el estado de pago de la reserva
    const updateBookingPayment = async () => {
      if (sessionIdParam) {
        // Aquí podrías obtener el booking_id del sessionId si lo guardaste
        // Por ahora, actualizaremos todas las reservas pendientes del usuario
        // En una implementación más robusta, guardarías el booking_id en los metadatos de Stripe
      }
    };

    updateBookingPayment();

    // Refetch user data to get updated subscription/order info
    refetch();
  }, [refetch]);

  const goHome = () => {
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          ¡Reserva y Pago Exitosos!
        </h1>

        <p className="text-gray-600 mb-6">
          Tu reserva ha sido confirmada y el pago procesado correctamente. 
          Recibirás un email de confirmación con todos los detalles de tu tour.
        </p>

        {sessionId && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-500 mb-1">ID de Sesión:</p>
            <p className="text-xs font-mono text-gray-700 break-all">{sessionId}</p>
          </div>
        )}

        <div className="space-y-3">
          <button
            onClick={goHome}
            className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-gray-900 py-3 px-4 rounded-lg font-semibold transition-all transform hover:scale-105 flex items-center justify-center space-x-2"
          >
            <Home className="w-5 h-5" />
            <span>Volver al Inicio</span>
          </button>

          <p className="text-sm text-gray-500">
            ¿Necesitas ayuda? <a href="#contact" className="text-yellow-600 hover:text-yellow-700">Contáctanos</a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default SuccessPage;