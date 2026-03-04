"use server";

import { createClient } from "@/lib/supabase/server";
import type { Locale } from "@/lib/i18n";

export async function updateProfileDetailsAction(params: {
  fullName: string;
  proposalEmail: string;
}): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: params.fullName.trim() || null,
      proposal_email: params.proposalEmail.trim() || null,
    })
    .eq("id", user.id);

  if (error) return { error: error.message };
  return {};
}

export async function updateProfileLocaleAction(locale: Locale): Promise<{ error?: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("profiles")
    .update({ locale })
    .eq("id", user.id);

  if (error) return { error: error.message };
  return {};
}
