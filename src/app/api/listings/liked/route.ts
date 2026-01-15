import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";
import { prisma } from "@/lib/prisma"; // Adjust path to your prisma client

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    
    if (!session?.user?.id) {
      return NextResponse.json({ likedIds: [] });
    }

    const likedListings = await prisma.likedListing.findMany({
      where: {
        userId: session.user.id,
      },
      select: {
        listingId: true,
      },
    });

    const likedIds = likedListings.map((item) => item.listingId);

    return NextResponse.json({ likedIds });
  } catch (error) {
    console.error("Error fetching liked listings:", error);
    return NextResponse.json({ likedIds: [] });
  }
}
