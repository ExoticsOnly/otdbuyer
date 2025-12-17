import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import type Stripe from "stripe";
import { isAuthorized } from "@/libs/isAuthorized";

// Add your absoluteUrl helper function
function absoluteUrl(path: string) {
  return `${process.env.SITE_URL || "http://localhost:3000"}${path.startsWith("/") ? "" : "/"}${path}`;
}

export async function POST(request: Request) {
  const data = await request.json();
  const { priceId, stripeCustomerId, email } = data;

  // let billingUrl: string;
  // let successUrl: string;

  const user = await isAuthorized();

  // if (user) {
  //   successUrl = absoluteUrl("/user/billing");
  //   billingUrl = absoluteUrl("/user/billing");
  // } else {
  // after successful payment, go through thank-you page
  // and let that page auto-login + redirect to /dashboard/listings
  const successUrl = absoluteUrl("/thank-you?session_id={CHECKOUT_SESSION_ID}");

  const cancelUrl = absoluteUrl("/");
  const billingUrl = absoluteUrl("/user/billing");
  // }

  if (stripeCustomerId) {
    const stripeSession = await stripe.billingPortal.sessions.create({
      customer: stripeCustomerId,
      return_url: billingUrl,
    });

    return NextResponse.json({ url: stripeSession.url }, { status: 200 });
  }

  const session = await stripe.checkout.sessions.create({
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    payment_method_types: ["card", "amazon_pay"],
    mode: "subscription",
    success_url: successUrl,
    cancel_url: billingUrl,
    metadata: {
      email,
    },
  });

  return NextResponse.json({ url: session.url });
}
