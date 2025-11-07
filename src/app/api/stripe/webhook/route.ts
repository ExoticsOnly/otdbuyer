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

  const subscription = await stripe.subscriptions.retrieve(
    session.subscription as string
  );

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

  // Find user by email (not customer ID initially, since they might not have it yet)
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
    typeof inv.customer === "string"
      ? inv.customer
      : inv.customer.id;

  const subscription = await stripe.subscriptions.retrieve(subscriptionId);
  const subscriptionItem = subscription.items.data[0];

  // Find user by customer ID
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
