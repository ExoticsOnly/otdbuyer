import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import type Stripe from "stripe";
import { isAuthorized } from "@/libs/isAuthorized";

// Add your absoluteUrl helper function
function absoluteUrl(path: string) {
    return `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/${path}`;
}

export async function POST(request: Request) {
    const data = await request.json();
    const {  priceId, stripeCustomerId, email } = data;

    let billingUrl;
    let successUrl;

    const user = await isAuthorized();
    if (user) {
        successUrl = absoluteUrl("user/billing");
        billingUrl = absoluteUrl("user/billing");
    } else {
        successUrl = absoluteUrl("/thank-you");
        billingUrl = absoluteUrl("/");
    }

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
