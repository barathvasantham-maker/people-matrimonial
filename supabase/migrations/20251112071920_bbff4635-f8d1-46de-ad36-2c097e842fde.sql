-- Create lookup table for Indian states with codes
CREATE TABLE IF NOT EXISTS public.indian_states (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  state_name text NOT NULL UNIQUE,
  state_code text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

-- Insert Indian states with their codes
INSERT INTO public.indian_states (state_name, state_code) VALUES
  ('Andhra Pradesh', 'AP'),
  ('Arunachal Pradesh', 'AR'),
  ('Assam', 'AS'),
  ('Bihar', 'BR'),
  ('Chhattisgarh', 'CG'),
  ('Goa', 'GA'),
  ('Gujarat', 'GJ'),
  ('Haryana', 'HR'),
  ('Himachal Pradesh', 'HP'),
  ('Jharkhand', 'JH'),
  ('Karnataka', 'KA'),
  ('Kerala', 'KL'),
  ('Madhya Pradesh', 'MP'),
  ('Maharashtra', 'MH'),
  ('Manipur', 'MN'),
  ('Meghalaya', 'ML'),
  ('Mizoram', 'MZ'),
  ('Nagaland', 'NL'),
  ('Odisha', 'OD'),
  ('Punjab', 'PB'),
  ('Rajasthan', 'RJ'),
  ('Sikkim', 'SK'),
  ('Tamil Nadu', 'TN'),
  ('Telangana', 'TG'),
  ('Tripura', 'TR'),
  ('Uttar Pradesh', 'UP'),
  ('Uttarakhand', 'UK'),
  ('West Bengal', 'WB'),
  ('Andaman and Nicobar Islands', 'AN'),
  ('Chandigarh', 'CH'),
  ('Dadra and Nagar Haveli and Daman and Diu', 'DD'),
  ('Delhi', 'DL'),
  ('Jammu and Kashmir', 'JK'),
  ('Ladakh', 'LA'),
  ('Lakshadweep', 'LD'),
  ('Puducherry', 'PY')
ON CONFLICT (state_name) DO NOTHING;

-- Create Muslim subdivisions table
CREATE TABLE IF NOT EXISTS public.muslim_subdivisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

INSERT INTO public.muslim_subdivisions (name) VALUES
  ('Sunni'),
  ('Shia'),
  ('Sufi'),
  ('Ahmadiyya'),
  ('Other'),
  ('No Wish to Specify')
ON CONFLICT (name) DO NOTHING;

-- Create Christian subdivisions table
CREATE TABLE IF NOT EXISTS public.christian_subdivisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

INSERT INTO public.christian_subdivisions (name) VALUES
  ('Catholic'),
  ('Protestant'),
  ('Orthodox'),
  ('Syrian Christian'),
  ('Pentecostal'),
  ('Baptist'),
  ('Anglican'),
  ('Other'),
  ('No Wish to Specify')
ON CONFLICT (name) DO NOTHING;

-- Create Hindu castes table
CREATE TABLE IF NOT EXISTS public.hindu_castes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  created_at timestamptz DEFAULT now()
);

INSERT INTO public.hindu_castes (name) VALUES
  ('Brahmin'),
  ('Kshatriya'),
  ('Vaishya'),
  ('Shudra'),
  ('Rajput'),
  ('Maratha'),
  ('Baniya'),
  ('Kayastha'),
  ('Reddy'),
  ('Nair'),
  ('Ezhava'),
  ('Nadar'),
  ('Mudaliar'),
  ('Pillai'),
  ('Scheduled Caste (SC)'),
  ('Scheduled Tribe (ST)'),
  ('Other Backward Class (OBC)'),
  ('Other'),
  ('No Wish to Specify')
ON CONFLICT (name) DO NOTHING;

-- Create subcastes table
CREATE TABLE IF NOT EXISTS public.subcastes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  caste_id uuid REFERENCES public.hindu_castes(id),
  name text NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(caste_id, name)
);

