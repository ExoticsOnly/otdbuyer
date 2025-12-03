// app/api/stripe/subscription/pause/route.ts
import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/libs/prismaDb";

export async function POST(request: Request) {
  try {
    const { listingId, action } = await request.json();

    // Validate required fields
    if (!listingId) {
      return NextResponse.json(
        { error: "Listing ID is required" },
        { status: 400 }
      );
    }

    if (!action || !["pause", "resume"].includes(action)) {
      return NextResponse.json(
        { error: "Action must be either 'pause' or 'resume'" },
        { status: 400 }
      );
    }

    // Get listing with subscription ID
    const listing = await prisma.carListing.findUnique({
      where: { id: listingId },
      select: {
        id: true,
        subscriptionId: true,
        subscriptionStatus: true,
        status: true,
      },
    });

    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    // If no subscription found, skip Stripe operations but still return success
    if (!listing.subscriptionId) {
      console.log(`No subscription found for listing ${listingId}, skipping Stripe operation`);
      
      // Still update listing status in database
      if (action === "pause") {
        await prisma.carListing.update({
          where: { id: listingId },
          data: {
            status: "paused",
            subscriptionStatus: "paused",
          },
        });

        return NextResponse.json(
          {
            success: true,
            message: "Listing paused successfully (no subscription found)",
            skippedStripe: true,
          },
          { status: 200 }
        );
      } else {
        await prisma.carListing.update({
          where: { id: listingId },
          data: {
            status: "published",
            subscriptionStatus: "active",
          },
        });

        return NextResponse.json(
          {
            success: true,
            message: "Listing resumed successfully (no subscription found)",
            skippedStripe: true,
          },
          { status: 200 }
        );
      }
    }

    // Pause or resume subscription based on action
    if (action === "pause") {
      // Pause the subscription
      const subscription = await stripe.subscriptions.update(
        listing.subscriptionId,
        {
          pause_collection: {
            behavior: "void", // Don't collect payment during pause
          },
          metadata: {
            paused_at: new Date().toISOString(),
            paused_by: "user",
          },
        }
      );

      // Update listing status in database
      await prisma.carListing.update({
        where: { id: listingId },
        data: {
          status: "paused",
          subscriptionStatus: "paused",
        },
      });

      return NextResponse.json(
        {
          success: true,
          message: "Subscription paused successfully",
          subscription: {
            id: subscription.id,
            status: subscription.status,
            pausedAt: subscription.pause_collection?.resumes_at,
          },
        },
        { status: 200 }
      );
    } else {
      // Resume the subscription
      const subscription = await stripe.subscriptions.update(
        listing.subscriptionId,
        {
          pause_collection: null, // Resume billing
          metadata: {
            resumed_at: new Date().toISOString(),
            resumed_by: "user",
          },
        }
      );

      // Update listing status in database
      await prisma.carListing.update({
        where: { id: listingId },
        data: {
          status: "published",
          subscriptionStatus: "active",
        },
      });

      return NextResponse.json(
        {
          success: true,
          message: "Subscription resumed successfully",
          subscription: {
            id: subscription.id,
            status: subscription.status,
          },
        },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error("Subscription pause/resume error:", error);
    return NextResponse.json(
      {
        error: "Failed to update subscription",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
