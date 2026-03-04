import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { getTranslations } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

export default async function SavedProposalsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: proposalsWithOutcome, error: outcomeErr } = await supabase
    .from("proposals")
    .select("id, client_name, project_type, budget_range, created_at, deal_outcome")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  let proposals: { id: string; client_name: string; project_type: string; budget_range: string; created_at: string; deal_outcome?: string | null }[] = proposalsWithOutcome ?? [];
  if (outcomeErr) {
    const { data: fallback } = await supabase
      .from("proposals")
      .select("id, client_name, project_type, budget_range, created_at")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    proposals = (fallback ?? []).map((p) => ({ ...p, deal_outcome: null }));
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("locale")
    .eq("id", user.id)
    .single();
  const locale: Locale = profile?.locale === "he" ? "he" : "en";
  const t = getTranslations(locale);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">{t.dashboard.savedProposals}</h1>
      {!proposals?.length ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          <p>{t.dashboard.noSavedProposals}</p>
          <Link
            href="/dashboard"
            className="mt-4 inline-block text-brand-600 hover:text-brand-700 font-medium"
          >
            {t.dashboard.createFirstProposal}
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {proposals.map((p) => (
            <li key={p.id}>
              <Link
                href={`/dashboard/proposals/${p.id}`}
                className="block rounded-lg border border-slate-200 bg-white p-4 hover:bg-slate-50 transition"
              >
                <div className="flex justify-between items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-medium text-slate-900">{p.client_name}</p>
                    <p className="text-sm text-slate-500">
                      {p.project_type} · {p.budget_range}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {p.deal_outcome === "won" && (
                      <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
                        {t.dealOutcome.won}
                      </span>
                    )}
                    {p.deal_outcome === "lost" && (
                      <span className="rounded-md bg-red-100 px-2 py-0.5 text-xs font-medium text-red-800">
                        {t.dealOutcome.lost}
                      </span>
                    )}
                    <time className="text-sm text-slate-400">
                      {new Date(p.created_at).toLocaleDateString()}
                    </time>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
