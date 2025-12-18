// app/api/.../route.ts
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { isAuthorized } from "@/libs/isAuthorized";

function absoluteUrl(path: string) {
  return `${process.env.SITE_URL || "http://localhost:3000"}${
    path.startsWith("/") ? "" : "/"
  }${path}`;
}

export async function POST(request: Request) {
  try {
    const data = (await request.json()) as {
      priceId?: string;
      stripeCustomerId?: string;
    };

    const { priceId, stripeCustomerId } = data;

    const billingUrl = absoluteUrl("/user/billing");
    const successUrl = absoluteUrl("/thank-you?session_id={CHECKOUT_SESSION_ID}");

    // Returning customer -> portal
    if (stripeCustomerId) {
      const portal = await stripe.billingPortal.sessions.create({
        customer: stripeCustomerId,
        return_url: billingUrl,
      });

      return NextResponse.json({ url: portal.url }, { status: 200 });
    }

    // ✅ Must be logged-in to tie payment to app userId
    const user = await isAuthorized();
    if (!user?.id || !user?.email) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in first." },
        { status: 401 }
      );
    }

    if (!priceId) {
      return NextResponse.json({ error: "Missing priceId" }, { status: 400 });
    }

    const userId = String(user.id);

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      payment_method_types: ["card", "amazon_pay"],
      success_url: successUrl,
      cancel_url: billingUrl,

      // ✅ identity for thank-you login + checkout.session.completed
      client_reference_id: userId,
      metadata: {
        userId,
        accountEmail: String(user.email).toLowerCase(),
      },

      // ✅ identity for subscription/invoice webhooks later (no client_reference_id there)
      subscription_data: {
        metadata: {
          userId,
          accountEmail: String(user.email).toLowerCase(),
        },
      },
    });

    return NextResponse.json({ url: session.url }, { status: 200 });
  } catch (error) {
    console.error("Stripe Checkout create error:", error);
    return NextResponse.json(
      {
        error: "Failed to create checkout session",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
