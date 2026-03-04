import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import Stripe from "stripe";

const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY)
  : null;

const PRICE_IDS: Record<string, string | undefined> = {
  pro: process.env.STRIPE_PRICE_PRO,
  premium: process.env.STRIPE_PRICE_PREMIUM,
};

export async function POST(req: Request) {
  if (!stripe) {
    return NextResponse.json(
      { error: "Stripe not configured. Add STRIPE_SECRET_KEY and create products." },
      { status: 503 }
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const planId = body.priceId as string; // "pro" | "premium"
  const priceId = PRICE_IDS[planId];
  if (!priceId) {
    return NextResponse.json(
      { error: `Price not configured for plan: ${planId}. Set STRIPE_PRICE_PRO / STRIPE_PRICE_PREMIUM.` },
      { status: 400 }
    );
  }

  const origin = req.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${origin}/dashboard/settings?success=1`,
    cancel_url: `${origin}/dashboard/settings?canceled=1`,
    client_reference_id: user.id,
    metadata: { user_id: user.id, tier: planId },
    subscription_data: { metadata: { user_id: user.id, tier: planId } },
  });

  return NextResponse.json({ url: session.url });
}
