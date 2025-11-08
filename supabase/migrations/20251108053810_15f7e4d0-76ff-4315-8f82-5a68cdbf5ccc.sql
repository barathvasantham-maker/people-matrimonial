-- Add RLS policy for owners to view all users
CREATE POLICY "Owners can view all users"
ON public.users
FOR SELECT
TO authenticated
USING (is_owner(auth.uid()));

-- Add RLS policy for owners to update all users
CREATE POLICY "Owners can update all users"
ON public.users
FOR UPDATE
TO authenticated
USING (is_owner(auth.uid()));