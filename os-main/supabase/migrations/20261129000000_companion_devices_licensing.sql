-- Print Hub Floating Clipboard Manager: Companion Licensing & Device Authorization Schema

CREATE TABLE IF NOT EXISTS public.companion_memberships (
  user_id TEXT PRIMARY KEY,
  shop_id TEXT,
  email TEXT NOT NULL,
  plan_tier TEXT NOT NULL CHECK (plan_tier IN ('none', 'starter', 'growth', 'enterprise')),
  status TEXT NOT NULL CHECK (status IN ('active', 'trial', 'cancelled_active', 'expired', 'suspended', 'no_membership')),
  period_ends_at TIMESTAMPTZ,
  max_devices INTEGER NOT NULL DEFAULT 2,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.companion_devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL,
  device_id TEXT NOT NULL,
  device_name TEXT NOT NULL,
  os_platform TEXT NOT NULL DEFAULT 'Windows',
  app_version TEXT NOT NULL DEFAULT '1.0.0',
  status TEXT NOT NULL CHECK (status IN ('authorized', 'revoked')) DEFAULT 'authorized',
  last_active_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, device_id)
);

CREATE INDEX IF NOT EXISTS idx_companion_devices_user_id ON public.companion_devices(user_id);
CREATE INDEX IF NOT EXISTS idx_companion_devices_status ON public.companion_devices(status);

ALTER TABLE public.companion_memberships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companion_devices ENABLE ROW LEVEL SECURITY;

-- Users can read their own membership & devices; service role manages authoritative state
CREATE POLICY "Users can view own companion membership"
  ON public.companion_memberships FOR SELECT
  USING (auth.uid()::text = user_id);

CREATE POLICY "Users can view own companion devices"
  ON public.companion_devices FOR SELECT
  USING (auth.uid()::text = user_id);

CREATE POLICY "Users can revoke own companion devices"
  ON public.companion_devices FOR UPDATE
  USING (auth.uid()::text = user_id)
  WITH CHECK (auth.uid()::text = user_id);
