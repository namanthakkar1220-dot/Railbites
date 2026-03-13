-- Add email column to users table
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS email text;

-- Add email column to food_orders table
ALTER TABLE public.food_orders ADD COLUMN IF NOT EXISTS user_email text;
