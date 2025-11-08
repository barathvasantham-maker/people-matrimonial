-- Temporarily disable mutual unlock requirement for chat testing
DROP POLICY IF EXISTS "Users can create chats if mutual unlock exists" ON public.chats;

CREATE POLICY "Users can create chats (TESTING MODE - no unlock required)"
ON public.chats
FOR INSERT
TO public
WITH CHECK (
  (auth.uid() = user_a) OR (auth.uid() = user_b)
);