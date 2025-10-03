/*
  # Hacer público el bucket de comprobantes de pago

  1. Cambios
    - Actualizar bucket 'payment-proofs' a público
    - Esto permite que las URLs públicas funcionen correctamente
    - Las políticas RLS siguen controlando quién puede subir/ver archivos
*/

-- Actualizar el bucket para que sea público
UPDATE storage.buckets 
SET public = true 
WHERE id = 'payment-proofs';