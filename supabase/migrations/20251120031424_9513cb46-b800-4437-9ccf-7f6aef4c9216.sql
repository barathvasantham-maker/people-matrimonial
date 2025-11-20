-- Create dosham_master table (Hindu only)
CREATE TABLE public.dosham_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  dosham_name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create muslim_subdivision_master table
CREATE TABLE public.muslim_subdivision_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subdivision_name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create christian_denomination_master table
CREATE TABLE public.christian_denomination_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  denomination_name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create jain_subcaste_master table
CREATE TABLE public.jain_subcaste_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subcaste_name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Create parsi_jewish_master table
CREATE TABLE public.parsi_jewish_master (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  community_name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS on all new tables
ALTER TABLE public.dosham_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.muslim_subdivision_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.christian_denomination_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jain_subcaste_master ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.parsi_jewish_master ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for public read access
CREATE POLICY "Public can read dosham" ON public.dosham_master FOR SELECT USING (is_active = true);
CREATE POLICY "Public can read muslim subdivisions" ON public.muslim_subdivision_master FOR SELECT USING (is_active = true);
CREATE POLICY "Public can read christian denominations" ON public.christian_denomination_master FOR SELECT USING (is_active = true);
CREATE POLICY "Public can read jain subcastes" ON public.jain_subcaste_master FOR SELECT USING (is_active = true);
CREATE POLICY "Public can read parsi jewish" ON public.parsi_jewish_master FOR SELECT USING (is_active = true);

-- Admin full access policies
CREATE POLICY "Admins can manage dosham" ON public.dosham_master FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage muslim subdivisions" ON public.muslim_subdivision_master FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage christian denominations" ON public.christian_denomination_master FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage jain subcastes" ON public.jain_subcaste_master FOR ALL USING (is_admin(auth.uid()));
CREATE POLICY "Admins can manage parsi jewish" ON public.parsi_jewish_master FOR ALL USING (is_admin(auth.uid()));

-- Insert dosham data
INSERT INTO public.dosham_master (dosham_name) VALUES
  ('No Dosham'),
  ('Chevvai Dosham (Manglik)'),
  ('Rahu Dosham'),
  ('Ketu Dosham'),
  ('Kalasarpa Dosham'),
  ('Naga Dosham'),
  ('Sarpadosham'),
  ('Kalathra Dosham'),
  ('Pitra Dosham'),
  ('Sevvai Dosham');

-- Insert Muslim subdivision data
INSERT INTO public.muslim_subdivision_master (subdivision_name) VALUES
  ('Sunni'),
  ('Shia'),
  ('Shafi'),
  ('Hanafi'),
  ('Bohra'),
  ('Khoja'),
  ('Mapila'),
  ('Ansari'),
  ('Syed'),
  ('Sheikh'),
  ('Pathan'),
  ('Memon'),
  ('Qureshi'),
  ('Maraikayar'),
  ('Labbai'),
  ('Rowther'),
  ('Cutchi Memon'),
  ('Other - Muslim');

-- Insert Christian denomination data
INSERT INTO public.christian_denomination_master (denomination_name) VALUES
  ('Catholic'),
  ('Roman Catholic'),
  ('Syrian Catholic'),
  ('Orthodox'),
  ('Syro Malabar'),
  ('Syro Malankara'),
  ('Protestant'),
  ('Pentecostal'),
  ('CSI'),
  ('CNI'),
  ('Baptist'),
  ('Methodist'),
  ('Lutheran'),
  ('Evangelical'),
  ('Seventh-day Adventist'),
  ('Born Again'),
  ('Marthoma'),
  ('Anglican'),
  ('Jacobite'),
  ('Independent Church'),
  ('Others - Christian');

-- Insert Jain subcaste data
INSERT INTO public.jain_subcaste_master (subcaste_name) VALUES
  ('Digambar'),
  ('Shwetambar'),
  ('Terapanthi'),
  ('Sthanakwasi'),
  ('Oswal'),
  ('Agarwal Jain'),
  ('Porwal'),
  ('Khandelwal Jain'),
  ('Shrimali'),
  ('Humad'),
  ('Nema'),
  ('Sarawagi'),
  ('Jaiswal Jain'),
  ('Other - Jain');

-- Insert Parsi/Jewish community data
INSERT INTO public.parsi_jewish_master (community_name) VALUES
  ('Parsi'),
  ('Irani'),
  ('Jewish - Cochin'),
  ('Jewish - Bene Israel'),
  ('Jewish - Other');

-- Add new columns to profiles table if they don't exist
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS dosham_id UUID REFERENCES public.dosham_master(id),
  ADD COLUMN IF NOT EXISTS muslim_subdivision_id UUID REFERENCES public.muslim_subdivision_master(id),
  ADD COLUMN IF NOT EXISTS christian_denomination_id UUID REFERENCES public.christian_denomination_master(id),
  ADD COLUMN IF NOT EXISTS jain_subcaste_id UUID REFERENCES public.jain_subcaste_master(id),
  ADD COLUMN IF NOT EXISTS parsi_jewish_id UUID REFERENCES public.parsi_jewish_master(id),
  ADD COLUMN IF NOT EXISTS astrology_chart_url TEXT;