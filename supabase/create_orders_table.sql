CREATE TABLE IF NOT EXISTS public.food_orders (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  pnr_number text NOT NULL,
  train_number text,
  delivery_station text NOT NULL,
  restaurant_id text NOT NULL,
  total_amount numeric NOT NULL,
  order_status text NOT NULL DEFAULT 'PLACED',
  items jsonb,
  user_phone text,
  user_email text,
  vendor_id text,
  accepted_at timestamp with time zone,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.food_orders ENABLE ROW LEVEL SECURITY;

-- Allow anonymous ops for the backend API to easily manage this 
DROP POLICY IF EXISTS "Allow anonymous insert on food_orders" ON public.food_orders;
CREATE POLICY "Allow anonymous insert on food_orders" ON public.food_orders FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anonymous select on food_orders" ON public.food_orders;
CREATE POLICY "Allow anonymous select on food_orders" ON public.food_orders FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow anonymous update on food_orders" ON public.food_orders;
CREATE POLICY "Allow anonymous update on food_orders" ON public.food_orders FOR UPDATE TO anon, authenticated USING (true);
