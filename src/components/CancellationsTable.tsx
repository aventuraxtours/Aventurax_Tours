import React, { useState, useEffect } from 'react';
import { X, CheckCircle, XCircle, Upload, AlertTriangle, Eye, Phone, CreditCard } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { CancellationRequestWithDetails } from '../types';

const CancellationsTable = () => {
  const [cancellations, setCancellations] = useState<CancellationRequestWithDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedCancellation, setSelectedCancellation] = useState<CancellationRequestWithDetails | null>(null);
  const [refundProof, setRefundProof] = useState<File | null>(null);
  const [rejectNotes, setRejectNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  useEffect(() => {
    loadCancellations();
  }, []);

  const loadCancellations = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('cancellation_requests')
      .select(`
        *,
        booking:bookings(
          *,
          tour:tours(*)
        )
      `)
      .order('requested_at', { ascending: false });

    if (!error && data) {
      setCancellations(data as any);
    }
    setLoading(false);
  };

  const handleApprove = async (cancellationId: string) => {
    if (!refundProof) {
      alert('Por favor sube el comprobante de reembolso');
      return;
    }

    setIsProcessing(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuario no autenticado');

      const fileExt = refundProof.name.split('.').pop();
      const fileName = `${cancellationId}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('refund-proofs')
        .upload(fileName, refundProof);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('refund-proofs')
        .getPublicUrl(fileName);

      const refundProofUrl = urlData.publicUrl;

      const cancellation = cancellations.find(c => c.id === cancellationId);
      if (!cancellation) throw new Error('Solicitud no encontrada');

      const { error: updateError } = await supabase
        .from('cancellation_requests')
        .update({
          status: 'approved',
          refund_proof_url: refundProofUrl,
          processed_at: new Date().toISOString(),
          processed_by: user.id,
        })
        .eq('id', cancellationId);

      if (updateError) throw updateError;

      const { error: bookingError } = await supabase
        .from('bookings')
        .update({ status: 'cancelled' })
        .eq('id', cancellation.booking_id);

      if (bookingError) throw bookingError;

      alert('Solicitud aprobada exitosamente');
      setRefundProof(null);
      setSelectedCancellation(null);
      await new Promise(resolve => setTimeout(resolve, 300));
      await loadCancellations();
    } catch (err: any) {
      alert('Error al aprobar: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async (cancellationId: string) => {
    if (!rejectNotes.trim()) {
      alert('Por favor proporciona una justificación para el rechazo');
      return;
    }

    setIsProcessing(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Usuario no autenticado');

      const { error } = await supabase
        .from('cancellation_requests')
        .update({
          status: 'rejected',
          admin_notes: rejectNotes,
          processed_at: new Date().toISOString(),
          processed_by: user.id,
        })
        .eq('id', cancellationId);

      if (error) throw error;

      alert('Solicitud rechazada');
      setRejectNotes('');
      setSelectedCancellation(null);
      await new Promise(resolve => setTimeout(resolve, 300));
      await loadCancellations();
    } catch (err: any) {
      alert('Error al rechazar: ' + err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredCancellations = cancellations.filter(c => {
    if (filterStatus === 'all') return true;
    return c.status === filterStatus;
  });

  const getStatusColor = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
    };
    return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Cargando solicitudes...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as any)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
          >
            <option value="all">Todas las solicitudes</option>
            <option value="pending">Pendientes</option>
            <option value="approved">Aprobadas</option>
            <option value="rejected">Rechazadas</option>
          </select>
        </div>

        <div className="text-sm text-gray-600">
          Total: {filteredCancellations.length} solicitudes
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Cliente</th>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Tour</th>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Monto</th>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Fecha Solicitud</th>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Estado</th>
              <th className="text-left py-4 px-6 font-medium text-gray-700">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {filteredCancellations.map((cancellation) => (
              <tr key={cancellation.id} className="border-t hover:bg-gray-50 transition-colors">
                <td className="py-4 px-6">
                  <div>
                    <div className="font-medium text-gray-900">{cancellation.booking.user_name}</div>
                    <div className="text-sm text-gray-600">{cancellation.booking.user_email}</div>
                  </div>
                </td>
                <td className="py-4 px-6">
                  <div>
                    <div className="font-medium text-gray-900">{cancellation.booking.tour.title}</div>
                    <div className="text-sm text-gray-600">
                      {new Date(cancellation.booking.tour_date).toLocaleDateString('es-ES')}
                    </div>
                  </div>
                </td>
                <td className="py-4 px-6 font-medium text-gray-900">
                  ${cancellation.booking.total_price.toLocaleString()}
                </td>
                <td className="py-4 px-6 text-sm text-gray-600">
                  {new Date(cancellation.requested_at).toLocaleDateString('es-ES')}
                </td>
                <td className="py-4 px-6">
                  <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(cancellation.status)}`}>
                    {cancellation.status === 'pending' ? 'Pendiente' :
                     cancellation.status === 'approved' ? 'Aprobada' : 'Rechazada'}
                  </span>
                </td>
                <td className="py-4 px-6">
                  <button
                    onClick={() => setSelectedCancellation(cancellation)}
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

      {filteredCancellations.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500">No hay solicitudes para mostrar</p>
        </div>
      )}

      {selectedCancellation && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Solicitud de Cancelación</h2>
              <button
                onClick={() => {
                  setSelectedCancellation(null);
                  setRefundProof(null);
                  setRejectNotes('');
                }}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Cliente</label>
                  <p className="text-gray-900">{selectedCancellation.booking.user_name}</p>
                  <p className="text-sm text-gray-600">{selectedCancellation.booking.user_email}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700">Tour</label>
                  <p className="text-gray-900">{selectedCancellation.booking.tour.title}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center space-x-1">
                    <Phone size={14} />
                    <span>Teléfono</span>
                  </label>
                  <p className="text-gray-900 font-mono">{selectedCancellation.phone_number}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 flex items-center space-x-1">
                    <CreditCard size={14} />
                    <span>CLABE</span>
                  </label>
                  <p className="text-gray-900 font-mono">{selectedCancellation.clabe_account}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Monto a reembolsar:</span>
                  <span className="text-2xl font-bold text-gray-900">
                    ${selectedCancellation.booking.total_price.toLocaleString()}
                  </span>
                </div>
              </div>

              {selectedCancellation.status === 'pending' && (
                <div className="space-y-4 border-t pt-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Aprobar Solicitud
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                      <input
                        type="file"
                        accept="image/*,.pdf"
                        onChange={(e) => setRefundProof(e.target.files?.[0] || null)}
                        className="hidden"
                        id="refund-proof"
                      />
                      <label htmlFor="refund-proof" className="cursor-pointer">
                        <Upload className="mx-auto mb-2 text-gray-400" size={32} />
                        {refundProof ? (
                          <div className="text-sm text-gray-900 font-medium">{refundProof.name}</div>
                        ) : (
                          <>
                            <div className="text-sm text-gray-900 font-medium mb-1">
                              Subir comprobante de reembolso
                            </div>
                            <div className="text-xs text-gray-500">
                              PNG, JPG o PDF (Máx. 5MB)
                            </div>
                          </>
                        )}
                      </label>
                    </div>
                    <button
                      onClick={() => handleApprove(selectedCancellation.id)}
                      disabled={!refundProof || isProcessing}
                      className="mt-3 w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                      <CheckCircle size={20} />
                      <span>{isProcessing ? 'Procesando...' : 'Aprobar y Procesar Reembolso'}</span>
                    </button>
                  </div>

                  <div className="border-t pt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Rechazar Solicitud
                    </label>
                    <textarea
                      value={rejectNotes}
                      onChange={(e) => setRejectNotes(e.target.value)}
                      className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-red-500 focus:border-red-500"
                      rows={4}
                      placeholder="Proporciona una justificación del rechazo..."
                    />
                    <button
                      onClick={() => handleReject(selectedCancellation.id)}
                      disabled={!rejectNotes.trim() || isProcessing}
                      className="mt-3 w-full bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white py-3 px-4 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed flex items-center justify-center space-x-2"
                    >
                      <XCircle size={20} />
                      <span>{isProcessing ? 'Procesando...' : 'Rechazar Solicitud'}</span>
                    </button>
                  </div>
                </div>
              )}

              {selectedCancellation.status === 'approved' && selectedCancellation.refund_proof_url && (
                <div className="border-t pt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Comprobante de Reembolso
                  </label>
                  <a
                    href={selectedCancellation.refund_proof_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-600 hover:text-green-700 flex items-center space-x-2"
                  >
                    <Eye size={16} />
                    <span>Ver comprobante</span>
                  </a>
                </div>
              )}

              {selectedCancellation.status === 'rejected' && selectedCancellation.admin_notes && (
                <div className="border-t pt-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Motivo del Rechazo
                  </label>
                  <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">
                    {selectedCancellation.admin_notes}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CancellationsTable;
