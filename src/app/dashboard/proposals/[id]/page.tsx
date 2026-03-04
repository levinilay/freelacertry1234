import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import Link from "next/link";
import { SavedProposalView } from "@/components/dashboard/SavedProposalView";
import { getTranslations } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

export default async function ProposalDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: proposal } = await supabase
    .from("proposals")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!proposal) notFound();

  const { data: profile } = await supabase
    .from("profiles")
    .select("locale")
    .eq("id", user.id)
    .single();
  const locale: Locale = profile?.locale === "he" ? "he" : "en";
  const t = getTranslations(locale);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <Link
        href="/dashboard/proposals"
        className="text-sm text-brand-600 hover:text-brand-700 mb-4 inline-block"
      >
        ← {t.dashboard.backToProposals}
      </Link>
      <div className="mb-4">
        <h1 className="text-2xl font-bold text-slate-900">{proposal.client_name}</h1>
        <p className="text-slate-500">
          {proposal.project_type} · {proposal.budget_range} ·{" "}
          {new Date(proposal.created_at).toLocaleDateString()}
        </p>
      </div>
      <SavedProposalView
        proposalId={proposal.id}
        initialContent={proposal.content}
        clientName={proposal.client_name}
        initialDealOutcome={proposal.deal_outcome ?? undefined}
      />
    </div>
  );
}
