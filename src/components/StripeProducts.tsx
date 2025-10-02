import React, { useState } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';
import { useStripe } from '../hooks/useStripe';
import { stripeProducts } from '../stripe-config';

const StripeProducts = () => {
  const { createCheckoutSession } = useStripe();
  const [loadingProductId, setLoadingProductId] = useState<string | null>(null);

  const handlePurchase = async (priceId: string, mode: 'payment' | 'subscription', productId: string) => {
    setLoadingProductId(productId);
    try {
      await createCheckoutSession(priceId, mode);
    } catch (error) {
      console.error('Error creating checkout session:', error);
      alert('Error al procesar el pago. Por favor intenta de nuevo.');
    } finally {
      setLoadingProductId(null);
    }
  };

  const formatPrice = (price: number, currency: string) => {
    const symbol = currency === 'MXN' ? 'MX$' : '$';
    return `${symbol}${price.toLocaleString()}`;
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">Tours Disponibles</h2>
        <p className="text-gray-600">Selecciona tu experiencia perfecta</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {stripeProducts.map((product) => (
          <div key={product.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
            <div className="p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-2">{product.name}</h3>
              <p className="text-gray-600 mb-4">{product.description}</p>
              
              <div className="mb-6">
                <div className="text-3xl font-bold text-yellow-600">
                  {formatPrice(product.price, product.currency)}
                </div>
                <div className="text-sm text-gray-500">
                  {product.mode === 'subscription' ? 'por mes' : 'pago único'}
                </div>
              </div>

              <button
                onClick={() => handlePurchase(product.priceId, product.mode, product.id)}
                disabled={loadingProductId === product.id}
                className="w-full bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-600 hover:to-yellow-700 disabled:from-gray-300 disabled:to-gray-400 text-gray-900 py-3 px-4 rounded-lg font-semibold transition-all transform hover:scale-105 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center space-x-2"
              >
                {loadingProductId === product.id ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Procesando...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    <span>
                      {product.mode === 'subscription' ? 'Suscribirse' : 'Comprar Ahora'}
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StripeProducts;