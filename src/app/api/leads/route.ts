import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const authContext = await getAuthContext(request);
    const body = await request.json();
    
    const {
      name,
      email,
      phone,
      note,
      type = "MESSAGE",
      listingId,
      year,
      make,
      model,
      status,
      priority,
      followupMethod,
      followupDate,
    } = body;

    // Validate required fields
    if (!name || !email || !phone) {
      return NextResponse.json(
        { error: "Name, email, and phone are required" },
        { status: 400 }
      );
    }

    // Fetch listing to get companyId/userId and vehicle info
    let listing = null;
    if (listingId) {
      listing = await prisma.carListing.findUnique({
        where: { id: parseInt(listingId) },
        select: {
          companyId: true,
          userId: true,
          year: true,
          make: true,
          model: true,
        },
      });
    }

    // At least one of companyId or userId must exist
    const finalCompanyId = listing?.companyId ?? null;
    const finalUserId = listing?.userId ?? null;

    if (!finalCompanyId && !finalUserId) {
      return NextResponse.json(
        { error: "Listing must have either companyId or userId" },
        { status: 400 }
      );
    }

    // Find or create buyer user account
    let buyerUser = null;
    if (email) {
      buyerUser = await prisma.user.upsert({
        where: { email: email },
        update: {
          name: name,
          phone: phone || undefined,
        },
        create: {
          email: email,
          name: name,
          phone: phone || null,
          role: "USER",
        },
      });
    }

    // Create lead in database
    const lead = await prisma.leads.create({
      data: {
        type: type as any,
        name,
        email,
        phone,
        note: note || null,

        // Use listing vehicle info if available, otherwise use provided values
        year: listing?.year ?? year ?? null,
        make: listing?.make ?? make ?? null,
        model: listing?.model ?? model ?? null,

        status: status ?? "NEW",
        priority: priority ?? null,
        followupMethod: followupMethod ?? null,
        followupDate: followupDate ? new Date(followupDate) : null,

        listingId: listingId ? parseInt(listingId) : null,
        companyId: finalCompanyId,
        userId: finalUserId,
        
        // NEW: Set buyer user ID
        buyerUserId: buyerUser?.id ?? null,
      },
    });

    return NextResponse.json(
      { success: true, leadId: lead.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating lead:", error);
    return NextResponse.json(
      { error: "Failed to create lead" },
      { status: 500 }
    );
  }
}
