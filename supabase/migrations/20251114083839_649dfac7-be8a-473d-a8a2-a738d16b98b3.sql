-- Create lookup tables for religions, languages, and countries
CREATE TABLE IF NOT EXISTS public.religions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.languages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.countries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  phone_code TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.religions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.languages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.countries ENABLE ROW LEVEL SECURITY;

-- Create policies for lookup tables (readable by authenticated users)
CREATE POLICY "Lookup tables readable by all authenticated users"
ON public.religions FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Lookup tables readable by all authenticated users"
ON public.languages FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Lookup tables readable by all authenticated users"
ON public.countries FOR SELECT
TO authenticated
USING (true);

-- Insert common religions
INSERT INTO public.religions (name) VALUES
  ('Hindu'),
  ('Muslim'),
  ('Christian'),
  ('Sikh'),
  ('Jain'),
  ('Buddhist'),
  ('Parsi'),
  ('Jewish'),
  ('Other')
ON CONFLICT (name) DO NOTHING;

-- Insert common languages in India
INSERT INTO public.languages (name) VALUES
  ('Hindi'),
  ('English'),
  ('Tamil'),
  ('Telugu'),
  ('Kannada'),
  ('Malayalam'),
  ('Marathi'),
  ('Bengali'),
  ('Gujarati'),
  ('Punjabi'),
  ('Urdu'),
  ('Odia'),
  ('Assamese'),
  ('Konkani'),
  ('Sanskrit')
ON CONFLICT (name) DO NOTHING;

-- Insert countries with phone codes
INSERT INTO public.countries (code, name, phone_code) VALUES
  ('IN', 'India', '+91'),
  ('US', 'United States', '+1'),
  ('GB', 'United Kingdom', '+44'),
  ('CA', 'Canada', '+1'),
  ('AU', 'Australia', '+61'),
  ('AE', 'United Arab Emirates', '+971'),
  ('SG', 'Singapore', '+65'),
  ('MY', 'Malaysia', '+60'),
  ('NZ', 'New Zealand', '+64')
ON CONFLICT (code) DO NOTHING;