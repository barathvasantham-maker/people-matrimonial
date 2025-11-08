-- Add is_suspended column to users
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS is_suspended boolean DEFAULT false;

-- Create photo_moderation_queue table
CREATE TABLE IF NOT EXISTS public.photo_moderation_queue (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  submitted_by uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  image_url text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES public.users(id)
);

ALTER TABLE public.photo_moderation_queue ENABLE ROW LEVEL SECURITY;

-- Create profile_change_requests table
CREATE TABLE IF NOT EXISTS public.profile_change_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  requested_by uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  change_json jsonb NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz,
  reviewed_by uuid REFERENCES public.users(id)
);

ALTER TABLE public.profile_change_requests ENABLE ROW LEVEL SECURITY;

-- Create admin_employees table
CREATE TABLE IF NOT EXISTS public.admin_employees (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  kyc_status text NOT NULL DEFAULT 'pending' CHECK (kyc_status IN ('pending', 'approved', 'rejected')),
  is_enabled boolean DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.admin_employees ENABLE ROW LEVEL SECURITY;

-- Create action_permissions table
CREATE TABLE IF NOT EXISTS public.action_permissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  role public.app_role NOT NULL CHECK (role IN ('admin', 'agent')),
  action_key text NOT NULL,
  allowed boolean NOT NULL DEFAULT false,
  scope_json jsonb DEFAULT '{}'::jsonb,
  UNIQUE(role, action_key)
);

ALTER TABLE public.action_permissions ENABLE ROW LEVEL SECURITY;

-- Create role_overrides table
CREATE TABLE IF NOT EXISTS public.role_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  action_key text NOT NULL,
  allowed boolean NOT NULL DEFAULT false,
  scope_json jsonb DEFAULT '{}'::jsonb,
  UNIQUE(user_id, action_key)
);

ALTER TABLE public.role_overrides ENABLE ROW LEVEL SECURITY;

-- Create deletion_requests table
CREATE TABLE IF NOT EXISTS public.deletion_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entity_type text NOT NULL CHECK (entity_type IN ('user', 'profile', 'agent')),
  entity_id uuid NOT NULL,
  requested_by uuid NOT NULL REFERENCES public.users(id),
  reason text,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by uuid REFERENCES public.users(id),
  reviewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.deletion_requests ENABLE ROW LEVEL SECURITY;

-- Create is_owner security definer function
CREATE OR REPLACE FUNCTION public.is_owner(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = _user_id AND role = 'owner' AND NOT is_suspended
  )
$$;

-- RLS Policies for photo_moderation_queue
CREATE POLICY "Owners have full access to photo queue"
ON public.photo_moderation_queue
FOR ALL
USING (public.is_owner(auth.uid()));

CREATE POLICY "Admins can view photo queue"
ON public.photo_moderation_queue
FOR SELECT
USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update photo queue"
ON public.photo_moderation_queue
FOR UPDATE
USING (public.is_admin(auth.uid()));

-- RLS Policies for profile_change_requests
CREATE POLICY "Owners have full access to change requests"
ON public.profile_change_requests
FOR ALL
USING (public.is_owner(auth.uid()));

CREATE POLICY "Admins can view change requests"
ON public.profile_change_requests
FOR SELECT
USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update change requests"
ON public.profile_change_requests
FOR UPDATE
USING (public.is_admin(auth.uid()));

-- RLS Policies for admin_employees
CREATE POLICY "Owners have full access to admin employees"
ON public.admin_employees
FOR ALL
USING (public.is_owner(auth.uid()));

CREATE POLICY "Admins can view admin employees"
ON public.admin_employees
FOR SELECT
USING (public.is_admin(auth.uid()));

-- RLS Policies for action_permissions
CREATE POLICY "Owners have full access to action permissions"
ON public.action_permissions
FOR ALL
USING (public.is_owner(auth.uid()));

-- RLS Policies for role_overrides
CREATE POLICY "Owners have full access to role overrides"
ON public.role_overrides
FOR ALL
USING (public.is_owner(auth.uid()));

-- RLS Policies for deletion_requests
CREATE POLICY "Owners have full access to deletion requests"
ON public.deletion_requests
FOR ALL
USING (public.is_owner(auth.uid()));

CREATE POLICY "Admins can create deletion requests"
ON public.deletion_requests
FOR INSERT
WITH CHECK (public.is_admin(auth.uid()) AND requested_by = auth.uid());

CREATE POLICY "Admins can view deletion requests"
ON public.deletion_requests
FOR SELECT
USING (public.is_admin(auth.uid()));

-- Insert default action permissions for admin role
INSERT INTO public.action_permissions (role, action_key, allowed) VALUES
  ('admin', 'user.view', true),
  ('admin', 'user.edit', true),
  ('admin', 'user.delete', false),
  ('admin', 'profile.view', true),
  ('admin', 'profile.edit', true),
  ('admin', 'profile.delete', false),
  ('admin', 'profile.photo.approve', true),
  ('admin', 'agent.view', true),
  ('admin', 'agent.kyc.approve', true),
  ('admin', 'payout.approve', false),
  ('admin', 'payment.refund', false),
  ('admin', 'commission.set', false)
ON CONFLICT (role, action_key) DO NOTHING;

-- Insert safety configs
INSERT INTO public.configs (key, value_json, description) VALUES
  ('owners', '{"owner_user_ids": []}'::jsonb, 'List of owner user IDs'),
  ('safety', '{"require_photo_approval": true, "require_profile_edit_approval": true}'::jsonb, 'Safety toggles for moderation')
ON CONFLICT (key) DO NOTHING;