-- 1. Create mother_tongue_master table
CREATE TABLE IF NOT EXISTS public.mother_tongue_master (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 2. Add RLS policies
ALTER TABLE public.mother_tongue_master ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read active mother tongues"
  ON public.mother_tongue_master
  FOR SELECT
  USING (is_active = true);

CREATE POLICY "Admins can manage mother tongues"
  ON public.mother_tongue_master
  FOR ALL
  USING (is_admin(auth.uid()));

-- 3. Insert comprehensive list of mother tongues
INSERT INTO public.mother_tongue_master (name) VALUES
  ('Tamil'),
  ('Telugu'),
  ('Hindi'),
  ('Malayalam'),
  ('Kannada'),
  ('Marathi'),
  ('Gujarati'),
  ('Punjabi'),
  ('Bengali'),
  ('Odia'),
  ('Assamese'),
  ('Konkani'),
  ('Tulu'),
  ('Sindhi'),
  ('Kutchi'),
  ('Rajasthani'),
  ('Haryanvi'),
  ('Bhojpuri'),
  ('Magahi'),
  ('Maithili'),
  ('Awadhi'),
  ('Kashmiri'),
  ('Urdu'),
  ('Manipuri'),
  ('Santhali'),
  ('Bodo'),
  ('Marwari'),
  ('Pahadi'),
  ('Himachali'),
  ('Garhwali'),
  ('Kumaoni'),
  ('Dogri'),
  ('Lepcha'),
  ('Mizo'),
  ('Nagamese'),
  ('Garo'),
  ('Khasi'),
  ('Tripuri'),
  ('Sikkimese'),
  ('Nepali'),
  ('Ladakhi'),
  ('Bhutia'),
  ('Pashto'),
  ('Farsi'),
  ('Arabic'),
  ('Persian'),
  ('English'),
  ('French'),
  ('German'),
  ('Spanish'),
  ('Portuguese'),
  ('Russian'),
  ('Mandarin'),
  ('Japanese'),
  ('Korean'),
  ('Thai'),
  ('Tagalog'),
  ('Sinhala'),
  ('Burmese'),
  ('Tibetan'),
  ('Hebrew'),
  ('Turkish'),
  ('Malay'),
  ('Vietnamese'),
  ('Indonesian'),
  ('Swahili'),
  ('Italian'),
  ('Dutch'),
  ('Romanian'),
  ('Czech'),
  ('Polish'),
  ('Swedish'),
  ('Norwegian'),
  ('Danish'),
  ('Finnish'),
  ('Others')
ON CONFLICT (name) DO NOTHING;

-- 4. Add mother_tongue_id column to profiles table
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS mother_tongue_id UUID REFERENCES public.mother_tongue_master(id);

-- 5. Create index for performance
CREATE INDEX IF NOT EXISTS idx_profiles_mother_tongue_id 
  ON public.profiles(mother_tongue_id);

-- 6. Add mother_tongue_ids to preferences table for partner preferences
ALTER TABLE public.preferences
ADD COLUMN IF NOT EXISTS mother_tongue_ids TEXT[] DEFAULT '{}';

-- 7. Migrate existing mother_tongue text data to mother_tongue_id (if any exists)
-- This will match existing text values to the new master table
UPDATE public.profiles p
SET mother_tongue_id = m.id
FROM public.mother_tongue_master m
WHERE p.mother_tongue = m.name
  AND p.mother_tongue_id IS NULL
  AND p.mother_tongue IS NOT NULL;