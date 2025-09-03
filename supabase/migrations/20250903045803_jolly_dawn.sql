/*
  # Remove conflicting user creation trigger

  1. Changes
    - Drop the `on_auth_user_created` trigger that automatically creates user profiles
    - Drop the `handle_new_user` function that was causing the database error
    
  2. Reason
    - The trigger was conflicting with client-side user profile creation
    - This was causing "Database error saving new user" during signup
    - Client-side logic in useAuth.tsx already handles user profile creation properly
*/

-- Remove the trigger that automatically creates user profiles
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Remove the function that handles new user creation
DROP FUNCTION IF EXISTS public.handle_new_user();