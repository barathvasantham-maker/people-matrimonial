-- Fix security warning by setting search_path for the generate_user_display_id function
CREATE OR REPLACE FUNCTION public.generate_user_display_id(p_state_code text, p_district_code text)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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