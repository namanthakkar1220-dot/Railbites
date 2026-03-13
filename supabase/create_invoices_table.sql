CREATE TABLE IF NOT EXISTS public.invoices (
  invoice_id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id uuid REFERENCES public.food_orders(id) ON DELETE CASCADE,
  user_mobile text NOT NULL,
  pnr_number text NOT NULL,
  train_number text,
  train_name text,
  delivery_station text NOT NULL,
  restaurant_name text NOT NULL,
  total_amount numeric NOT NULL,
  tax_amount numeric NOT NULL,
  final_amount numeric NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- Allow anonymous operations for the backend API
DROP POLICY IF EXISTS "Allow anonymous insert on invoices" ON public.invoices;
CREATE POLICY "Allow anonymous insert on invoices" ON public.invoices FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Allow anonymous select on invoices" ON public.invoices;
CREATE POLICY "Allow anonymous select on invoices" ON public.invoices FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Allow anonymous update on invoices" ON public.invoices;
CREATE POLICY "Allow anonymous update on invoices" ON public.invoices FOR UPDATE TO anon, authenticated USING (true);
