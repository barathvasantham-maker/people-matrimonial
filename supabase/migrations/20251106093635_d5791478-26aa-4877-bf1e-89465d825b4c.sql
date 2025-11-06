-- Create payments_meta table for order metadata
CREATE TABLE public.payments_meta (
  order_id TEXT PRIMARY KEY,
  buyer_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount_minor_units INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.payments_meta ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Admins can view all payment metadata"
ON public.payments_meta
FOR SELECT
USING (public.is_admin(auth.uid()));

CREATE POLICY "Users can view own payment metadata"
ON public.payments_meta
FOR SELECT
USING (buyer_user_id = auth.uid());

CREATE POLICY "Authenticated users can create payment metadata"
ON public.payments_meta
FOR INSERT
WITH CHECK (buyer_user_id = auth.uid());

-- Create index for faster lookups
CREATE INDEX idx_payments_meta_buyer ON public.payments_meta(buyer_user_id);
CREATE INDEX idx_payments_meta_profile ON public.payments_meta(profile_id);