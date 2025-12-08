import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const listingId = parseInt(params.id);
    
    const listing = await prisma.carListing.findUnique({
      where: { id: listingId },
      select: {
        // Basic fields
        id: true,
        dateAdded: true,
        daysListed: true,
        inquiries: true,
        listingPrice: true,
        make: true,
        mileage: true,
        model: true,
        otdPrice: true,
        status: true,
        stock: true,
        images: true,
        thumbnail: true,
        vin: true,
        year: true,
        
        // Vehicle specifications
        engine: true,
        licensePlate: true,
        style: true,
        trim: true,
        zipcode: true,
        bodyType: true,
        fuelType: true,
        transmission: true,
        driveType: true,
        cylinders: true,
        seats: true,
        
        // Appearance
        exteriorColor: true,
        interiorColor: true,
        
        // Additional info
        distanceMeter: true,
        sellerType: true,
        
        // Features
        exteriorFeatures: true,
        interiorFeatures: true,
        technologyFeatures: true,
        safetyFeatures: true,
        otherFeatures: true,
        
        // Contact information
        contactName: true,
        contactPhone: true,
        contactEmail: true,
        
        // Title and ownership
        titleType: true,
        ownershipType: true,
        hasAccident: true,
        
        // Condition
        numberOfKeys: true,
        tiresCondition: true,
        
        // Fees
        taxes: true,
        registrationFees: true,
        
        // Payment/subscription
        stripeSessionId: true,
        stripePriceId: true,
        paymentStatus: true,
        subscriptionId: true,
        subscriptionStatus: true,
        subscriptionEndsAt: true,
        
        // Relations
        userId: true,
        companyId: true,
        
        // Include related data
        carDetails: true,
        Company: {
          select: {
            id: true,
            name: true,
          }
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          }
        }
      },
    });

    if (!listing) {
      return NextResponse.json(
        { error: "Listing not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(listing);
  } catch (error) {
    console.error("Error fetching listing:", error);
    return NextResponse.json(
      { error: "Failed to fetch listing" },
      { status: 500 }
    );
  }
}
