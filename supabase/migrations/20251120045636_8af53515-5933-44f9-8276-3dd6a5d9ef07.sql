-- Add native place location fields to profiles table
ALTER TABLE public.profiles 
  ADD COLUMN IF NOT EXISTS native_country_id UUID REFERENCES public.countries_new(id),
  ADD COLUMN IF NOT EXISTS native_state_id UUID REFERENCES public.states(id),
  ADD COLUMN IF NOT EXISTS native_district_id UUID REFERENCES public.districts(id),
  ADD COLUMN IF NOT EXISTS native_local_body_id UUID REFERENCES public.local_bodies(id);

-- Add indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_profiles_native_country ON public.profiles(native_country_id);
CREATE INDEX IF NOT EXISTS idx_profiles_native_state ON public.profiles(native_state_id);
CREATE INDEX IF NOT EXISTS idx_profiles_native_district ON public.profiles(native_district_id);
CREATE INDEX IF NOT EXISTS idx_profiles_native_local_body ON public.profiles(native_local_body_id);