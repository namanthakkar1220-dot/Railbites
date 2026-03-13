CREATE TABLE IF NOT EXISTS public.otp_verification (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  phone text NOT NULL,
  otp text NOT NULL,
  expires_at timestamp with time zone NOT NULL,
  created_at timestamp with time zone DEFAULT now()
);

-- Enable RLS (Optional depending on your setup)
ALTER TABLE public.otp_verification ENABLE ROW LEVEL SECURITY;

-- Allow anonymous inserts for the backend API
CREATE POLICY "Allow anonymous insert" ON public.otp_verification FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Allow anonymous select" ON public.otp_verification FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow anonymous delete" ON public.otp_verification FOR DELETE TO anon, authenticated USING (true);
