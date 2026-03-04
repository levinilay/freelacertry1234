"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { updateProfileLocaleAction } from "@/app/actions/settings";
import { LOCALES, type Locale } from "@/lib/i18n";
import { useLocale } from "@/contexts/LocaleContext";

export function LanguageSection({ initialLocale }: { initialLocale: Locale }) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { t } = useLocale();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const res = await updateProfileLocaleAction(locale);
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
      <h2 className="text-lg font-semibold text-slate-900 mb-2">{t.settings.language}</h2>
      <p className="text-sm text-slate-500 mb-4">{t.settings.languageHint}</p>
      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-3">
        <select
          value={locale}
          onChange={(e) => setLocale(e.target.value as Locale)}
          className="rounded-lg border border-slate-300 px-3 py-2 text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
        >
          {LOCALES.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
        >
          {saving ? t.settings.saving : saved ? t.settings.saved : t.settings.saveLanguage}
        </button>
      </form>
    </section>
  );
}
