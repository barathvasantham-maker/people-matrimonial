-- Create locations_master table for state and district data
CREATE TABLE IF NOT EXISTS public.locations_master (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  state_name text NOT NULL,
  state_code text NOT NULL,
  state_type text NOT NULL,
  district_name text,
  district_short_code text,
  created_at timestamp with time zone DEFAULT now()
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_locations_master_state_code ON public.locations_master(state_code);
CREATE INDEX IF NOT EXISTS idx_locations_master_district_code ON public.locations_master(district_short_code);

-- Enable RLS
ALTER TABLE public.locations_master ENABLE ROW LEVEL SECURITY;

-- Allow public read access to locations
CREATE POLICY "Public can read locations" ON public.locations_master
  FOR SELECT USING (true);

-- Admin can manage locations
CREATE POLICY "Admins can manage locations" ON public.locations_master
  FOR ALL USING (is_admin(auth.uid()));

-- Add user_display_id column to profiles table if it doesn't exist
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_schema = 'public' 
    AND table_name = 'profiles' 
    AND column_name = 'user_display_id'
  ) THEN
    ALTER TABLE public.profiles ADD COLUMN user_display_id text UNIQUE;
  END IF;
END $$;

-- Create function to generate user display ID
CREATE OR REPLACE FUNCTION public.generate_user_display_id(p_state_code text, p_district_code text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_next_number integer;
  v_user_id text;
BEGIN
  -- Get the next number for this state+district combination
  SELECT COALESCE(MAX(
    CAST(
      SUBSTRING(user_display_id FROM LENGTH(p_state_code || p_district_code) + 1)
      AS integer
    )
  ), 0) + 1
  INTO v_next_number
  FROM public.profiles
  WHERE user_display_id LIKE p_state_code || p_district_code || '%';
  
  -- Generate user ID with zero-padding to 5 digits
  v_user_id := p_state_code || p_district_code || LPAD(v_next_number::text, 5, '0');
  
  RETURN v_user_id;
END;
$$;