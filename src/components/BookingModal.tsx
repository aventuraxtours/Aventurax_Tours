import React, { useState } from 'react';
import { X, Calendar, Users, CreditCard, CheckCircle, Upload, FileText } from 'lucide-react';
import { Tour } from '../types';
import { useAuth } from '../hooks/useAuth';
import { useBookings } from '../hooks/useBookings';
import { useStripe } from '../hooks/useStripe';
import { supabase } from '../lib/supabase';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  tour: Tour | null;
}

const BookingModal: React.FC<BookingModalProps> = ({ isOpen, onClose, tour }) => {
  const [selectedDate, setSelectedDate] = useState('');
  const [participants, setParticipants] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'transfer'>('stripe');
  const [transferProof, setTransferProof] = useState<File | null>(null);
  const [showTransferSuccess, setShowTransferSuccess] = useState(false);

  const { user } = useAuth();
  const { createBooking } = useBookings();
  const { createCheckoutSession } = useStripe();

  if (!isOpen || !tour) return null;

  const totalPrice = tour.price * participants;

  const handleBooking = async () => {
    if (!user || !selectedDate) return;

    if (paymentMethod === 'transfer' && !transferProof) {
      alert('Por favor sube el comprobante de pago');
      return;
    }

    setIsProcessing(true);
    try {
      let transferProofUrl = null;

      if (paymentMethod === 'transfer' && transferProof) {
        const fileExt = transferProof.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('payment-proofs')
          .upload(fileName, transferProof);

        if (uploadError) {
          alert('Error al subir el comprobante: ' + uploadError.message);
          setIsProcessing(false);
          return;
        }

        const { data: urlData } = supabase.storage
          .from('payment-proofs')
          .getPublicUrl(fileName);

        transferProofUrl = urlData.publicUrl;
      }

      const { data, error } = await createBooking({
        tour_id: tour.id,
        tour_date: selectedDate,
        participants,
        total_price: totalPrice,
        status: paymentMethod === 'transfer' ? 'pending' : 'confirmed',
        payment_status: 'pending',
        payment_method: paymentMethod,
        transfer_proof_url: transferProofUrl,
        transfer_validated: false,
      });

      if (error) {
        alert('Error al crear la reserva: ' + error);
        return;
      }

      if (data) {
        setBookingId(data.id);

        if (paymentMethod === 'stripe') {
          try {
            await createCheckoutSession('price_1SDeefB2ZboKFT1qmOLNVEbx', 'payment', data.id);
          } catch (paymentError) {
            alert('Error al procesar el pago: ' + paymentError);
          }
        } else {
          setShowTransferSuccess(true);
        }
      } else {
        alert('Error: No se pudo crear la reserva');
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
    setBookingId(null);
    setPaymentMethod('stripe');
    setTransferProof(null);
    setShowTransferSuccess(false);
    onClose();
  };

  if (showTransferSuccess) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-8 text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle size={32} className="text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Reserva Creada</h2>
          <p className="text-gray-600 mb-6">
            Tu reserva ha sido creada exitosamente. El comprobante de pago ha sido enviado y está pendiente de validación por parte de la agencia.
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

            {/* Payment Method Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Método de Pago
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('stripe')}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    paymentMethod === 'stripe'
                      ? 'border-yellow-500 bg-yellow-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <CreditCard className={`mx-auto mb-2 ${paymentMethod === 'stripe' ? 'text-yellow-600' : 'text-gray-400'}`} size={24} />
                  <div className="font-medium text-gray-900">Tarjeta</div>
                  <div className="text-xs text-gray-600">Pago en línea</div>
                </button>
                <button
                  type="button"
                  onClick={() => setPaymentMethod('transfer')}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    paymentMethod === 'transfer'
                      ? 'border-yellow-500 bg-yellow-50'
                      : 'border-gray-300 hover:border-gray-400'
                  }`}
                >
                  <FileText className={`mx-auto mb-2 ${paymentMethod === 'transfer' ? 'text-yellow-600' : 'text-gray-400'}`} size={24} />
                  <div className="font-medium text-gray-900">Transferencia</div>
                  <div className="text-xs text-gray-600">Subir comprobante</div>
                </button>
              </div>
            </div>

            {/* Transfer Proof Upload */}
            {paymentMethod === 'transfer' && (
              <div className="space-y-4">
                {/* Bank Details */}
                <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-2 border-yellow-300 rounded-lg p-5">
                  <h4 className="font-bold text-gray-900 mb-4 flex items-center">
                    <CreditCard className="mr-2" size={20} />
                    Datos bancarios para depósito
                  </h4>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-700 font-medium">Banco:</span>
                      <span className="text-sm text-gray-900 font-bold">Banregio</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-700 font-medium">CLABE:</span>
                      <span className="text-sm text-gray-900 font-mono font-bold">058597000076453133</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-700 font-medium">Tarjeta:</span>
                      <span className="text-sm text-gray-900 font-mono font-bold">4347 9848 5790 0186</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-700 font-medium">Titular:</span>
                      <span className="text-sm text-gray-900 font-bold">Alan Axel Alvarez Hernandez</span>
                    </div>
                  </div>
                  <div className="mt-4 p-3 bg-yellow-200 rounded-lg">
                    <p className="text-xs text-gray-800 font-medium">
                      Monto a transferir: <span className="text-lg font-bold text-gray-900">${totalPrice.toLocaleString()}</span>
                    </p>
                  </div>
                </div>

                {/* Upload Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comprobante de Pago
                  </label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-yellow-500 transition-colors">
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      onChange={(e) => setTransferProof(e.target.files?.[0] || null)}
                      className="hidden"
                      id="transfer-proof"
                    />
                    <label htmlFor="transfer-proof" className="cursor-pointer">
                      <Upload className="mx-auto mb-2 text-gray-400" size={32} />
                      {transferProof ? (
                        <div className="text-sm text-gray-900 font-medium">{transferProof.name}</div>
                      ) : (
                        <>
                          <div className="text-sm text-gray-900 font-medium mb-1">
                            Click para subir comprobante
                          </div>
                          <div className="text-xs text-gray-500">
                            PNG, JPG o PDF (Máx. 5MB)
                          </div>
                        </>
                      )}
                    </label>
                  </div>
                  <div className="mt-3 p-3 bg-blue-50 rounded-lg">
                    <p className="text-xs text-gray-700 leading-relaxed">
                      Realiza tu transferencia y sube el comprobante. Tu reserva quedará pendiente hasta que validemos el pago.
                    </p>
                  </div>
                </div>
              </div>
            )}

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
                disabled={!selectedDate || isProcessing || (paymentMethod === 'transfer' && !transferProof)}
                className="flex-1 bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 disabled:from-gray-300 disabled:to-gray-400 text-gray-900 py-3 px-4 rounded-lg font-semibold transition-all transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
                    <span>{paymentMethod === 'transfer' ? 'Enviando...' : 'Creando reserva...'}</span>
                  </>
                ) : (
                  <>
                    {paymentMethod === 'stripe' ? <CreditCard size={20} /> : <Upload size={20} />}
                    <span>{paymentMethod === 'stripe' ? 'Reservar y Pagar' : 'Enviar Reserva'}</span>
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