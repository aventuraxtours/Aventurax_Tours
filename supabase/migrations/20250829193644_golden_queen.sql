/*
  # Aventurax Tours Complete Database Schema

  1. New Tables
    - `users` - User profiles with authentication integration
      - `id` (uuid, primary key, references auth.users)
      - `email` (text, unique)
      - `full_name` (text)
      - `phone` (text, optional)
      - `role` (enum: user, admin)
      - `created_at` (timestamp)
    
    - `tours` - Tour listings with complete information
      - `id` (uuid, primary key)
      - `title` (text)
      - `description` (text)
      - `destination` (text)
      - `duration` (integer, days)
      - `price` (numeric)
      - `max_participants` (integer)
      - `current_participants` (integer, default 0)
      - `image_url` (text)
      - `features` (text array)
      - `available_dates` (text array)
      - `status` (enum: active, inactive, cancelled)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)
    
    - `bookings` - Tour reservations and payment tracking
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to users)
      - `tour_id` (uuid, foreign key to tours)
      - `booking_date` (timestamp)
      - `tour_date` (text)
      - `participants` (integer)
      - `total_price` (numeric)
      - `status` (enum: pending, confirmed, paid, cancelled)
      - `payment_status` (enum: pending, completed, failed)
      - `created_at` (timestamp)
      - `updated_at` (timestamp)

  2. Security
    - Enable RLS on all tables
    - Users can read/update their own profile data
    - All users can read active tours
    - Only admins can manage tours
    - Users can manage their own bookings
    - Admins can view all bookings

  3. Functions and Triggers
    - Auto-create user profile on auth signup
    - Update participant count when bookings are created/cancelled
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create custom types
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'user_role') THEN
        CREATE TYPE user_role AS ENUM ('user', 'admin');
    END IF;
END$$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'tour_status') THEN
        CREATE TYPE tour_status AS ENUM ('active', 'inactive', 'cancelled');
    END IF;
END$$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'booking_status') THEN
        CREATE TYPE booking_status AS ENUM ('pending', 'confirmed', 'paid', 'cancelled');
    END IF;
END$$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'payment_status') THEN
        CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed');
    END IF;
END$$;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email text UNIQUE NOT NULL,
    full_name text NOT NULL,
    phone text,
    role user_role DEFAULT 'user',
    created_at timestamptz DEFAULT now()
);

-- Tours table
CREATE TABLE IF NOT EXISTS tours (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    title text NOT NULL,
    description text NOT NULL,
    destination text NOT NULL,
    duration integer NOT NULL DEFAULT 1,
    price numeric(10,2) NOT NULL,
    max_participants integer NOT NULL DEFAULT 10,
    current_participants integer DEFAULT 0,
    image_url text NOT NULL,
    features text[] DEFAULT '{}',
    available_dates text[] DEFAULT '{}',
    status tour_status DEFAULT 'active',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Bookings table
CREATE TABLE IF NOT EXISTS bookings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tour_id uuid NOT NULL REFERENCES tours(id) ON DELETE CASCADE,
    booking_date timestamptz DEFAULT now(),
    tour_date text NOT NULL,
    participants integer NOT NULL DEFAULT 1,
    total_price numeric(10,2) NOT NULL,
    status booking_status DEFAULT 'pending',
    payment_status payment_status DEFAULT 'pending',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tours ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for users
CREATE POLICY "Users can view their own profile" ON users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON users
    FOR UPDATE USING (auth.uid() = id);

-- RLS Policies for tours
CREATE POLICY "Everyone can view active tours" ON tours
    FOR SELECT USING (status = 'active' OR auth.uid() IN (
        SELECT id FROM users WHERE role = 'admin'
    ));

CREATE POLICY "Only admins can insert tours" ON tours
    FOR INSERT WITH CHECK (auth.uid() IN (
        SELECT id FROM users WHERE role = 'admin'
    ));

CREATE POLICY "Only admins can update tours" ON tours
    FOR UPDATE USING (auth.uid() IN (
        SELECT id FROM users WHERE role = 'admin'
    ));

CREATE POLICY "Only admins can delete tours" ON tours
    FOR DELETE USING (auth.uid() IN (
        SELECT id FROM users WHERE role = 'admin'
    ));

-- RLS Policies for bookings
CREATE POLICY "Users can view their own bookings" ON bookings
    FOR SELECT USING (
        auth.uid() = user_id OR 
        auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
    );

CREATE POLICY "Users can insert their own bookings" ON bookings
    FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own bookings" ON bookings
    FOR UPDATE USING (
        auth.uid() = user_id OR 
        auth.uid() IN (SELECT id FROM users WHERE role = 'admin')
    );

-- Function to handle new user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS trigger AS $$
BEGIN
    INSERT INTO users (id, email, full_name, role)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data->>'full_name', new.email),
        'user'
    );
    RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for new user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- Function to update tour participant count
CREATE OR REPLACE FUNCTION update_tour_participants()
RETURNS trigger AS $$
BEGIN
    IF TG_OP = 'INSERT' AND NEW.status != 'cancelled' THEN
        UPDATE tours 
        SET current_participants = current_participants + NEW.participants
        WHERE id = NEW.tour_id;
    ELSIF TG_OP = 'UPDATE' THEN
        IF OLD.status != 'cancelled' AND NEW.status = 'cancelled' THEN
            UPDATE tours 
            SET current_participants = current_participants - OLD.participants
            WHERE id = OLD.tour_id;
        ELSIF OLD.status = 'cancelled' AND NEW.status != 'cancelled' THEN
            UPDATE tours 
            SET current_participants = current_participants + NEW.participants
            WHERE id = NEW.tour_id;
        END IF;
    ELSIF TG_OP = 'DELETE' AND OLD.status != 'cancelled' THEN
        UPDATE tours 
        SET current_participants = current_participants - OLD.participants
        WHERE id = OLD.tour_id;
    END IF;
    RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Trigger for tour participant count
DROP TRIGGER IF EXISTS booking_participants_trigger ON bookings;
CREATE TRIGGER booking_participants_trigger
    AFTER INSERT OR UPDATE OR DELETE ON bookings
    FOR EACH ROW EXECUTE FUNCTION update_tour_participants();

-- Insert sample tours
INSERT INTO tours (title, description, destination, duration, price, max_participants, image_url, features, available_dates) VALUES
('Machu Picchu Express', 'Descubre la ciudadela perdida de los Incas en una aventura de 3 días inolvidable. Incluye tren panorámico, guía especializado y hospedaje.', 'Cusco, Perú', 3, 899.99, 15, 'https://images.pexels.com/photos/2356045/pexels-photo-2356045.jpeg', 
ARRAY['Tren panorámico', 'Guía certificado', 'Hospedaje incluido', 'Todas las comidas', 'Seguro de viaje'], 
ARRAY['2025-03-15', '2025-03-22', '2025-04-05', '2025-04-12']),

('Safari Africano', 'Experimenta la vida salvaje de África en un safari de lujo de 7 días. Observa los Big Five en su hábitat natural.', 'Serengeti, Tanzania', 7, 2499.99, 8, 'https://images.pexels.com/photos/3551355/pexels-photo-3551355.jpeg', 
ARRAY['Lodge de lujo', 'Vehículo 4x4 privado', 'Guía naturalista', 'Todas las comidas', 'Vuelos internos'], 
ARRAY['2025-03-10', '2025-03-24', '2025-04-07', '2025-04-21']),

('Islas Galápagos', 'Navega por las islas encantadas donde Darwin desarrolló su teoría de la evolución. 5 días de naturaleza única.', 'Galápagos, Ecuador', 5, 1799.99, 12, 'https://images.pexels.com/photos/3250530/pexels-photo-3250530.jpeg', 
ARRAY['Crucero naturalista', 'Snorkel incluido', 'Guía biólogo', 'Pensión completa', 'Equipos de buceo'], 
ARRAY['2025-03-08', '2025-03-29', '2025-04-19', '2025-05-10']),

('Aurora Boreal', 'Observa las luces del norte en Laponia finlandesa. 4 días de magia invernal con hospedaje en iglú de cristal.', 'Rovaniemi, Finlandia', 4, 1299.99, 10, 'https://images.pexels.com/photos/1933316/pexels-photo-1933316.jpeg', 
ARRAY['Iglú de cristal', 'Safari en trineo', 'Comida lapona', 'Ropa térmica', 'Fotografía profesional'], 
ARRAY['2025-02-15', '2025-02-28', '2025-03-15', '2025-03-28']),

('Tokio Moderno', 'Sumérgete en la cultura japonesa moderna y tradicional. 6 días explorando Tokio, Kyoto y Osaka.', 'Tokio, Japón', 6, 1599.99, 20, 'https://images.pexels.com/photos/2506923/pexels-photo-2506923.jpeg', 
ARRAY['Jr Pass incluido', 'Ryokan tradicional', 'Ceremonia del té', 'Mercado de pescado', 'Templos históricos'], 
ARRAY['2025-03-20', '2025-04-03', '2025-04-17', '2025-05-01']),

('Patagonia Salvaje', 'Trekking en la Patagonia argentina y chilena. 8 días de paisajes extraordinarios y aventura pura.', 'El Calafate, Argentina', 8, 1899.99, 12, 'https://images.pexels.com/photos/1365425/pexels-photo-1365425.jpeg', 
ARRAY['Equipo de trekking', 'Refugios de montaña', 'Guía de alta montaña', 'Todas las comidas', 'Transporte 4x4'], 
ARRAY['2025-03-05', '2025-03-19', '2025-04-02', '2025-04-16']);

-- Create admin user (this will be created when someone signs up with this email)
-- The trigger will automatically create the user profile