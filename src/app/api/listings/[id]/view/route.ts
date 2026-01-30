import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";

export async function POST(
    request: NextRequest,
    { params }: { params: { id: string } }
) {
    try {
        const listingId = parseInt(params.id);

        if (isNaN(listingId)) {
            return NextResponse.json(
                { success: false, error: "Invalid listing ID" },
                { status: 400 }
            );
        }

        // Get user session if logged in
        const session = await getServerSession(authOptions);
        const viewerId = session?.user?.id || null;


        // Get viewer IP
        const forwarded = request.headers.get("x-forwarded-for");
        const viewerIp = forwarded ? forwarded.split(",")[0] :
            request.headers.get("x-real-ip") || "unknown";


        // Before creating the view, check for recent views
        const recentView = await prisma.listingView.findFirst({
            where: {
                listingId,
                OR: [
                    { viewerId: viewerId || undefined },
                    { viewerIp: viewerIp },
                ],
                viewedAt: {
                    gte: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes
                },
            },
        });

        if (recentView) {
            return NextResponse.json({
                success: true,
                message: "View already recorded recently"
            });
        }


        // Create view record
        await prisma.listingView.create({
            data: {
                listingId,
                viewerId,
                viewerIp,
                viewedAt: new Date(),
            },
        });

        // Increment viewCount on CarListing
        await prisma.carListing.update({
            where: { id: listingId },
            data: {
                viewCount: {
                    increment: 1,
                },
            },
        });

        return NextResponse.json({ success: true });
    } catch (error) {
        console.error("Error recording view:", error);
        return NextResponse.json(
            { success: false, error: "Failed to record view" },
            { status: 500 }
        );
    }
}
