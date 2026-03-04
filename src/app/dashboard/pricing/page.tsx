import { createClient } from "@/lib/supabase/server";
import { getTranslations } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

export default async function PricingOptimizerPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("locale")
    .eq("id", user.id)
    .single();
  const locale: Locale = profile?.locale === "he" ? "he" : "en";
  const t = getTranslations(locale);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900">{t.pricingOptimizer.title}</h1>
      <p className="mt-1 text-slate-500">{t.pricingOptimizer.subtitle}</p>
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500">
        <p className="font-medium text-slate-600">{t.pricingOptimizer.comingSoon}</p>
        <p className="mt-2 text-sm">
          Enter client budget, industry, and scope → get recommended pricing structure, payment milestones, and upsell opportunities.
        </p>
      </div>
    </div>
  );
}
