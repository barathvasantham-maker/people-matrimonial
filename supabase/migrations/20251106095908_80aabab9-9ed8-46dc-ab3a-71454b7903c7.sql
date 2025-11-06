-- Create agents_overrides table for per-agent commission settings
CREATE TABLE IF NOT EXISTS public.agents_overrides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  agent_user_id uuid NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  commission_pct integer NOT NULL CHECK (commission_pct >= 0 AND commission_pct <= 100),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE (agent_user_id)
);

-- Enable RLS
ALTER TABLE public.agents_overrides ENABLE ROW LEVEL SECURITY;

-- RLS policies
CREATE POLICY "Admins can view all agent overrides"
  ON public.agents_overrides
  FOR SELECT
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can insert agent overrides"
  ON public.agents_overrides
  FOR INSERT
  WITH CHECK (is_admin(auth.uid()));

CREATE POLICY "Admins can update agent overrides"
  ON public.agents_overrides
  FOR UPDATE
  USING (is_admin(auth.uid()));

CREATE POLICY "Admins can delete agent overrides"
  ON public.agents_overrides
  FOR DELETE
  USING (is_admin(auth.uid()));

-- Create trigger for updated_at
CREATE TRIGGER update_agents_overrides_updated_at
  BEFORE UPDATE ON public.agents_overrides
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default config values if they don't exist
INSERT INTO public.configs (key, value_json, description)
VALUES 
  ('per_contact_price_minor_units', '9900', 'Price in minor units (paise) for unlocking contact details')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.configs (key, value_json, description)
VALUES 
  ('agent_commission_pct', '30', 'Default agent commission percentage')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.configs (key, value_json, description)
VALUES 
  ('min_payout_threshold_minor_units', '50000', 'Minimum payout threshold in minor units (paise)')
ON CONFLICT (key) DO NOTHING;

INSERT INTO public.configs (key, value_json, description)
VALUES 
  ('supported_currencies', '["INR", "USD"]', 'List of supported currencies')
ON CONFLICT (key) DO NOTHING;