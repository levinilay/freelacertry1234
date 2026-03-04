import { createClient } from "@/lib/supabase/server";
import { getTranslations } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import Link from "next/link";

export default async function ProposalAnalyticsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: proposalsData, error: proposalsError } = await supabase
    .from("proposals")
    .select("id, project_type, budget_range, tone, deal_outcome")
    .eq("user_id", user.id);

  let proposals: { id: string; project_type: string; budget_range: string; tone: string; deal_outcome?: string | null }[] = proposalsData ?? [];
  if (proposalsError) {
    const { data: fallback } = await supabase
      .from("proposals")
      .select("id, project_type, budget_range, tone")
      .eq("user_id", user.id);
    proposals = fallback ?? [];
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("locale, subscription_tier")
    .eq("id", user.id)
    .single();
  const locale: Locale = profile?.locale === "he" ? "he" : "en";
  const t = getTranslations(locale);
  const isPro = profile?.subscription_tier === "pro" || profile?.subscription_tier === "premium";

  const total = proposals?.length ?? 0;
  const withOutcome = proposals?.filter((p) => p.deal_outcome === "won" || p.deal_outcome === "lost") ?? [];
  const won = withOutcome.filter((p) => p.deal_outcome === "won").length;
  const lost = withOutcome.filter((p) => p.deal_outcome === "lost").length;
  const decided = won + lost;
  const winRate = decided > 0 ? Math.round((won / decided) * 100) : null;

  const budgetCounts: Record<string, number> = {};
  const projectCounts: Record<string, number> = {};
  const toneWins: Record<string, number> = {};
  const toneTotal: Record<string, number> = {};
  proposals?.forEach((p) => {
    budgetCounts[p.budget_range] = (budgetCounts[p.budget_range] ?? 0) + 1;
    projectCounts[p.project_type] = (projectCounts[p.project_type] ?? 0) + 1;
    if (p.deal_outcome === "won" || p.deal_outcome === "lost") {
      toneTotal[p.tone] = (toneTotal[p.tone] ?? 0) + 1;
      if (p.deal_outcome === "won") toneWins[p.tone] = (toneWins[p.tone] ?? 0) + 1;
    }
  });
  const mostUsedBudget =
    Object.keys(budgetCounts).length > 0
      ? Object.entries(budgetCounts).sort((a, b) => b[1] - a[1])[0][0]
      : null;
  const mostUsedProjectType =
    Object.keys(projectCounts).length > 0
      ? Object.entries(projectCounts).sort((a, b) => b[1] - a[1])[0][0]
      : null;
  let mostSuccessfulTone: string | null = null;
  let bestToneRate = 0;
  Object.keys(toneTotal).forEach((tone) => {
    const rate = (toneWins[tone] ?? 0) / toneTotal[tone];
    if (rate > bestToneRate) {
      bestToneRate = rate;
      mostSuccessfulTone = tone;
    }
  });

  const statCard = (label: string, value: string | number | null, hint?: string) => (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">
        {value ?? "—"}
      </p>
      {hint && <p className="mt-2 text-xs text-slate-400">{hint}</p>}
    </div>
  );

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900">{t.analytics.title}</h1>
      <p className="mt-1 text-slate-500">{t.analytics.subtitle}</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {statCard(t.analytics.totalGenerated, total)}
        {statCard(
          t.analytics.winRate,
          winRate != null ? `${winRate}%` : null,
          decided === 0 ? t.analytics.winRateHint : undefined
        )}
        {statCard(t.analytics.avgBudget, mostUsedBudget ?? null)}
        {statCard(t.analytics.mostUsedProjectType, mostUsedProjectType ?? null)}
      </div>
      <div className="mt-6">
        {statCard(
          t.analytics.mostSuccessfulTone,
          mostSuccessfulTone ?? null,
          decided === 0 ? t.analytics.winRateHint : undefined
        )}
      </div>
      {total === 0 && (
        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-8 text-center text-slate-500">
          <p className="font-medium">{t.analytics.noData}</p>
          <p className="mt-2 text-sm">{t.analytics.noDataHint}</p>
          <Link
            href="/dashboard"
            className="mt-4 inline-block text-brand-600 hover:text-brand-700 font-medium"
          >
            {t.dashboard.createFirstProposal}
          </Link>
        </div>
      )}
      {isPro && total > 0 && (
        <div className="mt-8 rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-amber-800 text-sm">
          {t.analytics.proUpsell}
        </div>
      )}
    </div>
  );
}
