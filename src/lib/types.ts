export type SubscriptionTier = "free" | "pro" | "premium";

export const TIER_LIMITS: Record<SubscriptionTier, number> = {
  free: 5,
  pro: 100,
  premium: -1, // unlimited
};

export interface ProposalFormData {
  clientName: string;
  clientCompany: string;
  projectType: string;
  budgetRange: string;
  timeline: string;
  projectDetails: string;
  tone: string;
}

export type ToneOption = "professional" | "friendly" | "premium" | "high-ticket-confident";

export type DealOutcome = "won" | "lost" | null;

export interface Proposal {
  id: string;
  user_id: string;
  client_name: string;
  project_type: string;
  budget_range: string;
  tone: string;
  content: string;
  created_at: string;
  deal_outcome?: DealOutcome;
}

export interface ClientProfile {
  id: string;
  user_id: string;
  client_name: string;
  industry: string | null;
  notes: string | null;
  avg_budget: string | null;
  communication_style: string | null;
}

export interface UsageRecord {
  user_id: string;
  month: string;
  proposals_generated: number;
}
