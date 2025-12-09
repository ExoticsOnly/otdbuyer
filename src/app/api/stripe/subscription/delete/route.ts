import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const context = await getAuthContext(req);
    const { listingId } = await req.json();

    // Validate required fields
    if (!listingId) {
      return NextResponse.json(
        { error: "Listing ID is required" },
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
        userId: true,
      },
    });

    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    // ✅ Only allow USER role to cancel subscriptions
    if (context.role !== "USER") {
      return NextResponse.json(
        { 
          success: true, 
          message: "No subscription to cancel (dealer listing)",
          skippedStripe: true 
        },
        { status: 200 }
      );
    }

    // Verify user owns this listing
    if (listing.userId !== context.id) {
      return NextResponse.json(
        { error: "Unauthorized to cancel this subscription" },
        { status: 403 }
      );
    }

    // If no subscription found, skip Stripe operation
    if (!listing.subscriptionId) {
      console.log(`No subscription found for listing ${listingId}`);
      
      await prisma.carListing.update({
        where: { id: listingId },
        data: {
          subscriptionStatus: "canceled",
        },
      });

      return NextResponse.json(
        {
          success: true,
          message: "Listing updated (no subscription found)",
          skippedStripe: true,
        },
        { status: 200 }
      );
    }

    // ✅ Cancel the subscription immediately
    const subscription = await stripe.subscriptions.cancel(
      listing.subscriptionId
    );

    // Update listing in database
    await prisma.carListing.update({
      where: { id: listingId },
      data: {
        subscriptionStatus: "canceled",
        subscriptionEndsAt: new Date(), // Mark as ended
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Subscription canceled successfully",
        subscription: {
          id: subscription.id,
          status: subscription.status,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Subscription cancellation error:", error);
    return NextResponse.json(
      {
        error: "Failed to cancel subscription",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
