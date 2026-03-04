"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfileDetailsAction } from "@/app/actions/settings";
import { useLocale } from "@/contexts/LocaleContext";

export function YourDetailsSection({
  initialFullName,
  initialProposalEmail,
  authEmail,
}: {
  initialFullName: string | null;
  initialProposalEmail: string | null;
  authEmail: string;
}) {
  const { t } = useLocale();
  const [fullName, setFullName] = useState(initialFullName ?? "");
  const [proposalEmail, setProposalEmail] = useState(
    initialProposalEmail ?? authEmail ?? ""
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const res = await updateProfileDetailsAction({
      fullName,
      proposalEmail,
    });
    setSaving(false);
    if (res.error) setError(res.error);
    else {
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
      router.refresh();
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 mb-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-2">{t.settings.yourDetails}</h2>
      <p className="text-sm text-slate-500 mb-4">
        {t.settings.yourDetailsHint}
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="fullName" className="block text-sm font-medium text-slate-700">
            {t.settings.yourName}
          </label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={t.settings.yourNamePlaceholder}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </div>
        <div>
          <label htmlFor="proposalEmail" className="block text-sm font-medium text-slate-700">
            {t.settings.emailForProposals}
          </label>
          <input
            id="proposalEmail"
            type="email"
            value={proposalEmail}
            onChange={(e) => setProposalEmail(e.target.value)}
            placeholder={authEmail || "you@example.com"}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
          <p className="mt-1 text-xs text-slate-500">
            {t.settings.emailHint}
          </p>
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-50"
        >
          {saving ? t.settings.saving : saved ? t.settings.saved : t.settings.saveDetails}
        </button>
      </form>
    </section>
  );
}