-- Sample subcastes for Brahmin
INSERT INTO public.subcastes (caste_id, name)
SELECT id, 'Iyer' FROM public.hindu_castes WHERE name = 'Brahmin'
UNION ALL
SELECT id, 'Iyengar' FROM public.hindu_castes WHERE name = 'Brahmin'
UNION ALL
SELECT id, 'Deshastha' FROM public.hindu_castes WHERE name = 'Brahmin'
UNION ALL
SELECT id, 'Khandelwal' FROM public.hindu_castes WHERE name = 'Brahmin'
UNION ALL
SELECT id, 'Gaur' FROM public.hindu_castes WHERE name = 'Brahmin'
UNION ALL
SELECT id, 'Other' FROM public.hindu_castes WHERE name = 'Brahmin'
UNION ALL
SELECT id, 'No Wish to Specify' FROM public.hindu_castes WHERE name = 'Brahmin'
ON CONFLICT (caste_id, name) DO NOTHING;

-- Create Nakshatras (Stars) table
CREATE TABLE IF NOT EXISTS public.nakshatras (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  tamil_name text,
  created_at timestamptz DEFAULT now()
);

INSERT INTO public.nakshatras (name, tamil_name) VALUES
  ('Ashwini', 'அஸ்வினி'),
  ('Bharani', 'பரணி'),
  ('Krittika', 'கார்த்திகை'),
  ('Rohini', 'ரோகிணி'),
  ('Mrigashira', 'மிருகசீரிடம்'),
  ('Ardra', 'திருவாதிரை'),
  ('Punarvasu', 'புனர்பூசம்'),
  ('Pushya', 'பூசம்'),
  ('Ashlesha', 'ஆயில்யம்'),
  ('Magha', 'மகம்'),
  ('Purva Phalguni', 'பூரம்'),
  ('Uttara Phalguni', 'உத்திரம்'),
  ('Hasta', 'அஸ்தம்'),
  ('Chitra', 'சித்திரை'),
  ('Swati', 'சுவாதி'),
  ('Vishakha', 'விசாகம்'),
  ('Anuradha', 'அனுஷம்'),
  ('Jyeshtha', 'கேட்டை'),
  ('Mula', 'மூலம்'),
  ('Purva Ashadha', 'பூராடம்'),
  ('Uttara Ashadha', 'உத்திராடம்'),
  ('Shravana', 'திருவோணம்'),
  ('Dhanishta', 'அவிட்டம்'),
  ('Shatabhisha', 'சதயம்'),
  ('Purva Bhadrapada', 'பூரட்டாதி'),
  ('Uttara Bhadrapada', 'உத்திரட்டாதி'),
  ('Revati', 'ரேவதி')
ON CONFLICT (name) DO NOTHING;

-- Create Rassis (Zodiac) table
CREATE TABLE IF NOT EXISTS public.rassis (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL UNIQUE,
  tamil_name text,
  created_at timestamptz DEFAULT now()
);

INSERT INTO public.rassis (name, tamil_name) VALUES
  ('Aries (Mesha)', 'மேஷம்'),
  ('Taurus (Vrishabha)', 'ரிஷபம்'),
  ('Gemini (Mithuna)', 'மிதுனம்'),
  ('Cancer (Karka)', 'கடகம்'),
  ('Leo (Simha)', 'சிம்மம்'),
  ('Virgo (Kanya)', 'கன்னி'),
  ('Libra (Tula)', 'துலாம்'),
  ('Scorpio (Vrishchika)', 'விருச்சிகம்'),
  ('Sagittarius (Dhanu)', 'தனுசு'),
  ('Capricorn (Makara)', 'மகரம்'),
  ('Aquarius (Kumbha)', 'கும்பம்'),
  ('Pisces (Meena)', 'மீனம்')
ON CONFLICT (name) DO NOTHING;

