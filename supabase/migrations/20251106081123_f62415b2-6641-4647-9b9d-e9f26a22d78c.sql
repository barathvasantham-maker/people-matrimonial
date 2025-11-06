-- Fix security definer view by converting to security invoker
DROP VIEW IF EXISTS public.profiles_safe;

CREATE OR REPLACE VIEW public.profiles_safe WITH (security_invoker=true) AS
SELECT
  p.id,
  p.owner_user_id,
  p.managed_by_agent_id,
  p.status,
  p.gender,
  p.date_of_birth,
  p.height_cm,
  p.marital_status,
  p.religion,
  p.caste,
  p.mother_tongue,
  p.languages,
  p.education,
  p.profession,
  p.income_range,
  p.country,
  p.state,
  p.city,
  p.about,
  p.privacy,
  p.photos,
  p.video_url,
  p.horoscope_data,
  -- Conditionally reveal contact info
  CASE
    WHEN public.can_view_contact(auth.uid(), p.id) THEN p.contact_phone
    ELSE NULL
  END AS contact_phone,
  CASE
    WHEN public.can_view_contact(auth.uid(), p.id) THEN p.contact_email
    ELSE NULL
  END AS contact_email,
  CASE
    WHEN public.can_view_contact(auth.uid(), p.id) THEN p.contact_whatsapp
    ELSE NULL
  END AS contact_whatsapp,
  p.created_at,
  p.updated_at
FROM public.profiles p;

-- Fix search_path for handle_new_user function - already has SET search_path
-- No changes needed as it already has SET search_path = public