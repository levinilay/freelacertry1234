import { createClient } from "@/lib/supabase/server";
import { getProfileTier } from "@/lib/usage";
import { TIER_LIMITS } from "@/lib/types";
import { getTranslations } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";
import { SubscriptionSection } from "@/components/dashboard/SubscriptionSection";
import { YourDetailsSection } from "@/components/dashboard/YourDetailsSection";
import { LanguageSection } from "@/components/dashboard/LanguageSection";
import { SettingsToast } from "@/components/dashboard/SettingsToast";
import { Suspense } from "react";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const tier = await getProfileTier(user.id);
  const limit = TIER_LIMITS[tier];
  const limitLabel = limit === -1 ? "Unlimited" : `${limit}/month`;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, proposal_email, locale")
    .eq("id", user.id)
    .single();

  const locale: Locale = profile?.locale === "he" ? "he" : "en";
  const t = getTranslations(locale);

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">{t.settings.title}</h1>

      <Suspense fallback={null}>
        <SettingsToast />
      </Suspense>

      <LanguageSection initialLocale={locale} />

      <YourDetailsSection
        initialFullName={profile?.full_name ?? null}
        initialProposalEmail={profile?.proposal_email ?? null}
        authEmail={user.email ?? ""}
      />

      <section className="rounded-xl border border-slate-200 bg-white p-6 mb-6">
        <h2 className="text-lg font-semibold text-slate-900 mb-2">{t.settings.account}</h2>
        <p className="text-sm text-slate-500">{user.email}</p>
        <p className="text-sm text-slate-600 mt-2">
          {t.settings.plan}: <span className="font-medium capitalize">{tier}</span> · {limitLabel} {t.settings.proposals}
        </p>
      </section>

      <SubscriptionSection currentTier={tier} />
    </div>
  );
}
