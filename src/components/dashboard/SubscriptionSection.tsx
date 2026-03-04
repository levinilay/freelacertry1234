"use client";

import { useState } from "react";
import type { SubscriptionTier } from "@/lib/types";

const PLANS = [
  { id: "free" as const, name: "Free", price: 0, proposals: "5/month", cta: "Current" },
  { id: "pro" as const, name: "Pro", price: 19, proposals: "100/month", cta: "Upgrade" },
  { id: "premium" as const, name: "Premium", price: 39, proposals: "Unlimited", cta: "Upgrade" },
];

export function SubscriptionSection({ currentTier }: { currentTier: SubscriptionTier }) {
  const [loading, setLoading] = useState<string | null>(null);

  async function handleCheckout(priceId: string) {
    setLoading(priceId);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ priceId }),
      });
      const data = await res.json();
      if (data.url) window.location.href = data.url;
      else alert(data.error || "Checkout failed");
    } finally {
      setLoading(null);
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold text-slate-900 mb-4">Subscription</h2>
      <div className="grid gap-4 sm:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = plan.id === currentTier;
          return (
            <div
              key={plan.id}
              className={`rounded-lg border p-4 ${
                isCurrent ? "border-brand-500 bg-brand-50" : "border-slate-200"
              }`}
            >
              <p className="font-semibold text-slate-900">{plan.name}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">
                {plan.price === 0 ? "Free" : `$${plan.price}`}
                {plan.price > 0 && <span className="text-sm font-normal text-slate-500">/mo</span>}
              </p>
              <p className="text-sm text-slate-500 mt-1">{plan.proposals}</p>
              {isCurrent ? (
                <p className="mt-3 text-sm font-medium text-brand-700">{plan.cta}</p>
              ) : plan.price > 0 ? (
                <button
                  onClick={() => handleCheckout(plan.id)}
                  disabled={!!loading}
                  className="mt-3 w-full rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700 disabled:opacity-50"
                >
                  {loading === plan.id ? "..." : plan.cta}
                </button>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-xs text-slate-500">
        Stripe checkout is optional. Add STRIPE_SECRET_KEY and create products in Stripe to enable upgrades.
      </p>
    </section>
  );
}
