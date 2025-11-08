-- Add RLS policies for owners to manage user-specific permissions
CREATE POLICY "Owners can view role overrides"
ON public.role_overrides
FOR SELECT
TO authenticated
USING (is_owner(auth.uid()));

CREATE POLICY "Owners can insert role overrides"
ON public.role_overrides
FOR INSERT
TO authenticated
WITH CHECK (is_owner(auth.uid()));

CREATE POLICY "Owners can update role overrides"
ON public.role_overrides
FOR UPDATE
TO authenticated
USING (is_owner(auth.uid()));

CREATE POLICY "Owners can delete role overrides"
ON public.role_overrides
FOR DELETE
TO authenticated
USING (is_owner(auth.uid()));