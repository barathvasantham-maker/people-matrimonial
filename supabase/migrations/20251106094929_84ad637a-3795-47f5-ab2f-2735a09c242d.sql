-- Create RPC function to handle successful unlock
CREATE OR REPLACE FUNCTION public.handle_successful_unlock(
  p_buyer_user_id uuid,
  p_profile_id uuid,
  p_provider text,
  p_order_id text,
  p_payment_id text,
  p_amount_minor_units integer,
  p_currency text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insert or update contact_unlocks (idempotent)
  INSERT INTO public.contact_unlocks (
    buyer_user_id,
    profile_id,
    provider,
    payment_order_id,
    payment_receipt_id,
    price_minor_units,
    currency,
    status,
    unlocked_at
  )
  VALUES (
    p_buyer_user_id,
    p_profile_id,
    p_provider::payment_provider,
    p_order_id,
    p_payment_id,
    p_amount_minor_units,
    p_currency,
    'success'::payment_status,
    now()
  )
  ON CONFLICT (buyer_user_id, profile_id, payment_order_id)
  DO UPDATE SET
    payment_receipt_id = EXCLUDED.payment_receipt_id,
    status = 'success'::payment_status,
    unlocked_at = COALESCE(contact_unlocks.unlocked_at, now());
END;
$$;

-- Create unique constraint if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'contact_unlocks_buyer_profile_order_key'
  ) THEN
    ALTER TABLE public.contact_unlocks 
    ADD CONSTRAINT contact_unlocks_buyer_profile_order_key 
    UNIQUE (buyer_user_id, profile_id, payment_order_id);
  END IF;
END;
$$;