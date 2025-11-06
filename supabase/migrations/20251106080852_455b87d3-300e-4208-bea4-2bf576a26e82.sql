-- Create enums
CREATE TYPE public.app_role AS ENUM ('user', 'agent', 'admin');
CREATE TYPE public.profile_status AS ENUM ('draft', 'active', 'paused', 'blocked');
CREATE TYPE public.privacy_level AS ENUM ('public', 'blurred', 'private');
CREATE TYPE public.payment_provider AS ENUM ('razorpay', 'stripe', 'paypal', 'dummy');
CREATE TYPE public.payment_status AS ENUM ('pending', 'success', 'failed');
CREATE TYPE public.wallet_owner_type AS ENUM ('agent', 'platform');
CREATE TYPE public.transaction_direction AS ENUM ('credit', 'debit');
CREATE TYPE public.transaction_source AS ENUM ('contact_unlock', 'manual_adjust', 'payout');
CREATE TYPE public.payout_method AS ENUM ('upi', 'bank');
CREATE TYPE public.payout_status AS ENUM ('pending', 'approved', 'rejected', 'paid');
CREATE TYPE public.report_status AS ENUM ('open', 'under_review', 'resolved', 'rejected');
CREATE TYPE public.gender AS ENUM ('male', 'female', 'other');
CREATE TYPE public.marital_status AS ENUM ('never_married', 'divorced', 'widowed', 'separated');

-- Users table (extends auth.users)
CREATE TABLE public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  role app_role NOT NULL DEFAULT 'user',
  phone TEXT,
  country TEXT DEFAULT 'IN',
  language TEXT DEFAULT 'en',
  timezone TEXT DEFAULT 'Asia/Kolkata',
  is_email_verified BOOLEAN DEFAULT false,
  is_phone_verified BOOLEAN DEFAULT false,
  kyc_approved BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  managed_by_agent_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  status profile_status NOT NULL DEFAULT 'draft',
  gender gender NOT NULL,
  date_of_birth DATE NOT NULL,
  height_cm INTEGER,
  marital_status marital_status NOT NULL,
  religion TEXT,
  caste TEXT,
  mother_tongue TEXT,
  languages TEXT[] DEFAULT '{}',
  education TEXT,
  profession TEXT,
  income_range TEXT,
  country TEXT DEFAULT 'IN',
  state TEXT,
  city TEXT,
  about TEXT,
  privacy privacy_level NOT NULL DEFAULT 'public',
  photos TEXT[] DEFAULT '{}',
  video_url TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  contact_whatsapp TEXT,
  horoscope_data JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Preferences table
CREATE TABLE public.preferences (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL UNIQUE,
  min_age INTEGER,
  max_age INTEGER,
  min_height INTEGER,
  max_height INTEGER,
  religions TEXT[] DEFAULT '{}',
  castes TEXT[] DEFAULT '{}',
  countries TEXT[] DEFAULT '{}',
  states TEXT[] DEFAULT '{}',
  cities TEXT[] DEFAULT '{}',
  education_levels TEXT[] DEFAULT '{}',
  professions TEXT[] DEFAULT '{}',
  marital_statuses TEXT[] DEFAULT '{}',
  has_horoscope BOOLEAN,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Contact unlocks table
CREATE TABLE public.contact_unlocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  price_minor_units INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  provider payment_provider NOT NULL,
  status payment_status NOT NULL DEFAULT 'pending',
  payment_order_id TEXT,
  payment_receipt_id TEXT,
  unlocked_at TIMESTAMPTZ,
  managed_by_agent_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(buyer_user_id, profile_id, payment_order_id)
);

-- Wallets table
CREATE TABLE public.wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_type wallet_owner_type NOT NULL,
  owner_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
  currency TEXT NOT NULL DEFAULT 'INR',
  balance_minor_units INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(owner_type, owner_id, currency)
);

