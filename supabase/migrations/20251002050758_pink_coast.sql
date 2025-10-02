/*
  # Agregar metadatos para integración con Stripe

  1. Nuevas columnas
    - `stripe_session_id` para vincular con Stripe checkout
    - `stripe_payment_intent_id` para rastrear el pago
  
  2. Índices para mejorar rendimiento de consultas
*/

-- Agregar columnas para integración con Stripe
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS stripe_session_id text,
ADD COLUMN IF NOT EXISTS stripe_payment_intent_id text;

-- Crear índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_bookings_stripe_session 
ON bookings(stripe_session_id);

CREATE INDEX IF NOT EXISTS idx_bookings_payment_status 
ON bookings(payment_status);

CREATE INDEX IF NOT EXISTS idx_bookings_user_email 
ON bookings(user_email);