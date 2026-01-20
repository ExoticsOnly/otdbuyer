import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const authContext = await getAuthContext(request);

    if (!authContext.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { leadId, leadEmail, leadName, year, make, model } = body;

    // Find matching listing owned by the current user
    const listing = await prisma.carListing.findFirst({
      where: {
        userId: authContext.id,
        year: year ? Number(year) : undefined,
        make,
        model,
      },
      orderBy: { dateAdded: "desc" },
    });

    if (!listing) {
      return NextResponse.json(
        { error: "No matching vehicle listing found" },
        { status: 404 },
      );
    }

    // Find or create user for the lead
    let leadUser = await prisma.user.findUnique({
      where: { email: leadEmail },
    });

    if (!leadUser) {
      leadUser = await prisma.user.create({
        data: {
          email: leadEmail,
          name: leadName,
          role: "USER",
        },
      });
    }

    // Check if conversation already exists
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        listingId: listing.id,
        buyerId: leadUser.id,
        dealerId: authContext.id,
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
          select: { id: true, name: true, email: true, image: true },
        },
        dealer: {
          select: { id: true, name: true, email: true, image: true },
        },
        messages: {
          orderBy: { createdAt: "asc" },
          include: {
            sender: {
              select: { id: true, name: true, email: true, image: true },
            },
          },
        },
        _count: {
          select: {
            messages: {
              where: {
                isRead: false,
                senderId: {
                  not: authContext.id,
                },
              },
            },
          },
        },
      },
    });

    if (existingConversation) {
      return NextResponse.json(existingConversation);
    }

    // Create new conversation
    const newConversation = await prisma.conversation.create({
      data: {
        listingId: listing.id,
        buyerId: leadUser.id,
        dealerId: authContext.id,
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
          select: { id: true, name: true, email: true, image: true },
        },
        dealer: {
          select: { id: true, name: true, email: true, image: true },
        },
        messages: {
          orderBy: { createdAt: "asc" },
          include: {
            sender: {
              select: { id: true, name: true, email: true, image: true },
            },
          },
        },
        _count: {
          select: {
            messages: {
              where: {
                isRead: false,
                senderId: {
                  not: authContext.id,
                },
              },
            },
          },
        },
      },
    });

    return NextResponse.json(newConversation);
  } catch (error: any) {
    console.error("Error creating conversation from lead:", error);
    return NextResponse.json(
      { error: error.message || "Failed to create conversation" },
      { status: 500 },
    );
  }
}
