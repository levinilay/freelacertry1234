import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { getProfileTier } from "@/lib/usage";
import { getTranslations } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

export default async function ClientProfilesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const tier = await getProfileTier(user.id);
  const isPro = tier === "pro" || tier === "premium";

  const { data: profile } = await supabase
    .from("profiles")
    .select("locale")
    .eq("id", user.id)
    .single();
  const locale: Locale = profile?.locale === "he" ? "he" : "en";
  const t = getTranslations(locale);

  if (!isPro) {
    return (
      <div className="p-8 max-w-4xl mx-auto">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">{t.clients.title}</h1>
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-8 text-center">
          <p className="text-amber-800 font-medium">{t.clients.proFeature}</p>
          <p className="text-amber-700 text-sm mt-2">
            {t.clients.upgradeMessage}
          </p>
          <Link
            href="/dashboard/settings"
            className="mt-4 inline-block rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
          >
            {t.clients.upgradeInSettings}
          </Link>
        </div>
      </div>
    );
  }

  const { data: profiles } = await supabase
    .from("client_profiles")
    .select("id, client_name, industry, avg_budget, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">{t.clients.title}</h1>
      {!profiles?.length ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-slate-500">
          <p>{t.clients.noProfiles}</p>
          <p className="text-sm mt-2">{t.clients.noProfilesHint}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {profiles.map((p) => (
            <li key={p.id}>
              <Link
                href={`/dashboard/clients/${p.id}`}
                className="block rounded-lg border border-slate-200 bg-white p-4 hover:bg-slate-50 transition"
              >
                <p className="font-medium text-slate-900">{p.client_name}</p>
                <p className="text-sm text-slate-500">
                  {p.industry || "—"} {p.avg_budget ? `· ${p.avg_budget}` : ""}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
