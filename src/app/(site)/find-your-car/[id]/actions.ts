"use server";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function getIndividualListing({ id }: { id: string }) {
  try {
    // Fetch individual listing from database with company relation
    const listing: any = await prisma.carListing.findUnique({
      where: {
        id: parseInt(id),
        status: "published",
      },
      include: {
        Company: {
          include: {
            Users: {
              where: { role: { in: ["DEALER", "SALESPERSON"] } },
              take: 1,
              select: {
                facebookPageId: true,
                whatsappBusinessNumber: true,
              },
            },
          },
        },
        user: {
          select: {
            facebookPageId: true,
            whatsappBusinessNumber: true,
            role: true,
          },
        },
      },
    });

    if (!listing) {
      return {
        error: "Listing not found",
        data: null,
      };
    }

    // ✅ Get dealer fees from company, default to 0 if no company
    const dealerFees = listing.Company?.fees || 0;

    // ✅ Determine Facebook Page ID and WhatsApp Number based on user role
    let facebookPageId = null;
    let whatsappBusinessNumber = null;

    if (listing.user) {
      if ((listing.user.role === "DEALER" || listing.user.role === "dealer" || listing.user.role === "SALESPERSON" || listing.user.role === "salesperson") && listing.Company) {
        // Dealer: prioritize Company settings, fallback to user settings
        facebookPageId = listing.Company.facebookPageId || listing.user.facebookPageId;
        whatsappBusinessNumber = listing.Company.whatsappBusinessNumber || listing.user.whatsappBusinessNumber;
        
        // If company doesn't have it, check first dealer user
        if (!facebookPageId && listing.Company.Users?.[0]?.facebookPageId) {
          facebookPageId = listing.Company.Users[0].facebookPageId;
        }
        if (!whatsappBusinessNumber && listing.Company.Users?.[0]?.whatsappBusinessNumber) {
          whatsappBusinessNumber = listing.Company.Users[0].whatsappBusinessNumber;
        }
      } else {
        // Individual seller: use user settings
        facebookPageId = listing.user.facebookPageId;
        whatsappBusinessNumber = listing.user.whatsappBusinessNumber;
      }
    } else if (listing.Company) {
      // No user but has company
      facebookPageId = listing.Company.facebookPageId || listing.Company.Users?.[0]?.facebookPageId;
      whatsappBusinessNumber = listing.Company.whatsappBusinessNumber || listing.Company.Users?.[0]?.whatsappBusinessNumber;
    }

    // Transform the data to match the expected format
    const transformedListing = {
      id: listing.id,
      listingPrice: listing.listingPrice,
      otdPrice: listing.otdPrice,
      mileage: listing.mileage,
      year: listing.year,

      // Vehicle details
      make: listing.make,
      model: listing.model,
      trim: listing.trim,
      color: listing.exteriorColor,
      transmission: listing.transmission,
      fuelType: listing.fuelType,
      bodyType: listing.bodyType,
      driveType: listing.driveType,
      cylinders: listing.cylinders,
      seats: listing.seats,

      // ✅ Pricing breakdown with dynamic dealer fees
      taxes: listing.taxes || 0,
      registrationFees: listing.registrationFees || 0,
      dealerFees: dealerFees,

      // Engine specifications
      engine: listing.engine || `${listing.cylinders || "4"} Cylinder`,
      horsepower: listing.horsepower || null,
      torque: listing.torque || null,

      // Vehicle history
      owners: listing.owners || 1,
      previousAccidents: listing.previousAccidents || 0,
      serviceHistory: listing.serviceHistory !== false,
      condition: listing.condition || "Excellent",

      // Colors
      exteriorColor: listing.exteriorColor,
      interiorColor: listing.interiorColor,

      // Features
      features: [
        ...(listing.exteriorFeatures || []),
        ...(listing.interiorFeatures || []),
        ...(listing.technologyFeatures || []),
        ...(listing.safetyFeatures || []),
        ...(listing.otherFeatures || []),
      ],
      exteriorFeatures: listing.exteriorFeatures || [],
      interiorFeatures: listing.interiorFeatures || [],
      technologyFeatures: listing.technologyFeatures || [],
      safetyFeatures: listing.safetyFeatures || [],
      otherFeatures: listing.otherFeatures || [],

      // Images
      images: listing.images || [],
      thumbnail: listing.images?.[0] || "/placeholder.jpg",

      // ✅ Dealer information from company
      dealerName: listing.Company?.name || "Private Seller",
      dealerPhone: listing.Company?.phone || listing.contactPhone || "(555) 123-4567",
      dealerEmail: listing.Company?.email || listing.contactEmail || "contact@dealer.com",
      dealerAddress: listing.Company
        ? `${listing.Company.street || ""}, ${listing.Company.state || ""} ${listing.Company.zipcode || ""}`.trim()
        : "Private Seller",

      // ✅ Messenger & WhatsApp contact info
      facebookPageId: facebookPageId,
      whatsappBusinessNumber: whatsappBusinessNumber,

      // Contact information (fallback to listing contact info)
      contactName: listing.contactName || null,
      contactPhone: listing.contactPhone || null,
      contactEmail: listing.contactEmail || null,

      // Description and warranty
      description:
        listing.description ||
        `Beautiful ${listing.year} ${listing.make} ${listing.model} with ${listing.mileage?.toLocaleString() || "0"} miles.`,
      warranty: listing.warranty || null,

      // Timestamps
      listedDate: listing.dateAdded || new Date().toISOString(),
      lastUpdated: listing.updatedAt || new Date().toISOString(),

      // Location
      zipcode: listing.zipcode,
      distanceMeter: listing.distanceMeter,

      // Seller type
      sellerType: listing.sellerType,

      // ✅ Company information
      companyId: listing.companyId || null,
      companyName: listing.Company?.name || null,
    };

    return {
      success: true,
      data: transformedListing,
    };
  } catch (err) {
    console.error("Error in getIndividualListing:", err);
    return {
      error: "Failed to fetch listing",
      success: false,
      data: null,
    };
  } finally {
    await prisma.$disconnect();
  }
}
