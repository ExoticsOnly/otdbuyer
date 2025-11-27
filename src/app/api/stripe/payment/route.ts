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
      successUrl = `/sell-your-car?step=13&session_id={CHECKOUT_SESSION_ID}`,
      listingData, // Important: pass listing metadata to track which listing this subscription is for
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
    const cancelUrl = absoluteUrl("/sell-your-car?step=11");

    // Check if user exists in database
    let user = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    let stripeCustomerId: string;

    if (user?.customerId) {
      // User exists and has a Stripe customer ID
      stripeCustomerId = user.customerId;

      // ✅ REMOVED: Don't check for existing subscriptions
      // Allow multiple subscriptions to the same product (one per listing)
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

    // ✅ Create checkout session for RECURRING SUBSCRIPTION
    // Each listing will have its own separate subscription
    const sessionConfig: Stripe.Checkout.SessionCreateParams = {
      customer: stripeCustomerId,
      payment_method_types: ["card", "amazon_pay"],
      line_items: [
        {
          price: priceId, // Your monthly recurring price ID
          quantity: 1,
        },
      ],
      mode: "subscription", // ✅ Keep as "subscription" for monthly recurring
      success_url: absoluteSuccessUrl,
      cancel_url: cancelUrl,
      allow_promotion_codes: true,
      billing_address_collection: "required",
      metadata: {
        email: email.toLowerCase(),
        priceId: priceId,
        // ✅ IMPORTANT: Add listing metadata to track which listing this subscription is for
        ...(listingData && {
          listingVin: listingData.vin,
          vehicleYear: listingData.year,
          vehicleMake: listingData.make,
          vehicleModel: listingData.model,
        }),
      },
      subscription_data: {
        metadata: {
          email: email.toLowerCase(),
          // ✅ Add listing identifiers to subscription metadata
          ...(listingData && {
            listingVin: listingData.vin,
            vehicleYear: listingData.year,
            vehicleMake: listingData.make,
            vehicleModel: listingData.model,
          }),
        },
        // ✅ Optional: Add trial period
        // trial_period_days: 7, // 7-day free trial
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
