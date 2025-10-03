/*
  # Sistema de Pago por Transferencia Bancaria

  1. Modificaciones a la tabla bookings
    - `payment_method` (text): Método de pago utilizado ('stripe' o 'transfer')
    - `transfer_proof_url` (text): URL del comprobante de pago subido por el usuario
    - `transfer_validated` (boolean): Indica si el comprobante fue validado por la agencia
    - `transfer_validated_at` (timestamptz): Fecha y hora de validación del comprobante
    - `transfer_validated_by` (uuid): ID del administrador que validó el comprobante

  2. Storage Bucket
    - Crear bucket `payment-proofs` para almacenar comprobantes de pago
    - Configurar políticas de acceso:
      - Usuarios autenticados pueden subir sus propios comprobantes
      - Administradores pueden ver todos los comprobantes

  3. Índices
    - Índice en payment_method para búsquedas rápidas
    - Índice en transfer_validated para filtrar por validación

  4. Seguridad
    - Políticas RLS para bucket de comprobantes
*/

-- Agregar columnas para pago por transferencia
ALTER TABLE bookings 
ADD COLUMN IF NOT EXISTS payment_method text DEFAULT 'stripe' CHECK (payment_method IN ('stripe', 'transfer')),
ADD COLUMN IF NOT EXISTS transfer_proof_url text,
ADD COLUMN IF NOT EXISTS transfer_validated boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS transfer_validated_at timestamptz,
ADD COLUMN IF NOT EXISTS transfer_validated_by uuid REFERENCES auth.users(id);

-- Crear índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_bookings_payment_method 
ON bookings(payment_method);

CREATE INDEX IF NOT EXISTS idx_bookings_transfer_validated 
ON bookings(transfer_validated) WHERE payment_method = 'transfer';

-- Crear bucket para comprobantes de pago
INSERT INTO storage.buckets (id, name, public)
VALUES ('payment-proofs', 'payment-proofs', false)
ON CONFLICT (id) DO NOTHING;

-- Política: Usuarios autenticados pueden subir archivos con su user_id en el path
CREATE POLICY "Users can upload own payment proofs"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'payment-proofs' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Política: Usuarios pueden ver sus propios comprobantes
CREATE POLICY "Users can view own payment proofs"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'payment-proofs' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Política: Administradores pueden ver todos los comprobantes
CREATE POLICY "Admins can view all payment proofs"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'payment-proofs' 
  AND EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = auth.uid() 
    AND users.role = 'admin'
  )
);

-- Política: Administradores pueden eliminar comprobantes
CREATE POLICY "Admins can delete payment proofs"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'payment-proofs' 
  AND EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = auth.uid() 
    AND users.role = 'admin'
  )
);