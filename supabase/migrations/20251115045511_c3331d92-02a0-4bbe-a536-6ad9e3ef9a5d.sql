-- Enable public read access to master data tables
-- These tables contain reference data that should be readable by everyone

-- Religions
DROP POLICY IF EXISTS "Anyone can read religions" ON religions_new;
CREATE POLICY "Public can read religions"
  ON religions_new FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Countries
DROP POLICY IF EXISTS "Anyone can read countries" ON countries_new;
CREATE POLICY "Public can read countries"
  ON countries_new FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- States
DROP POLICY IF EXISTS "Anyone can read states" ON states;
CREATE POLICY "Public can read states"
  ON states FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Districts
DROP POLICY IF EXISTS "Anyone can read districts" ON districts;
CREATE POLICY "Public can read districts"
  ON districts FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Local Bodies
DROP POLICY IF EXISTS "Anyone can read local_bodies" ON local_bodies;
CREATE POLICY "Public can read local_bodies"
  ON local_bodies FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Castes
DROP POLICY IF EXISTS "Anyone can read castes" ON castes;
CREATE POLICY "Public can read castes"
  ON castes FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Education Levels
DROP POLICY IF EXISTS "Anyone can read education_levels" ON education_levels;
CREATE POLICY "Public can read education_levels"
  ON education_levels FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Occupations
DROP POLICY IF EXISTS "Anyone can read occupations" ON occupations;
CREATE POLICY "Public can read occupations"
  ON occupations FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Rasis
DROP POLICY IF EXISTS "Anyone can read rasis" ON rasis_new;
CREATE POLICY "Public can read rasis"
  ON rasis_new FOR SELECT
  TO anon, authenticated
  USING (is_active = true);

-- Nakshatras
DROP POLICY IF EXISTS "Anyone can read nakshatras" ON nakshatras_new;
CREATE POLICY "Public can read nakshatras"
  ON nakshatras_new FOR SELECT
  TO anon, authenticated
  USING (is_active = true);