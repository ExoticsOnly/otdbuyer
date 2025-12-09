import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function GET(request: NextRequest) {
    try {
        const authContext = await getAuthContext(request);
        
        if (!authContext.id) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Fetch user subscription ID from User table
        const user = await prisma.user.findUnique({
            where: { id: authContext.id },
            select: { 
                subscriptionId: true,
                priceId: true,
                currentPeriodEnd: true,
                customerId: true,
            },
        });

        if (!user?.subscriptionId) {
            return NextResponse.json({ error: "No active subscription found" }, { status: 404 });
        }

        // Fetch subscription details from Stripe
        const subscription = await stripe.subscriptions.retrieve(user.subscriptionId);
        
        return NextResponse.json({ 
            subscription,
            userSubscription: {
                subscriptionId: user.subscriptionId,
                priceId: user.priceId,
                currentPeriodEnd: user.currentPeriodEnd,
                customerId: user.customerId,
            }
        });
    } catch (error) {
        console.error("Failed to fetch subscription:", error);
        return NextResponse.json({ error: "Failed to fetch subscription" }, { status: 500 });
    }
}
