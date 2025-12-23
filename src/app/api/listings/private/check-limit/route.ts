// app/api/listings/check-limit/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";

export const dynamic = "force-dynamic";


export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Check if user is a commercial dealer
    if (user.companyId) {
      return NextResponse.json({
        success: true,
        isCommercialDealer: true,
        canAddListing: true,
        listingCount: 0,
        message: "Commercial dealers have unlimited listings",
      });
    }

    // Count listings for private seller
    const listingCount = await prisma.carListing.count({
      where: {
        userId: user.id,
        status: "published"
      },
    });

    const maxListings = 3;
    const canAddListing = listingCount < maxListings;

    return NextResponse.json({
      success: true,
      isCommercialDealer: false,
      canAddListing,
      listingCount,
      maxListings,
      message: canAddListing
        ? `You can add ${maxListings - listingCount} more listing(s)`
        : "You have reached the maximum number of listings for private sellers",
    });
  } catch (error) {
    console.error("Error checking listing limit:", error);
    return NextResponse.json(
      {
        error: "Failed to check listing limit",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
