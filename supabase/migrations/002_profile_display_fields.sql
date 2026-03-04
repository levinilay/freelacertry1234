-- Add freelancer display info used in every proposal
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS full_name TEXT,
  ADD COLUMN IF NOT EXISTS proposal_email TEXT;

COMMENT ON COLUMN public.profiles.full_name IS 'Name shown in proposals (e.g. "Jane Smith")';
COMMENT ON COLUMN public.profiles.proposal_email IS 'Email shown in proposals; defaults to auth email if null';
