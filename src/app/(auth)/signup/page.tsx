"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { updateProfileLocaleAction } from "@/app/actions/settings";
import { useLocaleCookie, setLocaleCookie } from "@/hooks/useLocaleCookie";
import { getTranslations } from "@/lib/i18n";
import { LOCALES, type Locale } from "@/lib/i18n";

const benefits = [
  "benefit1",
  "benefit2",
  "benefit3",
  "benefit4",
  "benefit5",
] as const;

export default function SignupPage() {
  const [locale, setLocaleAndCookie] = useLocaleCookie();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();
  const t = getTranslations(locale);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { data, error: signUpError } = await supabase.auth.signUp({ email, password });
    setLoading(false);
    if (signUpError) {
      setError(signUpError.message);
      return;
    }
    if (data.user) {
      await updateProfileLocaleAction(locale);
      setLocaleCookie(locale);
    }
    router.push("/dashboard");
    router.refresh();
  }

  const isRtl = locale === "he";

  return (
    <main
      className="min-h-screen flex flex-col bg-slate-50"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <header className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white/80 backdrop-blur-sm">
        <Link href="/" className="text-xl font-bold text-slate-900">
          {t.appName}
        </Link>
        <div className="flex items-center gap-2">
          <span className="text-sm text-slate-600">{t.auth.language}</span>
          <select
            value={locale}
            onChange={(e) => setLocaleAndCookie(e.target.value as Locale)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white"
          >
            {LOCALES.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </header>

      <div className="flex-1 flex flex-col lg:flex-row">
        <div className="lg:w-1/2 flex flex-col justify-center px-6 py-12 lg:py-16 lg:px-16">
          <div className="max-w-md mx-auto lg:mx-0 w-full">
            <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
              {t.auth.createAccount}
            </h1>
            <p className="mt-3 text-lg text-slate-600">
              {t.auth.signupTagline}
            </p>

            <div className="mt-10">
              <h2 className="text-sm font-semibold text-slate-900 uppercase tracking-wide">
                {t.auth.whySignIn}
              </h2>
              <ul className="mt-4 space-y-3">
                {benefits.map((key) => (
                  <li key={key} className="flex items-start gap-3">
                    <span className="mt-0.5 shrink-0 w-5 h-5 rounded-full bg-brand-100 flex items-center justify-center">
                      <svg className="w-3 h-3 text-brand-600" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </span>
                    <span className="text-slate-700">{t.auth[key]}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="mt-8 text-sm text-slate-500">
              {t.auth.secureNote}
            </p>
          </div>
        </div>

        <div className="lg:w-1/2 flex items-center justify-center px-6 py-12 lg:py-16 bg-white lg:border-s border-slate-200">
          <div className="w-full max-w-sm">
            <h2 className="text-2xl font-bold text-slate-900 lg:hidden mb-2">
              {t.auth.signUp}
            </h2>
            <p className="text-slate-600 lg:hidden mb-6">
              {t.auth.signupTagline}
            </p>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-slate-700">
                  {t.auth.email}
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
              </div>
              <div>
                <label htmlFor="password" className="block text-sm font-medium text-slate-700">
                  {t.auth.password}
                </label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="mt-1.5 block w-full rounded-lg border border-slate-300 px-4 py-2.5 text-slate-900 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
                />
                <p className="mt-1 text-xs text-slate-500">{t.auth.passwordHint}</p>
              </div>
              {error && (
                <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                  {error}
                </div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-lg bg-brand-600 px-4 py-3 font-medium text-white hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 disabled:opacity-50 transition"
              >
                {loading ? t.auth.creatingAccount : t.auth.signUp}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600">
              {t.auth.haveAccount}{" "}
              <Link href="/login" className="font-medium text-brand-600 hover:text-brand-700">
                {t.auth.logIn}
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
