-- Step 1: Extend app_role enum to include 'owner'
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'owner';