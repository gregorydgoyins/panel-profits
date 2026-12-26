import { NextResponse } from "next/server";
import { getStripeClient } from "@/lib/stripe";
import { createAdminServerClient } from "@/lib/supabase/admin";
import { saveSubscriber } from "@/lib/leads/subscribers";
import { getSiteBaseUrl } from "@/lib/auth/origin";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as {
      orderType?: "BOOK" | "DONATION";
      bookId?: string;
      bookTitle?: string;
      price?: string | number;
      format?: string;
      email?: string;
      name?: string;
      phone?: string;
      organization?: string;
      message?: string;
    };

    const orderType = body.orderType === "DONATION" ? "DONATION" : "BOOK";
    const email = (body.email || "").trim().toLowerCase();
    if (orderType === "BOOK" && (!email || !email.includes("@"))) {
      return NextResponse.json(
        { ok: false, error: "Valid email address is required." },
        { status: 400 }
      );
    }

    const rawPrice =
      typeof body.price === "number"
        ? body.price
        : parseFloat(String(body.price || "9.99").replace(/[^0-9.]/g, ""));
    if (!Number.isFinite(rawPrice) || rawPrice < 1) {
      return NextResponse.json(
        { ok: false, error: "Valid USD amount ($1.00 minimum) is required." },
        { status: 400 }
      );
    }

    const unitAmount = Math.round(rawPrice * 100);
    const includedProTrialDays = orderType === "BOOK" && unitAmount >= 1999 ? 30 : 0;
    const trialPromoCode =
      includedProTrialDays > 0
        ? process.env.BOOK_TRIAL_PROMO_CODE || "PP-PRO-30DAY"
        : "";

    if (email && email.includes("@")) {
      saveSubscriber({
        email,
        name: body.name?.trim() || undefined,
        isComicBusiness: Boolean(body.organization?.trim()),
        interestTier: `$${rawPrice.toFixed(2)}`,
        source: orderType === "DONATION" ? "donation_checkout" : "book_checkout",
        section: orderType,
        notes: `${orderType}: ${body.format || ""} ($${rawPrice.toFixed(2)})`,
      });
    }

    const requestOrigin = req.headers.get("origin")?.trim();
    const origin = (
      (requestOrigin && !/onrender\.com/i.test(requestOrigin) ? requestOrigin : undefined) ||
      getSiteBaseUrl()
    ).replace(/\/$/, "");

    // Check optional preconfigured Stripe Price IDs for the 3 book tiers
    let configuredPriceId: string | undefined;
    if (orderType === "BOOK") {
      if (unitAmount === 999) configuredPriceId = process.env.STRIPE_BOOK_999_PRICE_ID;
      else if (unitAmount === 1999) configuredPriceId = process.env.STRIPE_BOOK_1999_PRICE_ID;
      else if (unitAmount === 4999) configuredPriceId = process.env.STRIPE_BOOK_4999_PRICE_ID;
    }

    const stripe = getStripeClient();
    const lineItem = configuredPriceId
      ? { price: configuredPriceId, quantity: 1 }
      : {
          price_data: {
            currency: "usd",
            product_data: {
              name:
                orderType === "DONATION"
                  ? "Panel Profits Scholarship & Creator Relief Pledge"
                  : body.format
                    ? `Panel Profits: ${body.format}`
                    : "Panel Profits Quantitative Edition",
              description:
                orderType === "DONATION"
                  ? "50% supports The Hero Initiative, Binc Foundation & CBLDF; 50% funds open quantitative research."
                  : includedProTrialDays > 0
                    ? `Includes 30-Day Panel Profits Pro Trial (${trialPromoCode})`
                    : "Digital Edition",
            },
            unit_amount: unitAmount,
          },
          quantity: 1,
        };

    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      ...(email && email.includes("@") ? { customer_email: email } : {}),
      line_items: [lineItem],
      success_url:
        orderType === "DONATION"
          ? `${origin}/donate?thankyou=true&session_id={CHECKOUT_SESSION_ID}`
          : `${origin}/book?checkout=success&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url:
        orderType === "DONATION"
          ? `${origin}/donate?cancelled=true`
          : `${origin}/book?checkout=cancelled`,
      metadata: {
        order_type: orderType,
        book_id: body.bookId || "",
        book_title: body.bookTitle || "",
        format: body.format || "",
        included_pro_trial_days: String(includedProTrialDays),
        trial_promo_code: trialPromoCode,
      },
    });

    const recordedOrderType =
      orderType === "DONATION"
        ? "DONATION"
        : body.bookId
          ? `${body.bookId}_${unitAmount}`
          : `BOOK_${unitAmount}`;

    const admin = createAdminServerClient();
    await admin.from("commerce_orders_donations").insert({
      stripe_session_id: session.id,
      customer_email: email || null,
      order_type: recordedOrderType,
      amount_usd: Number(rawPrice.toFixed(2)),
      included_pro_trial_days: includedProTrialDays,
      status: "PENDING",
    });

    return NextResponse.json({
      ok: true,
      url: session.url,
      sessionId: session.id,
      includedProTrialDays,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: err instanceof Error ? err.message : "Checkout failed" },
      { status: 500 }
    );
  }
}
