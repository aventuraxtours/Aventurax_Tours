import React, { useState, useEffect } from 'react';
import { User, Calendar, X, CheckCircle, Clock, XCircle, FileText, Eye, AlertTriangle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { supabase } from '../lib/supabase';
import { BookingWithDetails, CancellationRequest } from '../types';
import CancellationRequestModal from './CancellationRequestModal';

const UserProfile = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'bookings'>('profile');
  const [bookings, setBookings] = useState<BookingWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [formData, setFormData] = useState({
    full_name: '',
    phone: '',
  });
  const [selectedBooking, setSelectedBooking] = useState<BookingWithDetails | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [bookingToCancel, setBookingToCancel] = useState<BookingWithDetails | null>(null);
  const [cancellationRequests, setCancellationRequests] = useState<CancellationRequest[]>([]);

  useEffect(() => {
    if (user) {
      loadUserData();
      loadBookings();
    }
  }, [user]);

  const loadUserData = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (data) {
      setFormData({
        full_name: data.full_name || '',
        phone: data.phone || '',
      });
    }
  };

  const loadBookings = async () => {
    if (!user) return;

    setLoading(true);
    const { data, error } = await supabase
      .from('bookings')
      .select(`
        *,
        tour:tours(*)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setBookings(data as BookingWithDetails[]);
    }

    const { data: cancelData } = await supabase
      .from('cancellation_requests')
      .select('*')
      .eq('user_id', user.id);

    if (cancelData) {
      setCancellationRequests(cancelData);
    }

    setLoading(false);
  };

  const handleRequestCancellation = (booking: BookingWithDetails) => {
    setBookingToCancel(booking);
    setShowCancelModal(true);
  };

  const handleCancellationSuccess = () => {
    loadBookings();
    setShowCancelModal(false);
    setBookingToCancel(null);
  };

  const getCancellationRequest = (bookingId: string) => {
    return cancellationRequests.find(cr => cr.booking_id === bookingId);
  };

  const handleUpdateProfile = async () => {
    if (!user) return;

    const { error } = await supabase
      .from('users')
      .update({
        full_name: formData.full_name,
        phone: formData.phone,
      })
      .eq('id', user.id);

    if (error) {
      alert('Error al actualizar perfil: ' + error.message);
    } else {
      alert('Perfil actualizado exitosamente');
      setEditMode(false);
    }
  };

  const getBookingStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'paid':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'pending':
        return <Clock className="text-yellow-600" size={20} />;
      case 'cancelled':
        return <XCircle className="text-red-600" size={20} />;
      default:
        return null;
    }
  };

  const getBookingStatusText = (status: string) => {
    const statusMap = {
      pending: 'Pendiente',
      confirmed: 'Confirmada',
      paid: 'Pagada',
      cancelled: 'Cancelada',
    };
    return statusMap[status as keyof typeof statusMap] || status;
  };

  const getBookingStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      paid: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const filterBookings = (type: 'upcoming' | 'past' | 'cancelled') => {
    const now = new Date();
    return bookings.filter((booking) => {
      const tourDate = new Date(booking.tour_date);

      if (type === 'cancelled') {
        return booking.status === 'cancelled';
      } else if (type === 'upcoming') {
        return tourDate >= now && booking.status !== 'cancelled';
      } else {
        return tourDate < now && booking.status !== 'cancelled';
      }
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Debes iniciar sesión para ver tu perfil</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-yellow-500 to-yellow-600 px-8 py-6">
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center">
                <User size={32} className="text-yellow-600" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  {formData.full_name || user.email}
                </h1>
                <p className="text-gray-700">{user.email}</p>
              </div>
            </div>
          </div>

          <div className="border-b">
            <div className="flex px-8">
              <button
                onClick={() => setActiveTab('profile')}
                className={`py-4 px-6 font-medium transition-colors border-b-2 ${
                  activeTab === 'profile'
                    ? 'border-yellow-500 text-yellow-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Mi Perfil
              </button>
              <button
                onClick={() => setActiveTab('bookings')}
                className={`py-4 px-6 font-medium transition-colors border-b-2 ${
                  activeTab === 'bookings'
                    ? 'border-yellow-500 text-yellow-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                Mis Reservas
              </button>
            </div>
          </div>

          <div className="p-8">
            {activeTab === 'profile' ? (
              <div className="max-w-2xl">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Información Personal</h2>
                  {!editMode && (
                    <button
                      onClick={() => setEditMode(true)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-gray-900 px-4 py-2 rounded-lg font-medium transition-colors"
                    >
                      Editar
                    </button>
                  )}
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nombre Completo
                    </label>
                    {editMode ? (
                      <input
                        type="text"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                      />
                    ) : (
                      <p className="text-gray-900">{formData.full_name || 'No especificado'}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                    <p className="text-gray-900">{user.email}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Teléfono
                    </label>
                    {editMode ? (
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                      />
                    ) : (
                      <p className="text-gray-900">{formData.phone || 'No especificado'}</p>
                    )}
                  </div>

                  {editMode && (
                    <div className="flex space-x-4 pt-4">
                      <button
                        onClick={() => setEditMode(false)}
                        className="px-6 py-2 border border-gray-300 rounded-lg font-medium text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        Cancelar
                      </button>
                      <button
                        onClick={handleUpdateProfile}
                        className="px-6 py-2 bg-yellow-500 hover:bg-yellow-600 text-gray-900 rounded-lg font-medium transition-colors"
                      >
                        Guardar Cambios
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-6">Mis Reservas</h2>

                {loading ? (
                  <div className="text-center py-12">
                    <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-gray-600">Cargando reservas...</p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                        <Calendar className="text-blue-600" size={20} />
                        <span>Próximas Reservas ({filterBookings('upcoming').length})</span>
                      </h3>
                      {filterBookings('upcoming').length === 0 ? (
                        <p className="text-gray-500 text-sm">No tienes reservas próximas</p>
                      ) : (
                        <div className="space-y-4">
                          {filterBookings('upcoming').map((booking) => (
                            <BookingCard
                              key={booking.id}
                              booking={booking}
                              onViewDetails={setSelectedBooking}
                              onRequestCancellation={handleRequestCancellation}
                              cancellationRequest={getCancellationRequest(booking.id)}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                        <CheckCircle className="text-green-600" size={20} />
                        <span>Reservas Pasadas ({filterBookings('past').length})</span>
                      </h3>
                      {filterBookings('past').length === 0 ? (
                        <p className="text-gray-500 text-sm">No tienes reservas pasadas</p>
                      ) : (
                        <div className="space-y-4">
                          {filterBookings('past').map((booking) => (
                            <BookingCard
                              key={booking.id}
                              booking={booking}
                              onViewDetails={setSelectedBooking}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                        <XCircle className="text-red-600" size={20} />
                        <span>Reservas Canceladas ({filterBookings('cancelled').length})</span>
                      </h3>
                      {filterBookings('cancelled').length === 0 ? (
                        <p className="text-gray-500 text-sm">No tienes reservas canceladas</p>
                      ) : (
                        <div className="space-y-4">
                          {filterBookings('cancelled').map((booking) => (
                            <BookingCard
                              key={booking.id}
                              booking={booking}
                              onViewDetails={setSelectedBooking}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          cancellationRequest={getCancellationRequest(selectedBooking.id)}
        />
      )}

      {showCancelModal && bookingToCancel && (
        <CancellationRequestModal
          isOpen={showCancelModal}
          onClose={() => {
            setShowCancelModal(false);
            setBookingToCancel(null);
          }}
          booking={bookingToCancel}
          onSuccess={handleCancellationSuccess}
        />
      )}
    </div>
  );
};

interface BookingCardProps {
  booking: BookingWithDetails;
  onViewDetails: (booking: BookingWithDetails) => void;
  onRequestCancellation?: (booking: BookingWithDetails) => void;
  cancellationRequest?: CancellationRequest;
}

const BookingCard: React.FC<BookingCardProps> = ({ booking, onViewDetails, onRequestCancellation, cancellationRequest }) => {
  const getBookingStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed':
      case 'paid':
        return <CheckCircle className="text-green-600" size={20} />;
      case 'pending':
        return <Clock className="text-yellow-600" size={20} />;
      case 'cancelled':
        return <XCircle className="text-red-600" size={20} />;
      default:
        return null;
    }
  };

  const getBookingStatusText = (status: string) => {
    const statusMap = {
      pending: 'Pendiente',
      confirmed: 'Confirmada',
      paid: 'Pagada',
      cancelled: 'Cancelada',
    };
    return statusMap[status as keyof typeof statusMap] || status;
  };

  const getBookingStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      paid: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="bg-gray-50 rounded-lg p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900 mb-1">{booking.tour.title}</h4>
          <p className="text-sm text-gray-600">{booking.tour.destination}</p>
        </div>
        <span className={`text-xs px-3 py-1 rounded-full ${getBookingStatusColor(booking.status)}`}>
          {getBookingStatusText(booking.status)}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
        <div>
          <span className="text-gray-600">Fecha del tour:</span>
          <p className="font-medium text-gray-900">
            {new Date(booking.tour_date).toLocaleDateString('es-ES', {
              weekday: 'short',
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </p>
        </div>
        <div>
          <span className="text-gray-600">Participantes:</span>
          <p className="font-medium text-gray-900">{booking.participants}</p>
        </div>
      </div>

      <div className="pt-3 border-t space-y-3">
        {cancellationRequest && (
          <div className={`p-2 rounded-lg text-xs ${
            cancellationRequest.status === 'pending' ? 'bg-yellow-50 text-yellow-800' :
            cancellationRequest.status === 'approved' ? 'bg-green-50 text-green-800' :
            'bg-red-50 text-red-800'
          }`}>
            <span className="font-medium">Solicitud de cancelación: </span>
            {cancellationRequest.status === 'pending' && 'Pendiente de revisión'}
            {cancellationRequest.status === 'approved' && 'Aprobada - Reembolso procesado'}
            {cancellationRequest.status === 'rejected' && 'Rechazada'}
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="text-lg font-bold text-gray-900">
            ${booking.total_price.toLocaleString()}
          </div>
          <div className="flex items-center space-x-2">
            {booking.status !== 'cancelled' && booking.tour.accepts_cancellations && !cancellationRequest && onRequestCancellation && (
              <button
                onClick={() => onRequestCancellation(booking)}
                className="text-red-600 hover:text-red-700 font-medium text-sm flex items-center space-x-1"
              >
                <AlertTriangle size={16} />
                <span>Cancelar</span>
              </button>
            )}
            <button
              onClick={() => onViewDetails(booking)}
              className="text-yellow-600 hover:text-yellow-700 font-medium text-sm flex items-center space-x-1"
            >
              <Eye size={16} />
              <span>Ver detalles</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

interface BookingDetailsModalProps {
  booking: BookingWithDetails;
  onClose: () => void;
  cancellationRequest?: CancellationRequest;
}

const BookingDetailsModal: React.FC<BookingDetailsModalProps> = ({ booking, onClose, cancellationRequest }) => {
  const getPaymentStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-gray-900">Detalles de Reserva</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X size={24} />
            </button>
          </div>
        </div>

        <div className="p-6 space-y-6">
          <div>
            <img
              src={booking.tour.image_url}
              alt={booking.tour.title}
              className="w-full h-48 object-cover rounded-lg mb-4"
            />
            <h3 className="text-xl font-bold text-gray-900 mb-2">{booking.tour.title}</h3>
            <p className="text-gray-600 mb-3">{booking.tour.description}</p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Destino</label>
              <p className="text-gray-900">{booking.tour.destination}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Duración</label>
              <p className="text-gray-900">{booking.tour.duration} días</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Fecha del Tour</label>
              <p className="text-gray-900">
                {new Date(booking.tour_date).toLocaleDateString('es-ES', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Participantes</label>
              <p className="text-gray-900">{booking.participants}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Método de Pago</label>
              <p className="text-gray-900">
                {booking.payment_method === 'stripe' ? 'Tarjeta de Crédito' : 'Transferencia Bancaria'}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-700">Estado del Pago</label>
              <span className={`text-xs px-2 py-1 rounded-full inline-block ${getPaymentStatusColor(booking.payment_status)}`}>
                {booking.payment_status === 'pending' ? 'Pendiente' :
                 booking.payment_status === 'completed' ? 'Completado' : 'Fallido'}
              </span>
            </div>
          </div>

          {booking.payment_method === 'transfer' && (
            <div className="bg-blue-50 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <FileText className="text-blue-600 flex-shrink-0 mt-1" size={20} />
                <div>
                  <p className="text-sm font-medium text-gray-900">Pago por Transferencia</p>
                  <p className="text-xs text-gray-600 mt-1">
                    {booking.transfer_validated
                      ? 'Tu comprobante ha sido validado por la agencia'
                      : 'Tu comprobante está siendo revisado por la agencia'}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">Precio por persona:</span>
              <span className="font-semibold">${booking.tour.price.toLocaleString()}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-600">Participantes:</span>
              <span className="font-semibold">{booking.participants}</span>
            </div>
            <div className="border-t pt-2">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">Total:</span>
                <span className="text-2xl font-bold text-yellow-600">
                  ${booking.total_price.toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div>
            <h4 className="font-medium text-gray-900 mb-3">Incluye:</h4>
            <div className="grid grid-cols-2 gap-2">
              {booking.tour.features.map((feature, index) => (
                <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                  <CheckCircle size={16} className="text-green-500 flex-shrink-0" />
                  <span>{feature}</span>
                </div>
              ))}
            </div>
          </div>

          {cancellationRequest && (
            <div className={`border-2 rounded-lg p-4 ${
              cancellationRequest.status === 'pending' ? 'border-yellow-300 bg-yellow-50' :
              cancellationRequest.status === 'approved' ? 'border-green-300 bg-green-50' :
              'border-red-300 bg-red-50'
            }`}>
              <h4 className="font-bold text-gray-900 mb-3 flex items-center space-x-2">
                <AlertTriangle size={20} />
                <span>Solicitud de Cancelación</span>
              </h4>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-700">Estado:</span>
                  <span className={`font-bold ${
                    cancellationRequest.status === 'pending' ? 'text-yellow-700' :
                    cancellationRequest.status === 'approved' ? 'text-green-700' :
                    'text-red-700'
                  }`}>
                    {cancellationRequest.status === 'pending' && 'Pendiente de revisión'}
                    {cancellationRequest.status === 'approved' && 'Aprobada'}
                    {cancellationRequest.status === 'rejected' && 'Rechazada'}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-700">Fecha de solicitud:</span>
                  <span className="text-gray-900">
                    {new Date(cancellationRequest.requested_at).toLocaleDateString('es-ES')}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-700">Teléfono:</span>
                  <span className="text-gray-900 font-mono">{cancellationRequest.phone_number}</span>
                </div>

                <div className="flex justify-between">
                  <span className="text-gray-700">CLABE:</span>
                  <span className="text-gray-900 font-mono">{cancellationRequest.clabe_account}</span>
                </div>

                {cancellationRequest.status === 'approved' && cancellationRequest.refund_proof_url && (
                  <div className="mt-4 pt-4 border-t border-green-200">
                    <p className="text-sm font-medium text-gray-900 mb-2">Comprobante de Reembolso:</p>
                    <a
                      href={cancellationRequest.refund_proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-green-600 hover:text-green-700 text-sm flex items-center space-x-1"
                    >
                      <Eye size={16} />
                      <span>Ver comprobante</span>
                    </a>
                  </div>
                )}

                {cancellationRequest.status === 'rejected' && cancellationRequest.admin_notes && (
                  <div className="mt-4 pt-4 border-t border-red-200">
                    <p className="text-sm font-medium text-gray-900 mb-2">Motivo del rechazo:</p>
                    <p className="text-sm text-gray-700 bg-white p-3 rounded">
                      {cancellationRequest.admin_notes}
                    </p>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
