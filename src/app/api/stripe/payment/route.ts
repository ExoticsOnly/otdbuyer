import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { absoluteUrl } from "@/libs/utils";
import { prisma } from "@/libs/prismaDb";
import type Stripe from "stripe";

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const {
      priceId,
      email,
      successUrl = `/thank-you?session_id={CHECKOUT_SESSION_ID}`,
    } = data;

    // Validate required fields
    if (!priceId) {
      return NextResponse.json(
        { error: "Price ID is required" },
        { status: 400 }
      );
    }

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

     const absoluteSuccessUrl = absoluteUrl(successUrl);
    const cancelUrl = absoluteUrl("/signup");

    // Check if user exists in database
    let user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    let stripeCustomerId: string;

    if (user?.customerId) {
      // User exists and has a Stripe customer ID
      stripeCustomerId = user.customerId;

      // Check if they already have an active subscription
      if (user.subscriptionId) {
        try {
          const existingSubscription = await stripe.subscriptions.retrieve(
            user.subscriptionId
          );

          if (
            existingSubscription.status === "active" ||
            existingSubscription.status === "trialing"
          ) {
            // Redirect to billing portal instead
            const billingSession = await stripe.billingPortal.sessions.create({
              customer: stripeCustomerId,
              return_url: absoluteUrl("/user/billing"),
            });

            return NextResponse.json(
              {
                url: billingSession.url,
                message: "You already have an active subscription",
              },
              { status: 200 }
            );
          }
        } catch (error) {
          console.log(
            "Subscription no longer exists, continuing with checkout"
          );
        }
      }
    } else {
      // Check if customer exists in Stripe by email
      const existingCustomers = await stripe.customers.list({
        email: email.toLowerCase(),
        limit: 1,
      });

      if (existingCustomers.data.length > 0) {
        // Customer exists in Stripe
        stripeCustomerId = existingCustomers.data[0].id;

        // Update user record with Stripe customer ID if user exists
        if (user) {
          await prisma.user.update({
            where: { email: email.toLowerCase() },
            data: { customerId: stripeCustomerId },
          });
        }
      } else {
        // Create new Stripe customer
        const customer = await stripe.customers.create({
          email: email.toLowerCase(),
          metadata: {
            email: email.toLowerCase(),
          },
        });
        stripeCustomerId = customer.id;

        // Update user record if exists
        if (user) {
          await prisma.user.update({
            where: { email: email.toLowerCase() },
            data: { customerId: stripeCustomerId },
          });
        }
      }
    }

    // Create checkout session with the customer ID
    const sessionConfig: Stripe.Checkout.SessionCreateParams = {
      customer: stripeCustomerId, // Use customer ID to prevent email changes
      payment_method_types: ["card", "amazon_pay"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: absoluteSuccessUrl,
      cancel_url: cancelUrl,
      allow_promotion_codes: true,
      billing_address_collection: "required",
      metadata: {
        email: email.toLowerCase(),
        priceId: priceId,
      },
      subscription_data: {
        metadata: {
          email: email.toLowerCase(),
        },
      },
    };

    const session = await stripe.checkout.sessions.create(sessionConfig);

    return NextResponse.json(
      {
        url: session.url,
        sessionId: session.id,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Payment API Error:", error);
    return NextResponse.json(
      {
        error: "Failed to create checkout session",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
