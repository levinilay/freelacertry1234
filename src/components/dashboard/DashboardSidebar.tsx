"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { getTranslations } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

function getNav(locale: Locale) {
  const t = getTranslations(locale);
  return [
    { href: "/dashboard", label: t.nav.newProposal },
    { href: "/dashboard/proposals", label: t.nav.savedProposals },
    { href: "/dashboard/analytics", label: t.nav.proposalAnalytics },
    { href: "/dashboard/pricing", label: t.nav.pricingOptimizer },
    { href: "/dashboard/templates", label: t.nav.proposalTemplates },
    { href: "/dashboard/follow-up", label: t.nav.followUpMessages },
    { href: "/dashboard/contracts", label: t.nav.contractBuilder },
    { href: "/dashboard/positioning", label: t.nav.positioningCoach },
    { href: "/dashboard/clients", label: t.nav.clientProfiles, pro: true },
    { href: "/dashboard/settings", label: t.nav.yourDetailsAndSettings },
  ];
}

function NavLink({
  href,
  label,
  pro,
}: {
  href: string;
  label: string;
  pro?: boolean;
}) {
  const pathname = usePathname();
  const isActive = href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);
  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
        isActive
          ? "bg-brand-50 text-brand-700"
          : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
      }`}
    >
      {label}
      {pro && (
        <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800">
          Pro
        </span>
      )}
    </Link>
  );
}

export function DashboardSidebar({ userEmail, locale }: { userEmail: string; locale: Locale }) {
  const router = useRouter();
  const nav = getNav(locale);
  const t = getTranslations(locale);

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="w-64 shrink-0 border-r border-slate-200 bg-white p-4 flex flex-col">
      <Link href="/dashboard" className="mb-6 px-2 text-lg font-bold text-slate-900">
        {t.appName}
      </Link>
      <nav className="space-y-1 flex-1">
        {nav.map((item) => (
          <NavLink key={item.href} href={item.href} label={item.label} pro={item.pro} />
        ))}
      </nav>
      <div className="border-t border-slate-200 pt-4">
        <p className="px-3 text-xs text-slate-500 truncate" title={userEmail}>
          {userEmail}
        </p>
        <button
          onClick={handleSignOut}
          className="mt-2 w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-100"
        >
          {t.nav.signOut}
        </button>
      </div>
    </aside>
  );
}
