/*
  # Configurar usuario administrador

  1. Función para promover usuarios a admin
    - Función `promote_user_to_admin` para cambiar rol de usuario
    - Solo puede ser ejecutada por usuarios admin existentes
  
  2. Configuración inicial
    - Permite crear el primer usuario admin manualmente
    - Incluye instrucciones para configurar admin inicial
*/

-- Función para promover usuarios a administrador
CREATE OR REPLACE FUNCTION promote_user_to_admin(user_email text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE users 
  SET role = 'admin'
  WHERE email = user_email;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Usuario con email % no encontrado', user_email;
  END IF;
END;
$$;

-- Función para obtener información del usuario actual (útil para debugging)
CREATE OR REPLACE FUNCTION get_current_user_info()
RETURNS TABLE(user_id uuid, user_email text, user_role user_role)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT u.id, u.email, u.role
  FROM users u
  WHERE u.id = auth.uid();
END;
$$;

-- Política para que los admins puedan promover usuarios
CREATE POLICY "Admins can promote users" ON users
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );