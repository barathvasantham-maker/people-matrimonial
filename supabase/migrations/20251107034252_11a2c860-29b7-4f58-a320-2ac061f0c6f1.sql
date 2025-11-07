-- Add new enums for profile details
CREATE TYPE public.smoking_habit AS ENUM ('none', 'social', 'regular');
CREATE TYPE public.drinking_habit AS ENUM ('none', 'social', 'regular');
CREATE TYPE public.food_preference AS ENUM ('vegetarian', 'non_vegetarian', 'eggetarian');
CREATE TYPE public.children_status AS ENUM ('none', 'have_children');

-- Add new columns to profiles table
ALTER TABLE public.profiles
ADD COLUMN IF NOT EXISTS native_city TEXT,
ADD COLUMN IF NOT EXISTS native_state TEXT,
ADD COLUMN IF NOT EXISTS living_with_family BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS assets TEXT,
ADD COLUMN IF NOT EXISTS family_members INTEGER,
ADD COLUMN IF NOT EXISTS family_details JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS children_status children_status DEFAULT 'none',
ADD COLUMN IF NOT EXISTS smoking_habit smoking_habit DEFAULT 'none',
ADD COLUMN IF NOT EXISTS drinking_habit drinking_habit DEFAULT 'none',
ADD COLUMN IF NOT EXISTS food_preference food_preference DEFAULT 'vegetarian';

-- Add comment for family_details structure
COMMENT ON COLUMN public.profiles.family_details IS 'Array of family member objects with fields: relation, occupation, marital_status';