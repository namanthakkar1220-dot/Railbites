CREATE TABLE IF NOT EXISTS public.users (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  phone text NOT NULL UNIQUE,
  name text,
  email text,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS (Optional depending on your setup)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Allow anonymous ops for the backend API
CREATE POLICY "Allow anonymous insert" ON public.users FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow anonymous select" ON public.users FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow anonymous update" ON public.users FOR UPDATE TO anon, authenticated USING (true);
