-- Preferred language for the account (used in dashboard, proposals, etc.)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS locale TEXT NOT NULL DEFAULT 'en' CHECK (locale IN ('en', 'he'));

COMMENT ON COLUMN public.profiles.locale IS 'User preferred language: en (English), he (Hebrew)';
