import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { randomBytes } from "crypto";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { listingId } = body;

    if (!listingId) {
      return NextResponse.json(
        { error: "Listing ID is required" },
        { status: 400 },
      );
    }

    // Get listing and dealer info
    const listing = await prisma.carListing.findUnique({
      where: { id: Number(listingId) },
      select: {
        id: true,
        userId: true,
        companyId: true,
        make: true,
        model: true,
        year: true,
        thumbnail: true,
        otdPrice: true,
        Company: {
          select: {
            Users: {
              select: { id: true, role: true },
              where: { role: { in: ["DEALER", "ADMIN"] } },
              take: 1,
            },
          },
        },
      },
    });

    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    // Determine dealer ID
    let dealerId: string | null = listing.userId;
    if (
      !dealerId &&
      listing.Company?.Users &&
      listing.Company.Users.length > 0
    ) {
      dealerId = listing.Company.Users[0].id;
    }

    if (!dealerId) {
      return NextResponse.json(
        { error: "Could not determine dealer" },
        { status: 400 },
      );
    }

    // Check if user is authenticated
    const authContext = await getAuthContext(request);

    let buyerId: string;
    let isAnonymous = false;

    if (authContext.id) {
      // User is logged in
      buyerId = authContext.id;
    } else {
      // Create anonymous user with ANONYMOUS role
      const anonymousEmail = `anonymous_${randomBytes(16).toString("hex")}@temp.local`;
      const anonymousUser = await prisma.user.create({
        data: {
          email: anonymousEmail,
          name: "Anonymous Buyer",
          role: "ANONYMOUS", // Mark as anonymous
          status: "temporary",
        },
      });
      buyerId = anonymousUser.id;
      isAnonymous = true;
    }

    // Check for existing conversation
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        listingId: listing.id,
        buyerId,
        dealerId,
      },
      include: {
        listing: {
          select: {
            id: true,
            make: true,
            model: true,
            year: true,
            thumbnail: true,
            otdPrice: true,
          },
        },
        buyer: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
          },
        },
        dealer: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
          },
        },
        messages: {
          orderBy: { createdAt: "asc" },
          include: {
            sender: {
              select: { id: true, name: true, email: true, image: true },
            },
          },
        },
      },
    });

    if (existingConversation) {
      return NextResponse.json({
        conversation: existingConversation,
        isAnonymous: existingConversation.buyer.role === "ANONYMOUS",
        anonymousUserId: isAnonymous ? buyerId : null,
      });
    }

    // Create new conversation
    const newConversation = await prisma.conversation.create({
      data: {
        listingId: listing.id,
        buyerId,
        dealerId,
      },
      include: {
        listing: {
          select: {
            id: true,
            make: true,
            model: true,
            year: true,
            thumbnail: true,
            otdPrice: true,
          },
        },
        buyer: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
          },
        },
        dealer: {
          select: {
            id: true,
            name: true,
            email: true,
            image: true,
            role: true,
          },
        },
        messages: {
          orderBy: { createdAt: "asc" },
          include: {
            sender: {
              select: { id: true, name: true, email: true, image: true },
            },
          },
        },
      },
    });

    return NextResponse.json({
      conversation: newConversation,
      isAnonymous,
      anonymousUserId: isAnonymous ? buyerId : null,
    });
  } catch (error: any) {
    console.error("Error creating anonymous conversation:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create conversation" },
      { status: 500 },
    );
  }
}
