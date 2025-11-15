-- ====================================================================
-- A. LOCATION SYSTEM (INDIA + NRI SUPPORT)
-- ====================================================================

-- 1. Countries table
CREATE TABLE IF NOT EXISTS public.countries_new (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  iso_code TEXT,
  phone_code TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. States table
CREATE TABLE IF NOT EXISTS public.states (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  country_id UUID REFERENCES public.countries_new(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  iso_code TEXT,
  is_union_territory BOOLEAN DEFAULT false,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Districts table
CREATE TABLE IF NOT EXISTS public.districts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state_id UUID REFERENCES public.states(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 4. Local Bodies table
CREATE TABLE IF NOT EXISTS public.local_bodies (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  district_id UUID REFERENCES public.districts(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT CHECK (type IN (
    'Municipal Corporation',
    'Municipality',
    'Town Panchayat',
    'Gram Panchayat',
    'Village',
    'City',
    'Town'
  )),
  pin_code TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ====================================================================
-- B. RELIGION, CASTE, SUB-CASTE
-- ====================================================================

-- 1. Religions table
CREATE TABLE IF NOT EXISTS public.religions_new (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT UNIQUE NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Castes table (supports hierarchy via parent_caste_id)
CREATE TABLE IF NOT EXISTS public.castes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  religion_id UUID REFERENCES public.religions_new(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  parent_caste_id UUID REFERENCES public.castes(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ====================================================================
-- C. ASTROLOGY – RASI AND STAR (NAKSHATRA)
-- ====================================================================

-- 1. Rasis table
CREATE TABLE IF NOT EXISTS public.rasis_new (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_tamil TEXT,
  order_index INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Nakshatras table
CREATE TABLE IF NOT EXISTS public.nakshatras_new (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  name_tamil TEXT,
  order_index INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ====================================================================
-- D. EDUCATION (DETAILED & PREDEFINED)
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.education_levels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  group_name TEXT NOT NULL,
  name TEXT NOT NULL,
  sort_order INTEGER,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ====================================================================
-- E. OCCUPATION (DETAILED & PREDEFINED)
-- ====================================================================

CREATE TABLE IF NOT EXISTS public.occupations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  category TEXT NOT NULL,
  name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- ====================================================================
-- F. UPDATE PROFILES TABLE
-- ====================================================================

-- Add new columns to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS country_id UUID REFERENCES public.countries_new(id),
ADD COLUMN IF NOT EXISTS state_id UUID REFERENCES public.states(id),
ADD COLUMN IF NOT EXISTS district_id UUID REFERENCES public.districts(id),
ADD COLUMN IF NOT EXISTS local_body_id UUID REFERENCES public.local_bodies(id),
ADD COLUMN IF NOT EXISTS is_nri BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS religion_id UUID REFERENCES public.religions_new(id),
ADD COLUMN IF NOT EXISTS caste_id UUID REFERENCES public.castes(id),
ADD COLUMN IF NOT EXISTS sub_caste_id UUID REFERENCES public.castes(id),
ADD COLUMN IF NOT EXISTS rasi_id UUID REFERENCES public.rasis_new(id),
ADD COLUMN IF NOT EXISTS nakshatra_id UUID REFERENCES public.nakshatras_new(id),
ADD COLUMN IF NOT EXISTS education_id UUID REFERENCES public.education_levels(id),
ADD COLUMN IF NOT EXISTS additional_education_details TEXT,
ADD COLUMN IF NOT EXISTS occupation_id UUID REFERENCES public.occupations(id),
ADD COLUMN IF NOT EXISTS occupation_details TEXT,
ADD COLUMN IF NOT EXISTS annual_income_range TEXT;

-- ====================================================================
-- G. ENABLE RLS ON NEW TABLES
-- ====================================================================

ALTER TABLE public.countries_new ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.states ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.districts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.local_bodies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.religions_new ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.castes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rasis_new ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.nakshatras_new ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education_levels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.occupations ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to read master data
CREATE POLICY "Anyone can read countries" ON public.countries_new FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can read states" ON public.states FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can read districts" ON public.districts FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can read local_bodies" ON public.local_bodies FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can read religions" ON public.religions_new FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can read castes" ON public.castes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can read rasis" ON public.rasis_new FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can read nakshatras" ON public.nakshatras_new FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can read education_levels" ON public.education_levels FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can read occupations" ON public.occupations FOR SELECT TO authenticated USING (true);

-- Admins can manage master data
CREATE POLICY "Admins can manage countries" ON public.countries_new FOR ALL TO authenticated USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage states" ON public.states FOR ALL TO authenticated USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage districts" ON public.districts FOR ALL TO authenticated USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage local_bodies" ON public.local_bodies FOR ALL TO authenticated USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage religions" ON public.religions_new FOR ALL TO authenticated USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage castes" ON public.castes FOR ALL TO authenticated USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage rasis" ON public.rasis_new FOR ALL TO authenticated USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage nakshatras" ON public.nakshatras_new FOR ALL TO authenticated USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage education_levels" ON public.education_levels FOR ALL TO authenticated USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage occupations" ON public.occupations FOR ALL TO authenticated USING (is_admin(auth.uid()));