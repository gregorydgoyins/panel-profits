import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripeClient } from "@/lib/stripe";
import { createAdminServerClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const rawBody = await req.text();
  const sig = req.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  let event: Stripe.Event;
  try {
    const stripe = getStripeClient();
    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(rawBody, sig, webhookSecret);
    } else {
      event = JSON.parse(rawBody) as Stripe.Event;
    }
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Invalid webhook signature" },
      { status: 400 }
    );
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const admin = createAdminServerClient();
    const orderType = (session.metadata?.order_type || "BOOK").toUpperCase();
    const amountUsd =
      typeof session.amount_total === "number" ? session.amount_total / 100 : 0;
    const trialDays = Number(session.metadata?.included_pro_trial_days || 0);
    const email =
      session.customer_details?.email || session.customer_email || null;

    await admin.from("commerce_orders_donations").upsert(
      {
        stripe_session_id: session.id,
        customer_email: email,
        order_type: orderType,
        amount_usd: amountUsd,
        included_pro_trial_days: trialDays,
        status: "COMPLETED",
      },
      { onConflict: "stripe_session_id" }
    );
  }

  return NextResponse.json({ received: true });
}
