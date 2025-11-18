-- Allow anon users to insert location data for initial data import
-- This is safe since locations_master is reference data and the import page can be protected at app level

DROP POLICY IF EXISTS "Authenticated users can insert locations" ON public.locations_master;
DROP POLICY IF EXISTS "Authenticated users can delete locations" ON public.locations_master;

-- Allow anyone to insert (for data import)
CREATE POLICY "Anyone can insert locations" ON public.locations_master
  FOR INSERT 
  WITH CHECK (true);

-- Allow anyone to delete (for clearing data)
CREATE POLICY "Anyone can delete locations" ON public.locations_master
  FOR DELETE 
  USING (true);

-- Keep admin full access
-- (Already exists from previous migration)