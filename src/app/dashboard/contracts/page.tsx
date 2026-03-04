import { createClient } from "@/lib/supabase/server";
import { getTranslations } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

export default async function ContractBuilderPage() {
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
      <h1 className="text-2xl font-bold text-slate-900">{t.contractBuilder.title}</h1>
      <p className="mt-1 text-slate-500">{t.contractBuilder.subtitle}</p>
      <div className="mt-8 rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500">
        <p className="font-medium text-slate-600">{t.contractBuilder.comingSoon}</p>
        <p className="mt-2 text-sm">
          Scope of work auto-generated, payment terms, IP clauses, revision policy — full freelancer operating system.
        </p>
      </div>
    </div>
  );
}
