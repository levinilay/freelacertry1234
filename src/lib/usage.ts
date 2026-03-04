import { createClient } from "@/lib/supabase/server";
import { TIER_LIMITS, type SubscriptionTier } from "./types";

export async function getCurrentMonthUsage(userId: string): Promise<number> {
  const supabase = await createClient();
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const { data } = await supabase
    .from("usage")
    .select("proposals_generated")
    .eq("user_id", userId)
    .eq("month", month)
    .single();

  return data?.proposals_generated ?? 0;
}

export async function getProfileTier(userId: string): Promise<SubscriptionTier> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("subscription_tier")
    .eq("id", userId)
    .single();

  const tier = (data?.subscription_tier as SubscriptionTier) ?? "free";
  return tier;
}

export async function canGenerateProposal(userId: string): Promise<{
  allowed: boolean;
  used: number;
  limit: number;
  tier: SubscriptionTier;
}> {
  const [used, tier] = await Promise.all([
    getCurrentMonthUsage(userId),
    getProfileTier(userId),
  ]);
  const limit = TIER_LIMITS[tier];
  const allowed = limit === -1 ? true : used < limit;
  return { allowed, used, limit: limit === -1 ? Infinity : limit, tier };
}

export async function incrementUsage(userId: string): Promise<void> {
  const supabase = await createClient();
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const { data: existing } = await supabase
    .from("usage")
    .select("id, proposals_generated")
    .eq("user_id", userId)
    .eq("month", month)
    .single();

  if (existing) {
    await supabase
      .from("usage")
      .update({ proposals_generated: existing.proposals_generated + 1 })
      .eq("id", existing.id);
  } else {
    await supabase.from("usage").insert({
      user_id: userId,
      month,
      proposals_generated: 1,
    });
  }
}
