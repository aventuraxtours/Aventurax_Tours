import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Eye, MoreVertical, Filter, Copy } from 'lucide-react';
import { useTours } from '../hooks/useTours';
import { useBookings } from '../hooks/useBookings';
import { Tour } from '../types';
import TourForm from './TourForm';
import BookingsTable from './BookingsTable';
import CancellationsTable from './CancellationsTable';
import AgencySettingsPanel from './AgencySettingsPanel';

const AdminPanel = () => {
  const [activeTab, setActiveTab] = useState<'tours' | 'bookings' | 'cancellations' | 'settings'>('tours');
  const [showTourForm, setShowTourForm] = useState(false);
  const [editingTour, setEditingTour] = useState<Tour | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'inactive'>('all');

  const { tours, loading: toursLoading, deleteTour, duplicateTour } = useTours();
  const { bookings, loading: bookingsLoading } = useBookings();

  const filteredTours = tours.filter(tour => {
    if (filterStatus === 'all') return true;
    return tour.status === filterStatus;
  });

  const handleDeleteTour = async (id: string, title: string) => {
    if (window.confirm(`¿Estás seguro de que quieres eliminar el tour "${title}"? Esta acción no se puede deshacer.`)) {
      const { error } = await deleteTour(id);
      if (error) {
        alert('Error al eliminar el tour: ' + error);
      } else {
        alert('Tour eliminado exitosamente');
      }
    }
  };

  const handleDuplicateTour = async (id: string) => {
    const { error } = await duplicateTour(id);
    if (error) {
      alert('Error al duplicar el tour: ' + error);
    } else {
      alert('Tour duplicado exitosamente. Ahora puedes editarlo para cambiar las fechas.');
    }
  };

  const handleEditTour = (tour: Tour) => {
    setEditingTour(tour);
    setShowTourForm(true);
  };

  const handleAddTour = () => {
    setEditingTour(null);
    setShowTourForm(true);
  };

  const closeModal = () => {
    setShowTourForm(false);
    setEditingTour(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Panel de Administración</h1>
          <p className="text-gray-600">Gestiona tours, reservas y configuraciones de Aventurax</p>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200 mb-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setActiveTab('tours')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'tours'
                  ? 'border-yellow-500 text-yellow-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Tours ({tours.length})
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'bookings'
                  ? 'border-yellow-500 text-yellow-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Reservas ({bookings.length})
            </button>
            <button
              onClick={() => setActiveTab('cancellations')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'cancellations'
                  ? 'border-yellow-500 text-yellow-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Cancelaciones
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'settings'
                  ? 'border-yellow-500 text-yellow-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Configuración
            </button>
          </nav>
        </div>

        {/* Content */}
        {activeTab === 'tours' && (
          <div>
            {/* Tours Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
              <div className="flex items-center space-x-4">
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value as any)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
                >
                  <option value="all">Todos los tours</option>
                  <option value="active">Activos</option>
                  <option value="inactive">Inactivos</option>
                </select>
              </div>
              <button
                onClick={handleAddTour}
                className="bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 text-gray-900 px-4 py-2 rounded-lg font-medium flex items-center space-x-2 transition-all transform hover:scale-105"
              >
                <Plus size={20} />
                <span>Nuevo Tour</span>
              </button>
            </div>

            {/* Tours Grid */}
            {toursLoading ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-gray-600">Cargando tours...</p>
              </div>
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {filteredTours.map((tour) => (
                  <div key={tour.id} className="bg-white rounded-xl shadow-lg overflow-hidden">
                    <div className="relative">
                      <img 
                        src={tour.image_url} 
                        alt={tour.title}
                        className="w-full h-48 object-cover"
                      />
                      <div className="absolute top-4 right-4 space-x-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          tour.status === 'active' ? 'bg-green-100 text-green-800' :
                          tour.status === 'inactive' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {tour.status}
                        </span>
                      </div>
                    </div>
                    
                    <div className="p-6">
                      <h3 className="text-lg font-bold text-gray-900 mb-2">{tour.title}</h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{tour.description}</p>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                        <div>Destino: {tour.destination}</div>
                        <div>Duración: {tour.duration} días</div>
                        <div>Precio: ${tour.price.toLocaleString()}</div>
                        <div>Participantes: {tour.current_participants}/{tour.max_participants}</div>
                      </div>

                      <div className="space-y-3 border-t pt-3">
                        <div className="flex items-center justify-between">
                          <div className="text-lg font-bold text-gray-900">
                            ${tour.price.toLocaleString()}
                          </div>
                          <div className="flex space-x-1">
                            <button
                              onClick={() => handleEditTour(tour)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Editar tour"
                            >
                              <Edit2 size={18} />
                            </button>
                            <button
                              onClick={() => handleDuplicateTour(tour.id)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                              title="Duplicar tour"
                            >
                              <Copy size={18} />
                            </button>
                            <button
                              onClick={() => handleDeleteTour(tour.id, tour.title)}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="Eliminar tour"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                          <div>Editar para cambiar detalles</div>
                          <div>Duplicar para nuevas fechas</div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'bookings' && (
          <BookingsTable bookings={bookings} loading={bookingsLoading} />
        )}

        {activeTab === 'cancellations' && (
          <CancellationsTable />
        )}

        {activeTab === 'settings' && (
          <AgencySettingsPanel />
        )}
      </div>

      {/* Tour Form Modal */}
      {showTourForm && (
        <TourForm
          key={editingTour?.id || 'new'}
          isOpen={showTourForm}
          onClose={closeModal}
          tour={editingTour}
        />
      )}
    </div>
  );
};

export default AdminPanel;