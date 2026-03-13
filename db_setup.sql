-- Create the otp_verification table
CREATE TABLE IF NOT EXISTS public.otp_verification (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  phone text NOT NULL,
  otp text NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  expires_at timestamp with time zone NOT NULL
);

-- Note: We'll delete rows right after successful verification or use a cron job,
-- but a simple index on phone helps speed up queries.
CREATE INDEX IF NOT EXISTS idx_otp_phone ON public.otp_verification (phone);

-- Create a custom users table (since we are bypassing Supabase Auth)
CREATE TABLE IF NOT EXISTS public.users (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  phone text UNIQUE NOT NULL,
  name text,
  email text,
  created_at timestamp with time zone DEFAULT now() NOT NULL,
  updated_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Restaurants table
CREATE TABLE IF NOT EXISTS public.restaurants (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  rating numeric(3,2) DEFAULT 4.0,
  delivery_station text NOT NULL,
  delivery_time text DEFAULT '30 mins',
  cuisine text,
  is_veg boolean DEFAULT false,
  image text,
  price_range text DEFAULT '$$',
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Menu items table
CREATE TABLE IF NOT EXISTS public.menu_items (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id uuid REFERENCES public.restaurants(id) ON DELETE CASCADE,
  name text NOT NULL,
  price numeric(10,2) NOT NULL,
  category text,
  is_veg boolean DEFAULT false,
  description text,
  image text,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable Row Level Security (RLS) but set policies to allow our backend to interact 
-- with it using standard anon key if needed. 
-- Alternatively, if you plan to use a service_role key in the backend, you can leave these restricted.
-- Assuming anon key usage for simplicity:
ALTER TABLE public.otp_verification ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.menu_items ENABLE ROW LEVEL SECURITY;

-- Allow all operations for anon (public) role. This enables to backend to query 
-- using the anon key. In production, using a service_role key with restricted RLS is better.
CREATE POLICY "Enable all operations for public on otp_verification"
  ON public.otp_verification
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Enable all operations for public on users"
  ON public.users
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Enable all operations for public on restaurants"
  ON public.restaurants
  FOR ALL
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Enable all operations for public on menu_items"
  ON public.menu_items
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- ==========================================
-- GROUP FOOD ORDERING TABLES
-- ==========================================

-- 1. High-level order tracking table
CREATE TABLE IF NOT EXISTS public.orders (
  order_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  restaurant_id text NOT NULL,
  pnr_number text,
  total_amount numeric(10, 2) NOT NULL,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- 2. Individual passenger item selections
CREATE TABLE IF NOT EXISTS public.passenger_orders (
  passenger_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id uuid REFERENCES public.orders(order_id) ON DELETE CASCADE,
  passenger_name text NOT NULL,
  coach text NOT NULL,
  seat text NOT NULL,
  food_item text NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable RLS for new tables
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.passenger_orders ENABLE ROW LEVEL SECURITY;

-- Allow public access for demonstration/frontend usage
CREATE POLICY "Enable all operations for public on orders"
  ON public.orders FOR ALL USING (true) WITH CHECK (true);

CREATE POLICY "Enable all operations for public on passenger_orders"
  ON public.passenger_orders FOR ALL USING (true) WITH CHECK (true);
