-- Add full_name column to profiles table
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS full_name TEXT;

-- Add family details columns for married siblings and their children
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS brothers_married INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS brothers_married_children INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS sisters_married INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS sisters_married_children INTEGER DEFAULT 0;

-- Add brothers_unmarried and sisters_unmarried columns for clarity
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS brothers_unmarried INTEGER DEFAULT 0;
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS sisters_unmarried INTEGER DEFAULT 0;

-- Add gothram field for Hindu users
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS gothram TEXT;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_profiles_full_name ON public.profiles(full_name);

-- Add comment to document the schema
COMMENT ON COLUMN public.profiles.full_name IS 'Full name of the profile owner';
COMMENT ON COLUMN public.profiles.brothers_married IS 'Number of married brothers';
COMMENT ON COLUMN public.profiles.brothers_married_children IS 'Number of children of married brothers';
COMMENT ON COLUMN public.profiles.sisters_married IS 'Number of married sisters';
COMMENT ON COLUMN public.profiles.sisters_married_children IS 'Number of children of married sisters';
COMMENT ON COLUMN public.profiles.brothers_unmarried IS 'Number of unmarried brothers';
COMMENT ON COLUMN public.profiles.sisters_unmarried IS 'Number of unmarried sisters';
COMMENT ON COLUMN public.profiles.gothram IS 'Gothram for Hindu users';