import { type SubscriptionTier } from "@/lib/types";
import { getTranslations } from "@/lib/i18n";
import type { Locale } from "@/lib/i18n";

export function UsageBadge({
  used,
  limit,
  tier,
  locale = "en",
}: {
  used: number;
  limit: number;
  tier: SubscriptionTier;
  locale?: Locale;
}) {
  const t = getTranslations(locale);
  const isUnlimited = limit === Infinity;
  const label = isUnlimited ? t.usage.unlimited : `${used} / ${limit}`;
  const tierLabel =
    tier === "free" ? t.usage.free : tier === "pro" ? t.usage.pro : t.usage.premium;

  return (
    <div className="flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-sm text-slate-600">
      <span className="font-medium">{label}</span>
      <span className="text-slate-400">·</span>
      <span>{tierLabel}</span>
    </div>
  );
}