-- Wallet transactions table
CREATE TABLE public.wallet_txns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  wallet_id UUID REFERENCES public.wallets(id) ON DELETE CASCADE NOT NULL,
  direction transaction_direction NOT NULL,
  amount_minor_units INTEGER NOT NULL,
  source transaction_source NOT NULL,
  reference_id UUID,
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Payout requests table
CREATE TABLE public.payout_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  amount_minor_units INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'INR',
  payout_method payout_method NOT NULL,
  upi_id TEXT,
  bank_ifsc TEXT,
  bank_account TEXT,
  status payout_status NOT NULL DEFAULT 'pending',
  admin_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  processed_at TIMESTAMPTZ
);

-- Payments table
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider payment_provider NOT NULL,
  order_id TEXT NOT NULL UNIQUE,
  signature_json JSONB,
  status payment_status NOT NULL,
  raw_webhook_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Reports table
CREATE TABLE public.reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  target_profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  reason TEXT NOT NULL,
  status report_status NOT NULL DEFAULT 'open',
  admin_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ
);

-- Configs table
CREATE TABLE public.configs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key TEXT NOT NULL UNIQUE,
  value_json JSONB NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Audit logs table
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES public.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id UUID,
  diff_json JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Shortlists table (user saves profiles)
CREATE TABLE public.shortlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, profile_id)
);

-- Profile views table (tracking who viewed which profile)
CREATE TABLE public.profile_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  viewer_user_id UUID REFERENCES public.users(id) ON DELETE CASCADE NOT NULL,
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  viewed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contact_unlocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wallet_txns ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payout_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shortlists ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profile_views ENABLE ROW LEVEL SECURITY;

-- Helper functions
CREATE OR REPLACE FUNCTION public.is_admin(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = _user_id AND role = 'admin'
  )
$$;

CREATE OR REPLACE FUNCTION public.is_agent(_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = _user_id AND role = 'agent'
  )
$$;

CREATE OR REPLACE FUNCTION public.has_unlocked(_viewer_id UUID, _profile_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.contact_unlocks
    WHERE buyer_user_id = _viewer_id
      AND profile_id = _profile_id
      AND status = 'success'
  )
$$;

CREATE OR REPLACE FUNCTION public.can_view_contact(_viewer_id UUID, _profile_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    -- Is owner
    EXISTS (SELECT 1 FROM public.profiles WHERE id = _profile_id AND owner_user_id = _viewer_id)
    OR
    -- Is admin
    public.is_admin(_viewer_id)
    OR
    -- Has unlocked
    public.has_unlocked(_viewer_id, _profile_id)
  )
$$;

-- Create safe profiles view
CREATE OR REPLACE VIEW public.profiles_safe AS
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

-- RLS Policies

-- users policies
CREATE POLICY "Users can view their own data" ON public.users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own data" ON public.users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Admins have full access to users" ON public.users
  FOR ALL USING (public.is_admin(auth.uid()));

-- profiles policies
CREATE POLICY "Active public profiles visible to all" ON public.profiles
  FOR SELECT USING (
    status = 'active' AND privacy != 'private'
  );

CREATE POLICY "Owners can view their profiles" ON public.profiles
  FOR SELECT USING (owner_user_id = auth.uid());

CREATE POLICY "Agents can view managed profiles" ON public.profiles
  FOR SELECT USING (managed_by_agent_id = auth.uid());

CREATE POLICY "Owners can insert their profiles" ON public.profiles
  FOR INSERT WITH CHECK (owner_user_id = auth.uid());

CREATE POLICY "Owners can update their profiles" ON public.profiles
  FOR UPDATE USING (owner_user_id = auth.uid());

CREATE POLICY "Agents can update managed profiles" ON public.profiles
  FOR UPDATE USING (managed_by_agent_id = auth.uid());

CREATE POLICY "Owners can delete their profiles" ON public.profiles
  FOR DELETE USING (owner_user_id = auth.uid());

CREATE POLICY "Admins have full access to profiles" ON public.profiles
  FOR ALL USING (public.is_admin(auth.uid()));

-- preferences policies
CREATE POLICY "Users can view own preferences" ON public.preferences
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can insert own preferences" ON public.preferences
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own preferences" ON public.preferences
  FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Admins can view all preferences" ON public.preferences
  FOR SELECT USING (public.is_admin(auth.uid()));

-- contact_unlocks policies
CREATE POLICY "Buyers can view own unlocks" ON public.contact_unlocks
  FOR SELECT USING (buyer_user_id = auth.uid());

