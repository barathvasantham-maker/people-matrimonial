-- Create enum for interest status
CREATE TYPE public.interest_status AS ENUM ('pending', 'accepted', 'declined');

-- Create interests table for managing profile interests
CREATE TABLE public.interests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  receiver_profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status interest_status NOT NULL DEFAULT 'pending',
  message TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  responded_at TIMESTAMPTZ,
  UNIQUE(sender_user_id, receiver_profile_id)
);

-- Enable RLS on interests
ALTER TABLE public.interests ENABLE ROW LEVEL SECURITY;

-- RLS Policies for interests
CREATE POLICY "Users can send interests"
ON public.interests
FOR INSERT
TO authenticated
WITH CHECK (sender_user_id = auth.uid());

CREATE POLICY "Users can view sent interests"
ON public.interests
FOR SELECT
TO authenticated
USING (sender_user_id = auth.uid());

CREATE POLICY "Users can view received interests"
ON public.interests
FOR SELECT
TO authenticated
USING (
  receiver_profile_id IN (
    SELECT id FROM public.profiles WHERE owner_user_id = auth.uid()
  )
);

CREATE POLICY "Users can update received interests"
ON public.interests
FOR UPDATE
TO authenticated
USING (
  receiver_profile_id IN (
    SELECT id FROM public.profiles WHERE owner_user_id = auth.uid()
  )
);

CREATE POLICY "Admins can view all interests"
ON public.interests
FOR SELECT
TO authenticated
USING (is_admin(auth.uid()));

-- Create index for better query performance
CREATE INDEX idx_interests_sender ON public.interests(sender_user_id);
CREATE INDEX idx_interests_receiver ON public.interests(receiver_profile_id);
CREATE INDEX idx_interests_status ON public.interests(status);