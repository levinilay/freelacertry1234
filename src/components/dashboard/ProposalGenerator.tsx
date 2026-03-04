"use client";

import { useState } from "react";
import { generateProposalAction } from "@/app/actions/proposal";
import type { ProposalFormData, ToneOption } from "@/lib/types";
import { ProposalPreview } from "./ProposalPreview";
import { useLocale } from "@/contexts/LocaleContext";

function getTones(t: ReturnType<typeof import("@/lib/i18n").getTranslations>): { value: ToneOption; label: string }[] {
  return [
    { value: "professional", label: t.proposalForm.professional },
    { value: "friendly", label: t.proposalForm.friendly },
    { value: "premium", label: t.proposalForm.premium },
    { value: "high-ticket-confident", label: t.proposalForm.highTicketConfident },
  ];
}

export function ProposalGenerator({
  allowed,
  used,
  limit,
  limitReached,
}: {
  allowed: boolean;
  used: number;
  limit: number;
  limitReached: boolean;
}) {
  const { t } = useLocale();
  const proposalForm = t.proposalForm as typeof t.proposalForm & {
    projectTypes?: readonly string[];
    budgetOptions?: readonly string[];
    projectDetailsPlaceholder?: string;
    timelinePlaceholder?: string;
    clientNamePlaceholder?: string;
    clientCompanyPlaceholder?: string;
  };
  const projectTypes = proposalForm.projectTypes ?? [
    "Website Design", "Landing Page", "Branding", "SEO", "Custom Project",
  ];
  const budgetOptions = proposalForm.budgetOptions ?? [
    "<$1,000", "$1,000–$5,000", "$5,000–$10,000", "$10,000+",
  ];
  const [form, setForm] = useState<ProposalFormData>(() => ({
    clientName: "",
    clientCompany: "",
    projectType: projectTypes[0] ?? "",
    budgetRange: budgetOptions[0] ?? "",
    timeline: "",
    projectDetails: "",
    tone: "professional",
  }));
  const [result, setResult] = useState<{ content: string; usage?: { prompt_tokens: number; completion_tokens: number } } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const limitReachedMessage = limitReached
    ? t.dashboard.limitReached.replace("{{used}}", String(used)).replace("{{limit}}", String(limit))
    : undefined;
  const tones = getTones(t);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!allowed) return;
    setError(null);
    setResult(null);
    setLoading(true);
    try {
      const res = await generateProposalAction(form);
      if (res.error) {
        setError(res.error);
        return;
      }
      if (res.content) {
        setResult({
          content: res.content,
          usage: res.usage,
        });
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      {!allowed && limitReachedMessage && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-800 text-sm">
          {limitReachedMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="clientName" className="block text-sm font-medium text-slate-700">
              {t.proposalForm.clientName}
            </label>
            <input
              id="clientName"
              type="text"
              value={form.clientName}
              onChange={(e) => setForm((f) => ({ ...f, clientName: e.target.value }))}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder={proposalForm.clientNamePlaceholder ?? "Jane Smith"}
            />
          </div>
          <div>
            <label htmlFor="clientCompany" className="block text-sm font-medium text-slate-700">
              {t.proposalForm.clientCompany}
            </label>
            <input
              id="clientCompany"
              type="text"
              value={form.clientCompany}
              onChange={(e) => setForm((f) => ({ ...f, clientCompany: e.target.value }))}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
              placeholder={proposalForm.clientCompanyPlaceholder ?? "Acme Inc."}
            />
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor="projectType" className="block text-sm font-medium text-slate-700">
              {t.proposalForm.projectType}
            </label>
            <select
              id="projectType"
              value={form.projectType}
              onChange={(e) => setForm((f) => ({ ...f, projectType: e.target.value }))}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              {projectTypes.map((pt) => (
                <option key={pt} value={pt}>{pt}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="budgetRange" className="block text-sm font-medium text-slate-700">
              {t.proposalForm.budgetRange}
            </label>
            <select
              id="budgetRange"
              value={form.budgetRange}
              onChange={(e) => setForm((f) => ({ ...f, budgetRange: e.target.value }))}
              className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            >
              {budgetOptions.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="timeline" className="block text-sm font-medium text-slate-700">
            {t.proposalForm.timeline}
          </label>
            <input
            id="timeline"
            type="text"
            value={form.timeline}
            onChange={(e) => setForm((f) => ({ ...f, timeline: e.target.value }))}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder={proposalForm.timelinePlaceholder ?? "e.g. 4–6 weeks"}
          />
        </div>

        <div>
          <label htmlFor="projectDetails" className="block text-sm font-medium text-slate-700">
            {t.proposalForm.projectDetails}
          </label>
          <textarea
            id="projectDetails"
            rows={4}
            value={form.projectDetails}
            onChange={(e) => setForm((f) => ({ ...f, projectDetails: e.target.value }))}
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
            placeholder={proposalForm.projectDetailsPlaceholder ?? "Describe the project scope, goals, and any specific requirements..."}
          />
        </div>

        <div>
          <span className="block text-sm font-medium text-slate-700 mb-2">{t.proposalForm.tone}</span>
          <div className="flex flex-wrap gap-3">
            {tones.map((opt) => (
              <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="tone"
                  value={opt.value}
                  checked={form.tone === opt.value}
                  onChange={() => setForm((f) => ({ ...f, tone: opt.value }))}
                  className="h-4 w-4 border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span className="text-sm text-slate-700">{opt.label}</span>
              </label>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-sm text-red-600">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading || !allowed}
          className="rounded-lg bg-brand-600 px-6 py-2.5 font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              {t.dashboard.generating}
            </span>
          ) : (
            t.dashboard.generateProposal
          )}
        </button>
      </form>

      {result && (
        <ProposalPreview
          content={result.content}
          usage={result.usage}
          formData={form}
          onRegenerate={() => setResult(null)}
        />
      )}
    </div>
  );
}
