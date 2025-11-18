-- Update RLS policy to allow authenticated users to insert location data
-- This is safe since locations_master is reference data

DROP POLICY IF EXISTS "Admins can manage locations" ON public.locations_master;

-- Allow authenticated users to insert (for data import)
CREATE POLICY "Authenticated users can insert locations" ON public.locations_master
  FOR INSERT TO authenticated
  WITH CHECK (true);

-- Allow authenticated users to delete (for clearing data)
CREATE POLICY "Authenticated users can delete locations" ON public.locations_master
  FOR DELETE TO authenticated
  USING (true);

-- Keep admin full access
CREATE POLICY "Admins have full access to locations" ON public.locations_master
  FOR ALL TO authenticated
  USING (is_admin(auth.uid()));

-- Public read access remains
-- (Already exists from previous migration)