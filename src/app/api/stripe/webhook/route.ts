// app/api/stripe/webhook/route.ts
import { prisma } from "@/libs/prismaDb";
import { stripe } from "@/lib/stripe";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import type Stripe from "stripe";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = headers().get("Stripe-Signature") ?? "";

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ""
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return new Response(
      `Webhook Error: ${err instanceof Error ? err.message : "Unknown Error"}`,
      { status: 400 }
    );
  }

  try {
    console.log("STRIPE WEBHOOK EVENT:", event.type);

    switch (event.type) {
      case "checkout.session.completed":
        await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case "invoice.payment_succeeded":
        await handleInvoicePaymentSucceeded(event.data.object as Stripe.Invoice);
        break;

      case "customer.subscription.updated":
        await handleSubscriptionUpdated(event.data.object as Stripe.Subscription);
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object as Stripe.Subscription);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    revalidatePath("/user/billing");
    return new Response(JSON.stringify({ received: true }), { status: 200 });
  } catch (error) {
    console.error("Webhook handler error:", error);
    return new Response(
      `Webhook handler failed: ${error instanceof Error ? error.message : "Unknown error"}`,
      { status: 500 }
    );
  }
}

function buildUserWhereById(userIdRaw: unknown) {
  const idStr = String(userIdRaw);
  // Works whether your Prisma id is Int or String by using `as any`.
  return (/^\d+$/.test(idStr) ? { id: Number(idStr) } : { id: idStr }) as any;
}

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  if (!session.subscription || !session.customer) {
    console.log("No subscription or customer in checkout session");
    return;
  }

  const subscription = (await stripe.subscriptions.retrieve(
    session.subscription as string
  )) as Stripe.Subscription;

  const subscriptionItem = subscription.items.data[0];
  const customerId =
    typeof session.customer === "string" ? session.customer : session.customer.id;

  // ✅ Listing subscription branch (unchanged)
  const listingVin = session.metadata?.listingVin;
  if (listingVin) {
    await handleListingSubscription(
      listingVin,
      subscription.id,
      subscription.status,
      subscriptionItem.current_period_end
    );
    console.log(`Car listing subscription activated for VIN: ${listingVin}`);
    return;
  }

  // ✅ Dealer subscription: resolve user by userId from Checkout Session
  const userIdRaw = session.client_reference_id || session.metadata?.userId;
  if (!userIdRaw) {
    console.error("No userId found on checkout session (client_reference_id/metadata.userId).");
    return;
  }

  const where = buildUserWhereById(userIdRaw);

  const user = await prisma.user.findUnique({ where });
  if (!user) {
    console.error("No user found for userId:", userIdRaw);
    return;
  }

  await prisma.user.update({
    where,
    data: {
      subscriptionId: subscription.id,
      customerId,
      priceId: subscriptionItem.price.id,
      currentPeriodEnd: new Date(subscriptionItem.current_period_end * 1000),
      status: subscription.status,
      role: "DEALER",
    },
  });

  console.log(`Dealer subscription linked to userId: ${String(userIdRaw)}`);
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  const inv = invoice as any;

  if (!inv.subscription || !inv.customer) {
    console.log("No subscription or customer in invoice");
    return;
  }

  const subscriptionId =
    typeof inv.subscription === "string" ? inv.subscription : inv.subscription.id;

  const customerId =
    typeof inv.customer === "string" ? inv.customer : inv.customer.id;

  const subscription = (await stripe.subscriptions.retrieve(
    subscriptionId
  )) as Stripe.Subscription;

  const subscriptionItem = subscription.items.data[0];

  // ✅ Listing subscription branch (unchanged)
  const listingVin = subscription.metadata?.listingVin;
  if (listingVin) {
    await handleListingSubscription(
      listingVin,
      subscription.id,
      subscription.status,
      subscriptionItem.current_period_end
    );
    console.log(`Payment succeeded for car listing VIN: ${listingVin}`);
    return;
  }

  // ✅ Dealer: prefer subscription.metadata.userId, fallback to customerId
  const userIdRaw = subscription.metadata?.userId;
  if (userIdRaw) {
    const where = buildUserWhereById(userIdRaw);

    const user = await prisma.user.findUnique({ where });
    if (!user) {
      console.error("No user found for subscription.metadata.userId:", userIdRaw);
      return;
    }

    await prisma.user.update({
      where,
      data: {
        customerId,
        priceId: subscriptionItem.price.id,
        currentPeriodEnd: new Date(subscriptionItem.current_period_end * 1000),
        status: subscription.status,
      },
    });

    return;
  }

  // Fallback (works if you already saved customerId on checkout.session.completed)
  const userByCustomer = await prisma.user.findUnique({ where: { customerId } });
  if (!userByCustomer) {
    console.error(`No user found with customer ID: ${customerId}`);
    return;
  }

  await prisma.user.update({
    where: { customerId },
    data: {
      priceId: subscriptionItem.price.id,
      currentPeriodEnd: new Date(subscriptionItem.current_period_end * 1000),
      status: subscription.status,
    },
  });
}