CREATE POLICY "Buyers can create unlocks" ON public.contact_unlocks
  FOR INSERT WITH CHECK (buyer_user_id = auth.uid());

CREATE POLICY "Admins can view all unlocks" ON public.contact_unlocks
  FOR SELECT USING (public.is_admin(auth.uid()));

-- wallets policies
CREATE POLICY "Wallet owners can view own wallet" ON public.wallets
  FOR SELECT USING (owner_id = auth.uid());

CREATE POLICY "Admins can view all wallets" ON public.wallets
  FOR SELECT USING (public.is_admin(auth.uid()));

-- wallet_txns policies
CREATE POLICY "Users can view own wallet txns" ON public.wallet_txns
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM public.wallets
      WHERE wallets.id = wallet_txns.wallet_id
        AND wallets.owner_id = auth.uid()
    )
  );

CREATE POLICY "Admins can view all wallet txns" ON public.wallet_txns
  FOR SELECT USING (public.is_admin(auth.uid()));

-- payout_requests policies
CREATE POLICY "Agents can view own payout requests" ON public.payout_requests
  FOR SELECT USING (agent_user_id = auth.uid());

CREATE POLICY "Agents can create payout requests" ON public.payout_requests
  FOR INSERT WITH CHECK (agent_user_id = auth.uid());

CREATE POLICY "Admins can view all payout requests" ON public.payout_requests
  FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update payout requests" ON public.payout_requests
  FOR UPDATE USING (public.is_admin(auth.uid()));

-- payments policies (admin only)
CREATE POLICY "Admins can view all payments" ON public.payments
  FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can insert payments" ON public.payments
  FOR INSERT WITH CHECK (public.is_admin(auth.uid()));

-- reports policies
CREATE POLICY "Users can view own reports" ON public.reports
  FOR SELECT USING (reporter_user_id = auth.uid());

CREATE POLICY "Users can create reports" ON public.reports
  FOR INSERT WITH CHECK (reporter_user_id = auth.uid());

CREATE POLICY "Admins can view all reports" ON public.reports
  FOR SELECT USING (public.is_admin(auth.uid()));

CREATE POLICY "Admins can update reports" ON public.reports
  FOR UPDATE USING (public.is_admin(auth.uid()));

-- configs policies (admin only)
CREATE POLICY "Admins can manage configs" ON public.configs
  FOR ALL USING (public.is_admin(auth.uid()));

-- audit_logs policies (admin only)
CREATE POLICY "Admins can view audit logs" ON public.audit_logs
  FOR SELECT USING (public.is_admin(auth.uid()));

-- shortlists policies
CREATE POLICY "Users can view own shortlists" ON public.shortlists
  FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create shortlists" ON public.shortlists
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own shortlists" ON public.shortlists
  FOR DELETE USING (user_id = auth.uid());

-- profile_views policies
CREATE POLICY "Users can view own profile views" ON public.profile_views
  FOR SELECT USING (viewer_user_id = auth.uid());

CREATE POLICY "Users can create profile views" ON public.profile_views
  FOR INSERT WITH CHECK (viewer_user_id = auth.uid());

CREATE POLICY "Admins can view all profile views" ON public.profile_views
  FOR SELECT USING (public.is_admin(auth.uid()));

-- Triggers for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_preferences_updated_at BEFORE UPDATE ON public.preferences
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_wallets_updated_at BEFORE UPDATE ON public.wallets
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_configs_updated_at BEFORE UPDATE ON public.configs
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default configs
INSERT INTO public.configs (key, value_json, description) VALUES
  ('per_contact_price_inr', '{"amount": 4900, "currency": "INR"}', 'Price per contact unlock in INR (minor units)'),
  ('agent_commission_pct', '{"percentage": 30}', 'Agent commission percentage'),
  ('min_payout_threshold_inr', '{"amount": 50000}', 'Minimum payout threshold in INR (minor units)'),
  ('supported_currencies', '{"currencies": ["INR", "USD", "AED", "SAR", "PKR", "BDT", "LKR"]}', 'List of supported currencies');

-- Auto-create user row when auth.users is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.users (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();