-- Create enum for message types
CREATE TYPE message_type AS ENUM ('text', 'image', 'system');

-- Create chats table for 1-to-1 conversations
CREATE TABLE public.chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a UUID NOT NULL,
  user_b UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_message_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_active BOOLEAN NOT NULL DEFAULT true,
  UNIQUE(user_a, user_b),
  CHECK (user_a < user_b) -- Ensures consistent ordering
);

-- Create chat_messages table
CREATE TABLE public.chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL,
  message_text TEXT NOT NULL,
  message_type message_type NOT NULL DEFAULT 'text',
  is_flagged BOOLEAN NOT NULL DEFAULT false,
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create chat_moderation_logs table
CREATE TABLE public.chat_moderation_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID NOT NULL REFERENCES public.chats(id) ON DELETE CASCADE,
  message_id UUID REFERENCES public.chat_messages(id) ON DELETE SET NULL,
  sender_id UUID NOT NULL,
  reason TEXT NOT NULL,
  original_content TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Create index for performance
CREATE INDEX idx_chat_messages_chat_id ON public.chat_messages(chat_id);
CREATE INDEX idx_chat_messages_created_at ON public.chat_messages(created_at DESC);
CREATE INDEX idx_chats_users ON public.chats(user_a, user_b);
CREATE INDEX idx_chats_last_message ON public.chats(last_message_at DESC);

-- Enable RLS
ALTER TABLE public.chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_moderation_logs ENABLE ROW LEVEL SECURITY;

-- Helper function to check if users have mutual unlock
CREATE OR REPLACE FUNCTION public.users_have_mutual_unlock(_user_a UUID, _user_b UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.contact_unlocks
    WHERE buyer_user_id = _user_a 
      AND profile_id IN (SELECT id FROM public.profiles WHERE owner_user_id = _user_b)
      AND status = 'success'
  ) AND EXISTS (
    SELECT 1 FROM public.contact_unlocks
    WHERE buyer_user_id = _user_b 
      AND profile_id IN (SELECT id FROM public.profiles WHERE owner_user_id = _user_a)
      AND status = 'success'
  )
$$;

-- RLS Policies for chats table
CREATE POLICY "Users can view their own chats"
ON public.chats
FOR SELECT
USING (
  auth.uid() = user_a 
  OR auth.uid() = user_b
  OR public.is_admin(auth.uid())
);

CREATE POLICY "Users can create chats if mutual unlock exists"
ON public.chats
FOR INSERT
WITH CHECK (
  auth.uid() IN (user_a, user_b)
  AND public.users_have_mutual_unlock(user_a, user_b)
);

CREATE POLICY "Users can update their own chats"
ON public.chats
FOR UPDATE
USING (
  auth.uid() = user_a 
  OR auth.uid() = user_b
  OR public.is_admin(auth.uid())
);

-- RLS Policies for chat_messages table
CREATE POLICY "Users can view messages in their chats"
ON public.chat_messages
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.chats
    WHERE chats.id = chat_messages.chat_id
    AND (chats.user_a = auth.uid() OR chats.user_b = auth.uid())
  )
  OR public.is_admin(auth.uid())
);

CREATE POLICY "Users can send messages in their chats"
ON public.chat_messages
FOR INSERT
WITH CHECK (
  sender_id = auth.uid()
  AND EXISTS (
    SELECT 1 FROM public.chats
    WHERE chats.id = chat_messages.chat_id
    AND (chats.user_a = auth.uid() OR chats.user_b = auth.uid())
    AND chats.is_active = true
  )
);

CREATE POLICY "Users can update their own messages"
ON public.chat_messages
FOR UPDATE
USING (sender_id = auth.uid() OR public.is_admin(auth.uid()));

-- RLS Policies for chat_moderation_logs
CREATE POLICY "Admins can view all moderation logs"
ON public.chat_moderation_logs
FOR SELECT
USING (public.is_admin(auth.uid()));

CREATE POLICY "System can insert moderation logs"
ON public.chat_moderation_logs
FOR INSERT
WITH CHECK (true);

-- Function to update last_message_at
CREATE OR REPLACE FUNCTION public.update_chat_last_message()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  UPDATE public.chats
  SET last_message_at = NEW.created_at
  WHERE id = NEW.chat_id;
  RETURN NEW;
END;
$$;

-- Trigger to update last_message_at
CREATE TRIGGER update_chat_timestamp
AFTER INSERT ON public.chat_messages
FOR EACH ROW
EXECUTE FUNCTION public.update_chat_last_message();

-- Enable realtime for chat_messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.chats;