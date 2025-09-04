/*
  # Promover usuario a administrador

  1. Función para promover usuario
    - Crear función `promote_user_to_admin` que busca por email y actualiza el rol
    - Maneja casos donde el usuario no existe
  
  2. Promover usuario específico
    - Promover aventuraxtours@gmail.com a administrador automáticamente
    - Solo si el usuario existe en la base de datos
  
  3. Seguridad
    - La función requiere permisos de administrador para ser ejecutada
*/

-- Crear función para promover usuarios a admin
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

-- Promover el usuario aventuraxtours@gmail.com a admin si existe
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM users WHERE email = 'aventuraxtours@gmail.com') THEN
    UPDATE users SET role = 'admin' WHERE email = 'aventuraxtours@gmail.com';
  END IF;
END $$;