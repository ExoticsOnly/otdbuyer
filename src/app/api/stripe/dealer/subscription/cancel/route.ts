import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function POST(request: NextRequest) {
    try {
        const authContext = await getAuthContext(request);
        
        if (!authContext.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch user subscription ID from User table
        const user = await prisma.user.findUnique({
            where: { id: authContext.id },
            select: { 
                id: true,
                subscriptionId: true,
                priceId: true,
                customerId: true,
            },
        });

        if (!user?.subscriptionId) {
            return NextResponse.json({ error: "No subscription to cancel" }, { status: 400 });
        }

        // Cancel subscription in Stripe
        await stripe.subscriptions.cancel(user.subscriptionId);

        // Update User table - reset subscription fields
        await prisma.user.update({
            where: { id: user.id },
            data: {
                subscriptionId: null,
                priceId: null,
                customerId: null,
                currentPeriodEnd: null,
            },
        });

        return NextResponse.json({ 
            success: true, 
            message: "Subscription cancelled successfully" 
        });
    } catch (error) {
        console.error("Failed to cancel subscription:", error);
        return NextResponse.json({ error: "Failed to cancel subscription" }, { status: 500 });
    }
}
