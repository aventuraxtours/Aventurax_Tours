/*
  # Corregir políticas RLS para tours

  1. Políticas actualizadas
    - Eliminar políticas que dependen de la tabla users
    - Crear políticas simples basadas en email del usuario autenticado
    - Permitir operaciones CRUD para el admin (aventuraxtours@gmail.com)
    - Permitir lectura pública de tours activos

  2. Seguridad
    - Solo aventuraxtours@gmail.com puede crear/editar/eliminar tours
    - Todos pueden ver tours activos
    - Administrador puede ver todos los tours
*/

-- Eliminar políticas existentes
DROP POLICY IF EXISTS "Everyone can view active tours" ON tours;
DROP POLICY IF EXISTS "Only admins can insert tours" ON tours;
DROP POLICY IF EXISTS "Only admins can update tours" ON tours;
DROP POLICY IF EXISTS "Only admins can delete tours" ON tours;

-- Crear nuevas políticas basadas en email
CREATE POLICY "Everyone can view active tours"
  ON tours
  FOR SELECT
  TO public
  USING (
    status = 'active' OR 
    auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com'
  );

CREATE POLICY "Admin can insert tours"
  ON tours
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com');

CREATE POLICY "Admin can update tours"
  ON tours
  FOR UPDATE
  TO authenticated
  USING (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com')
  WITH CHECK (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com');

CREATE POLICY "Admin can delete tours"
  ON tours
  FOR DELETE
  TO authenticated
  USING (auth.jwt() ->> 'email' = 'aventuraxtours@gmail.com');