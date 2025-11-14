// app/api/listings/private/create/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";
import { prisma } from "@/libs/prismaDb";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized - Please sign in" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { formData, stripeSessionId } = body;

    console.log("Creating listing for user:", session.user.id);

    // ✅ Check if listing already exists with this Stripe session
    if (stripeSessionId) {
      const existingListing = await prisma.carListing.findUnique({
        where: {
          stripeSessionId: stripeSessionId,
        },
      });

      if (existingListing) {
        console.log(
          "Listing already exists, returning existing:",
          existingListing.id
        );
        return NextResponse.json(
          {
            success: true,
            listingId: existingListing.id,
            message: "Listing already exists",
            alreadyExists: true,
          },
          { status: 200 }
        );
      }
    }

    // Validate required fields
    if (!formData.make || !formData.model || !formData.year) {
      return NextResponse.json(
        { error: "Missing required vehicle information" },
        { status: 400 }
      );
    }

    // Create the car listing
    const listing = await prisma.carListing.create({
      data: {
        // Basic vehicle info
        vin: formData.vin || null,
        make: formData.make,
        model: formData.model,
        year: formData.year ? parseInt(formData.year) : null,
        trim: formData.trim || null,
        style: formData.style || null,
        engine: formData.engine || null,
        mileage: formData.mileage ? parseInt(formData.mileage) : null,
        transmission: formData.transmission || null,
        driveType: formData.driveType || null,
        zipcode: formData.zipCode || formData.vehicleLocation || null,

        // License plate
        licensePlate: formData.licensePlate || null,

        // Colors
        exteriorColor: formData.exteriorColor || null,
        interiorColor: formData.interiorColor || null,

        // Vehicle history
        titleType: formData.titleType || null,
        ownershipType: formData.ownershipType || null,
        hasAccident: formData.hasAccident || false,

        // Contact information
        contactName: formData.contactName || null,
        contactPhone: formData.contactPhone || null,
        contactEmail: formData.contactEmail || session.user.email || null,

        // Vehicle condition
        numberOfKeys: formData.numberOfKeys
          ? parseInt(formData.numberOfKeys)
          : null,
        tiresCondition: formData.tiresLastReplaced || null,

        // Seller type and user
        sellerType: "private",
        userId: session.user.id,
        companyId: null,

        // Payment info
        stripeSessionId: stripeSessionId || null,
        stripePriceId: formData.selectedPriceId || null,
        paymentStatus: "completed",

        // Status
        status: "published",

        // Default values
        images: [],
        daysListed: 0,
        inquiries: 0,
        listingPrice: 0,
        otdPrice: 0,
      },
    });

    console.log("Listing created successfully:", listing.id);

    return NextResponse.json(
      {
        success: true,
        listingId: listing.id,
        message: "Listing created successfully",
        alreadyExists: false,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating listing:", error);

    // Handle unique constraint errors gracefully
    if (error.code === "P2002") {
      return NextResponse.json(
        {
          error: "This listing has already been created",
          code: "DUPLICATE_LISTING",
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        error: "Failed to create listing",
        details: error.message,
      },
      { status: 500 }
    );
  }
}
