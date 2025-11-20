-- Populate districts table from locations_master
INSERT INTO public.districts (name, state_id, is_active, created_at)
SELECT DISTINCT 
  lm.district_name,
  s.id as state_id,
  true as is_active,
  now() as created_at
FROM public.locations_master lm
INNER JOIN public.states s ON LOWER(TRIM(s.name)) = LOWER(TRIM(lm.state_name))
WHERE lm.district_name IS NOT NULL 
  AND lm.district_name != ''
  AND NOT EXISTS (
    SELECT 1 FROM public.districts d 
    WHERE LOWER(TRIM(d.name)) = LOWER(TRIM(lm.district_name)) 
    AND d.state_id = s.id
  )
ORDER BY lm.district_name;