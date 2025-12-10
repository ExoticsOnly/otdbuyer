import { prisma } from "@/libs/prismaDb";
import { stripe } from "@/lib/stripe";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import type Stripe from "stripe";
import formatPassword from "@/libs/formatPassword";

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
        await handleCheckoutCompleted(
          event.data.object as Stripe.Checkout.Session
        );
        break;

      case "invoice.payment_succeeded":
        await handleInvoicePaymentSucceeded(
          event.data.object as Stripe.Invoice
        );
        break;

      case "customer.subscription.updated":
        await handleSubscriptionUpdated(
          event.data.object as Stripe.Subscription
        );
        break;

      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(
          event.data.object as Stripe.Subscription
        );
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
    typeof session.customer === "string"
      ? session.customer
      : session.customer.id;

  // Get email from metadata or customer details
  const email = session.metadata?.email || session.customer_details?.email;

  if (!email) {
    console.error("No email found in session");
    return;
  }

  // ✅ Check if this is a car listing subscription (has listingVin metadata)
  const listingVin = session.metadata?.listingVin;

  if (listingVin) {
    // Handle car listing subscription
    await handleListingSubscription(
      listingVin,
      subscription.id,
      subscription.status,
      subscriptionItem.current_period_end
    );
    console.log(`Car listing subscription activated for VIN: ${listingVin}`);
    return;
  }

  // ✅ Otherwise, handle dealer subscription (existing logic)
  let user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    // Create new user
    const formattedPassword = await formatPassword("guest-user");

    user = await prisma.user.create({
      data: {
        name: session.customer_details?.name || "Guest User",
        email: email.toLowerCase(),
        password: formattedPassword,
        subscriptionId: subscription.id,
        customerId: customerId,
        priceId: subscriptionItem.price.id,
        currentPeriodEnd: new Date(subscriptionItem.current_period_end * 1000),
        status: subscription.status,
      },
    });
    console.log(`New user created with email: ${email}`);
  } else {
    // Update existing user
    await prisma.user.update({
      where: { email: email.toLowerCase() },
      data: {
        subscriptionId: subscription.id,
        customerId: customerId,
        priceId: subscriptionItem.price.id,
        currentPeriodEnd: new Date(subscriptionItem.current_period_end * 1000),
        status: subscription.status,
        role: "DEALER" ,
      },
    });
    console.log(`Subscription linked to user: ${email}`);
  }
}

async function handleInvoicePaymentSucceeded(invoice: Stripe.Invoice) {
  const inv = invoice as any;

  if (!inv.subscription || !inv.customer) {
    console.log("No subscription or customer in invoice");
    return;
  }

  const subscriptionId =
    typeof inv.subscription === "string"
      ? inv.subscription
      : inv.subscription.id;

  const customerId =
    typeof inv.customer === "string" ? inv.customer : inv.customer.id;

  const subscription = (await stripe.subscriptions.retrieve(subscriptionId)) as Stripe.Subscription;
  const subscriptionItem = subscription.items.data[0];

  // ✅ Check if this is a car listing subscription
  const listingVin = subscription.metadata?.listingVin;

  if (listingVin) {
    // Handle car listing subscription payment
    await handleListingSubscription(
      listingVin,
      subscription.id,
      subscription.status,
      subscriptionItem.current_period_end
    );
    console.log(`Payment succeeded for car listing VIN: ${listingVin}`);
    return;
  }

  // ✅ Otherwise, handle dealer subscription (existing logic)
  const user = await prisma.user.findUnique({
    where: { customerId: customerId },
  });

  if (!user) {
    console.error(`No user found with customer ID: ${customerId}`);
    return;
  }

  await prisma.user.update({
    where: { customerId: customerId },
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

  // ✅ Check if this is a car listing subscription
  const listingVin = subscription.metadata?.listingVin;

  if (listingVin) {
    // Handle car listing subscription update
    await handleListingSubscription(
      listingVin,
      subscription.id,
      subscription.status,
      subscriptionItem.current_period_end
    );
    console.log(`Subscription updated for car listing VIN: ${listingVin}`);
    return;
  }

  // ✅ Otherwise, handle dealer subscription (existing logic)
  await prisma.user.update({
    where: { customerId: customerId },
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

  // ✅ Check if this is a car listing subscription
  const listingVin = subscription.metadata?.listingVin;

  if (listingVin) {
    // ✅ Fixed: Find listing by VIN first, then update by ID
    const listing = await prisma.carListing.findFirst({
      where: {
        vin: listingVin,
        subscriptionId: subscription.id,
      },
    });

    if (listing) {
      await prisma.carListing.update({
        where: { id: listing.id },
        data: {
          subscriptionStatus: "canceled",
          status: "inactive",
        },
      });
      console.log(`Subscription canceled for car listing VIN: ${listingVin}`);
    }
    return;
  }

  // ✅ Otherwise, handle dealer subscription (existing logic)
  await prisma.user.update({
    where: { customerId: customerId },
    data: {
      subscriptionId: null,
      priceId: null,
      currentPeriodEnd: null,
      status: "inactive",
    },
  });
}

// ✅ NEW: Helper function to handle car listing subscriptions
async function handleListingSubscription(
  listingVin: string,
  subscriptionId: string,
  status: string,
  currentPeriodEnd: number
) {
  // Determine if listing should be visible
  const isActive = status === "active" || status === "trialing";
  const listingStatus = isActive ? "published" : "inactive";

  // ✅ Fixed: Find listing first, then update by ID
  const listing = await prisma.carListing.findFirst({
    where: { vin: listingVin },
  });

  if (listing) {
    await prisma.carListing.update({
      where: { id: listing.id },
      data: {
        subscriptionId: subscriptionId,
        subscriptionStatus: status,
        subscriptionEndsAt: new Date(currentPeriodEnd * 1000),
        status: listingStatus,
      },
    });
  } else {
    console.error(`No listing found with VIN: ${listingVin}`);
  }
}
