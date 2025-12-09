import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function POST(request: NextRequest) {
    try {
        const { newPriceId } = await request.json();
        
        if (!newPriceId) {
            return NextResponse.json({ error: "Price ID is required" }, { status: 400 });
        }

        const authContext = await getAuthContext(request);
        
        if (!authContext.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch user subscription ID from User table
        const user = await prisma.user.findUnique({
            where: { id: authContext.id },
            select: { subscriptionId: true },
        });

        if (!user?.subscriptionId) {
            return NextResponse.json({ error: "No subscription to update" }, { status: 400 });
        }

        // Fetch current subscription from Stripe
        const subscription = await stripe.subscriptions.retrieve(user.subscriptionId);
        
        // Update subscription with new price
        const updated = await stripe.subscriptions.update(subscription.id, {
            items: [
                {
                    id: subscription.items.data[0].id,
                    price: newPriceId,
                },
            ],
            proration_behavior: "create_prorations",
        });

        // Update User table with new price ID
        await prisma.user.update({
            where: { id: authContext.id },
            data: {
                priceId: newPriceId,
            },
        });

        return NextResponse.json({ updated });
    } catch (error) {
        console.error("Failed to update subscription:", error);
        return NextResponse.json({ error: "Failed to update subscription" }, { status: 500 });
    }
}