async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  const subscriptionItem = subscription.items.data[0];
  const customerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer.id;

  // ✅ Listing subscription branch (unchanged)
  const listingVin = subscription.metadata?.listingVin;
  if (listingVin) {
    await handleListingSubscription(
      listingVin,
      subscription.id,
      subscription.status,
      subscriptionItem.current_period_end
    );
    console.log(`Subscription updated for car listing VIN: ${listingVin}`);
    return;
  }

  // ✅ Dealer: prefer subscription.metadata.userId, fallback to customerId
  const userIdRaw = subscription.metadata?.userId;
  if (userIdRaw) {
    const where = buildUserWhereById(userIdRaw);

    const user = await prisma.user.findUnique({ where });
    if (!user) {
      console.error("No user found for subscription.metadata.userId:", userIdRaw);
      return;
    }

    await prisma.user.update({
      where,
      data: {
        priceId: subscriptionItem.price.id,
        currentPeriodEnd: new Date(subscriptionItem.current_period_end * 1000),
        status: subscription.status,
      },
    });

    return;
  }

  await prisma.user.update({
    where: { customerId },
    data: {
      priceId: subscriptionItem.price.id,
      currentPeriodEnd: new Date(subscriptionItem.current_period_end * 1000),
      status: subscription.status,
    },
  });
}

async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  const customerId =
    typeof subscription.customer === "string"
      ? subscription.customer
      : subscription.customer.id;

  // ✅ Listing subscription branch (unchanged)
  const listingVin = subscription.metadata?.listingVin;
  if (listingVin) {
    const listing = await prisma.carListing.findFirst({
      where: { vin: listingVin, subscriptionId: subscription.id },
    });

    if (listing) {
      await prisma.carListing.update({
        where: { id: listing.id },
        data: { subscriptionStatus: "canceled", status: "inactive" },
      });
      console.log(`Subscription canceled for car listing VIN: ${listingVin}`);
    }
    return;
  }

  // ✅ Dealer: prefer subscription.metadata.userId, fallback to customerId
  const userIdRaw = subscription.metadata?.userId;
  if (userIdRaw) {
    const where = buildUserWhereById(userIdRaw);

    const user = await prisma.user.findUnique({ where });
    if (!user) {
      console.error("No user found for subscription.metadata.userId:", userIdRaw);
      return;
    }

    await prisma.user.update({
      where,
      data: {
        subscriptionId: null,
        priceId: null,
        currentPeriodEnd: null,
        status: "inactive",
      },
    });

    return;
  }

  await prisma.user.update({
    where: { customerId },
    data: {
      subscriptionId: null,
      priceId: null,
      currentPeriodEnd: null,
      status: "inactive",
    },
  });
}

// Listing helper (unchanged)
async function handleListingSubscription(
  listingVin: string,
  subscriptionId: string,
  status: string,
  currentPeriodEnd: number
) {
  const isActive = status === "active" || status === "trialing";
  const listingStatus = isActive ? "published" : "inactive";

  const listing = await prisma.carListing.findFirst({
    where: { vin: listingVin },
  });

  if (listing) {
    await prisma.carListing.update({
      where: { id: listing.id },
      data: {
        subscriptionId,
        subscriptionStatus: status,
        subscriptionEndsAt: new Date(currentPeriodEnd * 1000),
        status: listingStatus,
      },
    });
  } else {
    console.error(`No listing found with VIN: ${listingVin}`);
  }
}
