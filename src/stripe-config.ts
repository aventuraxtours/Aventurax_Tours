export interface StripeProduct {
  id: string;
  priceId: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  mode: 'payment' | 'subscription';
}

export const stripeProducts: StripeProduct[] = [
  {
    id: 'prod_T9ybcGR6hgjbz6',
    priceId: 'price_1SDeefB2ZboKFT1qmOLNVEbx',
    name: 'Tour Tlaxcala',
    description: 'Experiencia única en Tlaxcala con guía especializado - Pago de reserva',
    price: 1150.00,
    currency: 'MXN',
    mode: 'payment'
  }
];

export const getProductById = (id: string): StripeProduct | undefined => {
  return stripeProducts.find(product => product.id === id);
};

export const getProductByPriceId = (priceId: string): StripeProduct | undefined => {
  return stripeProducts.find(product => product.priceId === priceId);
};