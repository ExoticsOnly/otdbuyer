import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get("page") || "1");
    const pageSize = parseInt(searchParams.get("pageSize") || "9");
    const searchKeys = searchParams.get("searchKeys");

    // Build where clause for filtering
    let whereClause: any = {
      status: "published",
    };

    // Apply filters if searchKeys exist
    if (searchKeys) {
      try {
        const filters = JSON.parse(decodeURIComponent(searchKeys));

        filters.forEach((filter: Record<string, any>) => {
          const [key, value] = Object.entries(filter)[0];

          switch (key) {
            case "make":
              whereClause.make = { equals: value, mode: "insensitive" };
              break;

            case "model":
              whereClause.model = { contains: value, mode: "insensitive" };
              break;

            case "trim":
              whereClause.trim = { equals: value, mode: "insensitive" };
              break;

            case "price":
              whereClause.otdPrice = {
                gte: value.min,
                ...(value.max < 200000 && { lte: value.max }),
              };
              break;

            case "mileage":
              whereClause.mileage = {
                gte: value.min,
                lte: value.max,
              };
              break;

            case "year":
              const currentYear = new Date().getFullYear();
              whereClause.year = {
                gte: value.min,
                ...(value.max < currentYear && { lte: value.max }),
              };
              break;

            case "seats":
              whereClause.seats = {
                gte: value.min,
                lte: value.max,
              };
              break;

            case "zipcode":
              whereClause.zipcode = { startsWith: value };
              break;

            case "distanceMeter":
              if (value.max < 500) {
                whereClause.distanceMeter = {
                  gte: value.min,
                  lte: value.max,
                };
              } else {
                whereClause.distanceMeter = { gte: value.min };
              }
              break;

            case "fuelType":
              if (Array.isArray(value)) {
                whereClause.fuelType = { in: value };
              } else {
                whereClause.fuelType = value;
              }
              break;

            case "driveType":
              if (Array.isArray(value)) {
                whereClause.driveType = { in: value };
              } else {
                whereClause.driveType = value;
              }
              break;

            case "transmission":
              if (Array.isArray(value)) {
                whereClause.transmission = { in: value };
              } else {
                whereClause.transmission = value;
              }
              break;

            case "bodyType":
              if (Array.isArray(value) && value.length > 0) {
                whereClause.bodyType = { in: value };
              }
              break;

            case "cylinders":
              if (Array.isArray(value) && value.length > 0) {
                whereClause.cylinders = { in: value };
              }
              break;

            case "sellerType":
              whereClause.sellerType = value;
              break;

            case "exteriorColor":
              if (Array.isArray(value) && value.length > 0) {
                whereClause.exteriorColor = { in: value };
              } else if (value) {
                whereClause.exteriorColor = value;
              }
              break;

            case "interiorColor":
              if (Array.isArray(value) && value.length > 0) {
                whereClause.interiorColor = { in: value };
              } else if (value) {
                whereClause.interiorColor = value;
              }
              break;

            case "exteriorFeatures":
              if (Array.isArray(value) && value.length > 0) {
                whereClause.exteriorFeatures = { hasSome: value };
              }
              break;

            case "interiorFeatures":
              if (Array.isArray(value) && value.length > 0) {
                whereClause.interiorFeatures = { hasSome: value };
              }
              break;

            case "technologyFeatures":
              if (Array.isArray(value) && value.length > 0) {
                whereClause.technologyFeatures = { hasSome: value };
              }
              break;

            case "safetyFeatures":
              if (Array.isArray(value) && value.length > 0) {
                whereClause.safetyFeatures = { hasSome: value };
              }
              break;

            case "otherFeatures":
              if (Array.isArray(value) && value.length > 0) {
                whereClause.otherFeatures = { hasSome: value };
              }
              break;
          }
        });
      } catch (err) {
        console.error("Error parsing search keys:", err);
      }
    }

    // Get total count
    const totalCount = await prisma.carListing.count({ where: whereClause });

    // Get paginated listings
    const listings = await prisma.carListing.findMany({
      where: whereClause,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: {
        dateAdded: "desc",
      },
    });

    // Transform data to match frontend interface
    const transformedListings = listings.map((listing) => ({
      id: listing.id,
      listingPrice: listing.listingPrice,
      mileage: listing.mileage,
      model: `${listing.year} ${listing.make} ${listing.model}`,
      otdPrice: listing.otdPrice,
      thumbnailS3:
        listing.images[0] ||
        "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&h=600&fit=crop",
      images: listing.images,
      year: listing.year,
      make: listing.make,
      trim: listing.trim,
      bodyType: listing.bodyType,
      fuelType: listing.fuelType,
      transmission: listing.transmission,
      driveType: listing.driveType,
      cylinders: listing.cylinders,
      seats: listing.seats,
      exteriorColor: listing.exteriorColor,
      interiorColor: listing.interiorColor,
      zipcode: listing.zipcode,
      distanceMeter: listing.distanceMeter,
      sellerType: listing.sellerType,
      // Categorized features
      exteriorFeatures: listing.exteriorFeatures,
      interiorFeatures: listing.interiorFeatures,
      technologyFeatures: listing.technologyFeatures,
      safetyFeatures: listing.safetyFeatures,
      otherFeatures: listing.otherFeatures,
      // Combined features for backward compatibility
      features: [
        ...listing.exteriorFeatures,
        ...listing.interiorFeatures,
        ...listing.technologyFeatures,
        ...listing.safetyFeatures,
        ...listing.otherFeatures,
      ],
    }));

    const totalPages = Math.ceil(totalCount / pageSize);

    return NextResponse.json({
      data: transformedListings,
      totalCount,
      totalPages,
      currentPage: page,
    });
  } catch (error) {
    console.error("Error fetching listings:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch listings",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
