-- Add deal outcome for proposal analytics (won/lost)
ALTER TABLE public.proposals
ADD COLUMN IF NOT EXISTS deal_outcome TEXT CHECK (deal_outcome IN ('won', 'lost'));

CREATE INDEX IF NOT EXISTS idx_proposals_deal_outcome ON public.proposals(deal_outcome) WHERE deal_outcome IS NOT NULL;
