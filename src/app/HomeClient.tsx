"use client";

import Link from "next/link";
import { useLocaleCookie } from "@/hooks/useLocaleCookie";
import { getTranslations } from "@/lib/i18n";
import { LOCALES, type Locale } from "@/lib/i18n";

export function HomeClient() {
  const [locale, setLocaleAndCookie] = useLocaleCookie();
  const t = getTranslations(locale);
  const isRtl = locale === "he";

  return (
    <main
      className="min-h-screen flex flex-col items-center justify-center p-8 bg-gradient-to-br from-slate-50 via-white to-brand-50"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <div className="absolute top-6 right-6 flex items-center gap-2">
        <span className="text-sm text-slate-600">{t.auth.language}</span>
        <select
          value={locale}
          onChange={(e) => setLocaleAndCookie(e.target.value as Locale)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-900"
        >
          {LOCALES.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      <div className="max-w-2xl text-center space-y-8">
        <h1 className="text-4xl font-bold tracking-tight text-slate-900">
          {t.home.title}
        </h1>
        <p className="text-lg text-slate-600">{t.home.subtitle}</p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/login"
            className="px-6 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 transition"
          >
            {t.home.logIn}
          </Link>
          <Link
            href="/signup"
            className="px-6 py-3 rounded-lg bg-brand-600 text-white hover:bg-brand-700 transition"
          >
            {t.home.getStarted}
          </Link>
        </div>
      </div>
    </main>
  );
}
