import React, { useState } from 'react';
import { Shield, User, CheckCircle, AlertCircle } from 'lucide-react';
import { supabase } from '../lib/supabase';

const AdminSetup = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | ''>('');

  const promoteToAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const { error } = await supabase.rpc('promote_user_to_admin', {
        user_email: email
      });

      if (error) throw error;

      setMessage(`Usuario ${email} promovido a administrador exitosamente`);
      setMessageType('success');
      setEmail('');
    } catch (err: any) {
      setMessage(err.message || 'Error al promover usuario');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white rounded-xl shadow-lg p-6">
      <div className="text-center mb-6">
        <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Shield className="w-8 h-8 text-yellow-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Configurar Administrador</h2>
        <p className="text-gray-600 text-sm">
          Promover un usuario registrado a administrador
        </p>
      </div>

      <form onSubmit={promoteToAdmin} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Email del Usuario
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
              placeholder="usuario@email.com"
              required
            />
          </div>
        </div>

        {message && (
          <div className={`p-3 rounded-lg flex items-center space-x-2 ${
            messageType === 'success' 
              ? 'bg-green-50 border border-green-200 text-green-700' 
              : 'bg-red-50 border border-red-200 text-red-700'
          }`}>
            {messageType === 'success' ? (
              <CheckCircle size={20} />
            ) : (
              <AlertCircle size={20} />
            )}
            <span className="text-sm">{message}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 disabled:from-gray-300 disabled:to-gray-400 text-gray-900 py-3 px-4 rounded-lg font-semibold transition-all transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
              <span>Promoviendo...</span>
            </>
          ) : (
            <>
              <Shield size={20} />
              <span>Promover a Admin</span>
            </>
          )}
        </button>
      </form>

      <div className="mt-6 p-4 bg-blue-50 rounded-lg">
        <h3 className="font-medium text-blue-900 mb-2">Instrucciones:</h3>
        <ol className="text-sm text-blue-800 space-y-1">
          <li>1. Primero regístrate como usuario normal</li>
          <li>2. Usa este formulario para promoverte a admin</li>
          <li>3. Recarga la página para ver el Panel Admin</li>
        </ol>
      </div>
    </div>
  );
};

export default AdminSetup;