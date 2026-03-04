import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { LocaleProvider } from "@/contexts/LocaleContext";
import type { Locale } from "@/lib/i18n";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("locale")
    .eq("id", user.id)
    .single();

  const locale: Locale = profile?.locale === "he" ? "he" : "en";
  const dir = locale === "he" ? "rtl" : "ltr";

  return (
    <LocaleProvider locale={locale}>
      <div className="min-h-screen flex bg-slate-50" dir={dir}>
        <DashboardSidebar userEmail={user.email ?? ""} locale={locale} />
        <main className="flex-1 overflow-auto">{children}</main>
      </div>
    </LocaleProvider>
  );
}
