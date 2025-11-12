"use server";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function getIndividualListing({ id }: { id: string }) {
  try {
    // Fetch individual listing from database
    const listing: any = await prisma.carListing.findUnique({
      where: {
        id: parseInt(id),
        status: "published",
      },
    });

    if (!listing) {
      return {
        error: "Listing not found",
        data: null,
      };
    }

    // Transform the data to match the expected format
    const transformedListing = {
      id: listing.id,
      listingPrice: listing.listingPrice,
      otdPrice: listing.otdPrice,
      mileage: listing.mileage,
      model: `${listing.year} ${listing.make} ${listing.model}`,
      year: listing.year,

      // Vehicle details
      make: listing.make,
      modelName: listing.model,
      trim: listing.trim,
      color: listing.exteriorColor,
      transmission: listing.transmission,
      fuelType: listing.fuelType,
      bodyType: listing.bodyType,
      driveType: listing.driveType,
      cylinders: listing.cylinders,
      seats: listing.seats,

      // Engine specifications (you might need to add these fields to your schema)
      engine: listing.engine || `${listing.cylinders || "4"} Cylinder`,
      horsepower: listing.horsepower || null,
      torque: listing.torque || null,

      // Pricing breakdown
      taxes: listing.taxes || Math.floor(listing.listingPrice * 0.085),
      registrationFees: listing.registrationFees || 400,
      dealerFees: listing.dealerFees || 500,

      // Vehicle history (add these to your schema if needed)
      owners: listing.owners || 1,
      previousAccidents: listing.previousAccidents || 0,
      serviceHistory: listing.serviceHistory !== false,
      condition: listing.condition || "Excellent",

      // Colors
      exteriorColor: listing.exteriorColor,
      interiorColor: listing.interiorColor,

      // Features
      features: [
        ...listing.exteriorFeatures,
        ...listing.interiorFeatures,
        ...listing.technologyFeatures,
        ...listing.safetyFeatures,
        ...listing.otherFeatures,
      ],
      exteriorFeatures: listing.exteriorFeatures,
      interiorFeatures: listing.interiorFeatures,
      technologyFeatures: listing.technologyFeatures,
      safetyFeatures: listing.safetyFeatures,
      otherFeatures: listing.otherFeatures,

      // Images
      images: listing.images,
      thumbnailS3: listing.images[0] || "/placeholder.jpg",

      // Dealer information (add these to your schema if needed)
      dealerName: listing.dealerName || "Authorized Dealer",
      dealerPhone: listing.dealerPhone || "(555) 123-4567",
      dealerEmail: listing.dealerEmail || "contact@dealer.com",
      dealerAddress:
        listing.dealerAddress || "123 Auto Lane, City, State 12345",

      // Description and warranty
      description:
        listing.description ||
        `Beautiful ${listing.year} ${listing.make} ${listing.model} with ${listing.mileage.toLocaleString()} miles.`,
      warranty: listing.warranty || null,

      // Timestamps
      listedDate: listing.dateAdded || new Date().toISOString(),
      lastUpdated: listing.updatedAt || new Date().toISOString(),

      // Location
      zipcode: listing.zipcode,
      distanceMeter: listing.distanceMeter,

      // Seller type
      sellerType: listing.sellerType,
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
