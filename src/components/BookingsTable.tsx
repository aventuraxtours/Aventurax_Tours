import React, { useState } from 'react';
import { Eye, Filter, Download, User, Calendar, DollarSign } from 'lucide-react';
import { BookingWithDetails } from '../types';
import { useBookings } from '../hooks/useBookings';

interface BookingsTableProps {
  bookings: BookingWithDetails[];
  loading: boolean;
}

const BookingsTable: React.FC<BookingsTableProps> = ({ bookings, loading }) => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'confirmed' | 'paid' | 'cancelled'>('all');
  const [selectedBooking, setSelectedBooking] = useState<BookingWithDetails | null>(null);
  const { updateBookingStatus } = useBookings();

  const filteredBookings = bookings.filter(booking => {
    if (filterStatus === 'all') return true;
    return booking.status === filterStatus;
  });

  const handleStatusChange = async (bookingId: string, newStatus: any) => {
    const { error } = await updateBookingStatus(bookingId, newStatus);
    if (error) {
      alert('Error al actualizar el estado: ' + error);
    }
  };

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      paid: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Cargando reservas...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Filters */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="all">Todas las reservas</option>
            <option value="pending">Pendientes</option>
            <option value="confirmed">Confirmadas</option>
            <option value="paid">Pagadas</option>
            <option value="cancelled">Canceladas</option>
          </select>
        </div>
        
        <div className="text-sm text-gray-600">
          Total: {filteredBookings.length} reservas
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-xl shadow-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Cliente</th>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Tour</th>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Fecha</th>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Participantes</th>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Total</th>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Estado</th>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Pago</th>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredBookings.map((booking) => (
              <tr key={booking.id} className="border-t hover:bg-gray-50 transition-colors">
                <td className="py-4 px-6">
                  <div>
                    <div className="font-medium text-gray-900">{booking.user.full_name}</div>
                    <div className="text-sm text-gray-600">{booking.user.email}</div>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <div>
                    <div className="font-medium text-gray-900">{booking.tour.title}</div>
                    <div className="text-sm text-gray-600">{booking.tour.destination}</div>
                  </div>
                </td>
                <td className="py-4 px-6 text-sm text-gray-600">
                  {new Date(booking.tour_date).toLocaleDateString('es-ES')}
                </td>
                <td className="py-4 px-6 text-sm text-gray-600">
                  {booking.participants}
                </td>
                <td className="py-4 px-6 font-medium text-gray-900">
                  ${booking.total_price.toLocaleString()}
                </td>
                <td className="py-4 px-6">
                  <select
                    value={booking.status}
                    onChange={(e) => handleStatusChange(booking.id, e.target.value)}
                    className={`text-xs px-2 py-1 rounded-full border-0 ${getStatusColor(booking.status)}`}
                  >
                    <option value="pending">Pendiente</option>
                    <option value="confirmed">Confirmada</option>
                    <option value="paid">Pagada</option>
                    <option value="cancelled">Cancelada</option>
                  </select>
                </td>
                <td className="py-4 px-6">
                  <span className={`text-xs px-2 py-1 rounded-full ${getPaymentStatusColor(booking.payment_status)}`}>
                    {booking.payment_status === 'pending' ? 'Pendiente' : 
                     booking.payment_status === 'completed' ? 'Completado' : 'Fallido'}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <button
                    onClick={() => setSelectedBooking(booking)}
                    className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-colors"
                    title="Ver detalles"
                  >
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {filteredBookings.map((booking) => (
          <div key={booking.id} className="bg-white rounded-lg shadow-lg p-4">
            <div className="flex justify-between items-start mb-3">
              <div>
                <h3 className="font-medium text-gray-900">{booking.user.full_name}</h3>
                <p className="text-sm text-gray-600">{booking.user.email}</p>
              </div>
              <div className="text-right">
                <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(booking.status)}`}>
                  {booking.status}
                </span>
              </div>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex items-center space-x-2">
                <Calendar size={16} className="text-gray-400" />
                <span>{booking.tour.title}</span>
              </div>
              <div className="flex items-center space-x-2">
                <Users size={16} className="text-gray-400" />
                <span>{booking.participants} participantes</span>
              </div>
              <div className="flex items-center space-x-2">
                <DollarSign size={16} className="text-gray-400" />
                <span className="font-medium">${booking.total_price.toLocaleString()}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Details Modal */}
      {selectedBooking && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Detalles de Reserva</h2>
              <button 
                onClick={() => setSelectedBooking(null)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Cliente</label>
                  <p className="text-gray-900">{selectedBooking.user.full_name}</p>
                  <p className="text-sm text-gray-600">{selectedBooking.user.email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Tour</label>
                  <p className="text-gray-900">{selectedBooking.tour.title}</p>
                  <p className="text-sm text-gray-600">{selectedBooking.tour.destination}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Fecha del Tour</label>
                  <p className="text-gray-900">{new Date(selectedBooking.tour_date).toLocaleDateString('es-ES')}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Participantes</label>
                  <p className="text-gray-900">{selectedBooking.participants}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Total</label>
                  <p className="text-gray-900 font-bold">${selectedBooking.total_price.toLocaleString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {filteredBookings.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No hay reservas para mostrar</p>
        </div>
      )}
    </div>
  );
};

export default BookingsTable;