-- Add new fields to profiles table
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS profile_display_id text UNIQUE,
  ADD COLUMN IF NOT EXISTS muslim_subdivision text,
  ADD COLUMN IF NOT EXISTS christian_subdivision text,
  ADD COLUMN IF NOT EXISTS subcaste text,
  ADD COLUMN IF NOT EXISTS nakshatra text,
  ADD COLUMN IF NOT EXISTS rassi text,
  ADD COLUMN IF NOT EXISTS father_status text,
  ADD COLUMN IF NOT EXISTS mother_status text,
  ADD COLUMN IF NOT EXISTS siblings_female integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS siblings_male integer DEFAULT 0,
  ADD COLUMN IF NOT EXISTS siblings_details jsonb DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS profile_created_by text,
  ADD COLUMN IF NOT EXISTS physical_condition text DEFAULT 'Normal';

-- Create function to generate state-based profile ID
CREATE OR REPLACE FUNCTION public.generate_profile_id(p_native_state text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_state_code text;
  v_next_number integer;
  v_profile_id text;
BEGIN
  -- Get state code
  SELECT state_code INTO v_state_code
  FROM public.indian_states
  WHERE state_name = p_native_state;
  
  -- If state not found, use 'IN' as default
  IF v_state_code IS NULL THEN
    v_state_code := 'IN';
  END IF;
  
  -- Get the next number for this state
  SELECT COALESCE(MAX(
    CAST(
      SUBSTRING(profile_display_id FROM LENGTH(v_state_code) + 1)
      AS integer
    )
  ), 0) + 1
  INTO v_next_number
  FROM public.profiles
  WHERE profile_display_id LIKE v_state_code || '%';
  
  -- Generate profile ID with zero-padding
  v_profile_id := v_state_code || LPAD(v_next_number::text, 4, '0');
  
  RETURN v_profile_id;
END;
$$;

-- Create trigger to auto-generate profile ID on insert
CREATE OR REPLACE FUNCTION public.auto_generate_profile_id()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  IF NEW.profile_display_id IS NULL AND NEW.native_state IS NOT NULL THEN
    NEW.profile_display_id := public.generate_profile_id(NEW.native_state);
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_auto_generate_profile_id ON public.profiles;
CREATE TRIGGER trigger_auto_generate_profile_id
  BEFORE INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.auto_generate_profile_id();

-- Enable RLS on new tables
ALTER TABLE public.indian_states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.muslim_subdivisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.christian_subdivisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hindu_castes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subcastes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nakshatras ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rassis ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Lookup tables readable by all authenticated users" ON public.indian_states;
DROP POLICY IF EXISTS "Lookup tables readable by all authenticated users" ON public.muslim_subdivisions;
DROP POLICY IF EXISTS "Lookup tables readable by all authenticated users" ON public.christian_subdivisions;
DROP POLICY IF EXISTS "Lookup tables readable by all authenticated users" ON public.hindu_castes;
DROP POLICY IF EXISTS "Lookup tables readable by all authenticated users" ON public.subcastes;
DROP POLICY IF EXISTS "Lookup tables readable by all authenticated users" ON public.nakshatras;
DROP POLICY IF EXISTS "Lookup tables readable by all authenticated users" ON public.rassis;

-- Create RLS policies for lookup tables (readable by everyone)
CREATE POLICY "Lookup tables readable by all authenticated users" ON public.indian_states FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lookup tables readable by all authenticated users" ON public.muslim_subdivisions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lookup tables readable by all authenticated users" ON public.christian_subdivisions FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lookup tables readable by all authenticated users" ON public.hindu_castes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lookup tables readable by all authenticated users" ON public.subcastes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lookup tables readable by all authenticated users" ON public.nakshatras FOR SELECT TO authenticated USING (true);
CREATE POLICY "Lookup tables readable by all authenticated users" ON public.rassis FOR SELECT TO authenticated USING (true);