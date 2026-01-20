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
    const { listingId, leadId, leadEmail, leadName } = body;

    if (!listingId) {
      return NextResponse.json(
        { error: "Listing ID is required" },
        { status: 400 },
      );
    }

    // Verify the listing exists and get its details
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
              select: {
                id: true,
                role: true,
              },
              where: {
                role: {
                  in: ["DEALER", "ADMIN"],
                },
              },
              take: 1,
            },
          },
        },
      },
    });

    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    // Determine the dealer/seller ID
    let sellerId: string | null = null;

    if (listing.userId) {
      sellerId = listing.userId;
    } else if (
      listing.companyId &&
      listing.Company?.Users &&
      listing.Company.Users.length > 0
    ) {
      sellerId = listing.Company.Users[0].id;
    }

    if (!sellerId) {
      return NextResponse.json(
        { error: "Could not determine listing owner/dealer" },
        { status: 400 },
      );
    }

    // Determine buyer and seller
    let buyerId: string;

    if (authContext.id === sellerId) {
      // Current user is the dealer/seller
      if (leadId) {
        const lead = await prisma.leads.findUnique({
          where: { id: Number(leadId) },
          select: {
            buyerUserId: true,
            email: true,
            name: true,
          },
        });

        if (lead?.buyerUserId) {
          buyerId = lead.buyerUserId;
        } else if (lead?.email) {
          const leadUser = await prisma.user.upsert({
            where: { email: lead.email },
            update: {
              name: lead.name,
            },
            create: {
              email: lead.email,
              name: lead.name,
              role: "USER",
            },
          });

          await prisma.leads.update({
            where: { id: Number(leadId) },
            data: { buyerUserId: leadUser.id },
          });

          buyerId = leadUser.id;
        } else {
          return NextResponse.json(
            { error: "Could not determine buyer from lead" },
            { status: 400 },
          );
        }
      } else if (leadEmail && leadName) {
        const leadUser = await prisma.user.upsert({
          where: { email: leadEmail },
          update: {
            name: leadName,
          },
          create: {
            email: leadEmail,
            name: leadName,
            role: "USER",
          },
        });
        buyerId = leadUser.id;
      } else {
        return NextResponse.json(
          { error: "Lead information is required" },
          { status: 400 },
        );
      }
    } else {
      // Current user is the buyer
      buyerId = authContext.id;
    }

    if (!buyerId || !sellerId) {
      return NextResponse.json(
        { error: "Invalid buyer or seller ID" },
        { status: 400 },
      );
    }

    // Check if conversation already exists
    const existingConversation = await prisma.conversation.findFirst({
      where: {
        listingId: listing.id,
        buyerId,
        dealerId: sellerId,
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
        buyerId,
        dealerId: sellerId,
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

    // Update lead status to indicate conversation started
    if (leadId) {
      await prisma.leads.update({
        where: { id: Number(leadId) },
        data: {
          status: "CONTACTED",
          updatedAt: new Date(),
        },
      });
    }

    return NextResponse.json(newConversation);
  } catch (error: any) {
    console.error("Error creating conversation:", error);

    const errorMessage = error.message || "Failed to create conversation";
    const errorDetails = error.meta ? JSON.stringify(error.meta) : "";

    return NextResponse.json(
      {
        error: errorMessage,
        details: errorDetails,
        stack: process.env.NODE_ENV === "development" ? error.stack : undefined,
      },
      { status: 500 },
    );
  }
}
