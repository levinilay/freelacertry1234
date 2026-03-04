import { createClient } from "@/lib/supabase/server";
import { canGenerateProposal } from "@/lib/usage";
import { getTranslations } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { ProposalGenerator } from "@/components/dashboard/ProposalGenerator";
import { UsageBadge } from "@/components/dashboard/UsageBadge";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const usage = await canGenerateProposal(user.id);
  const { data: profile } = await supabase
    .from("profiles")
    .select("locale")
    .eq("id", user.id)
    .single();
  const locale: Locale = profile?.locale === "he" ? "he" : "en";
  const t = getTranslations(locale);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-slate-900">{t.dashboard.newProposal}</h1>
        <UsageBadge used={usage.used} limit={usage.limit} tier={usage.tier} locale={locale} />
      </div>
      <ProposalGenerator
        allowed={usage.allowed}
        used={usage.used}
        limit={usage.limit}
        limitReached={!usage.allowed && usage.limit < Infinity}
      />
    </div>
  );
}
