import React from 'react';
import { XCircle, ArrowLeft, CreditCard } from 'lucide-react';

const CancelPage = () => {
  const goBack = () => {
    window.history.back();
  };

  const goHome = () => {
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
        <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <XCircle className="w-12 h-12 text-red-600" />
        </div>

        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Pago Cancelado
        </h1>

        <p className="text-gray-600 mb-6">
          Tu pago ha sido cancelado. No se ha realizado ningún cargo a tu tarjeta.
          Puedes intentar nuevamente cuando estés listo.
        </p>

        <div className="space-y-3">
          <button
            onClick={goBack}
            className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-gray-900 py-3 px-4 rounded-lg font-semibold transition-all transform hover:scale-105 flex items-center justify-center space-x-2"
          >
            <CreditCard className="w-5 h-5" />
            <span>Intentar de Nuevo</span>
          </button>

          <button
            onClick={goHome}
            className="w-full border border-gray-300 text-gray-700 hover:bg-gray-50 py-3 px-4 rounded-lg font-medium transition-colors flex items-center justify-center space-x-2"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Volver al Inicio</span>
          </button>
        </div>

        <p className="text-sm text-gray-500 mt-6">
          ¿Necesitas ayuda? <a href="#contact" className="text-yellow-600 hover:text-yellow-700">Contáctanos</a>
        </p>
      </div>
    </div>
  );
};

export default CancelPage;