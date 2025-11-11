"use server";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function getListings({
  searchParams,
  pageSize = 9,
}: {
  searchParams: Record<string, string>;
  pageSize?: number;
}) {
  try {
    const page = searchParams?.page ? parseInt(searchParams.page) : 1;
    const { searchKeys } = searchParams;

    let whereClause: any = {
      status: "published",
    };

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
              whereClause.mileage = { gte: value.min, lte: value.max };
              break;
            case "year":
              const currentYear = new Date().getFullYear();
              whereClause.year = {
                gte: value.min,
                ...(value.max < currentYear && { lte: value.max }),
              };
              break;
            case "seats":
              whereClause.seats = { gte: value.min, lte: value.max };
              break;
            case "zipcode":
              whereClause.zipcode = { startsWith: value };
              break;
            case "distanceMeter":
              if (value.max < 500) {
                whereClause.distanceMeter = { gte: value.min, lte: value.max };
              } else {
                whereClause.distanceMeter = { gte: value.min };
              }
              break;
            case "fuelType":
              whereClause.fuelType = Array.isArray(value)
                ? { in: value }
                : value;
              break;
            case "driveType":
              whereClause.driveType = Array.isArray(value)
                ? { in: value }
                : value;
              break;
            case "transmission":
              whereClause.transmission = Array.isArray(value)
                ? { in: value }
                : value;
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
              }
              break;
            case "interiorColor":
              if (Array.isArray(value) && value.length > 0) {
                whereClause.interiorColor = { in: value };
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

    const totalCount = await prisma.carListing.count({ where: whereClause });

    const listings = await prisma.carListing.findMany({
      where: whereClause,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: { dateAdded: "desc" },
    });

    const transformedListings = listings.map((listing) => ({
      id: listing.id,
      listingPrice: listing.listingPrice,
      mileage: listing.mileage,
      model: `${listing.year} ${listing.make} ${listing.model}`,
      otdPrice: listing.otdPrice,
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
      exteriorFeatures: listing.exteriorFeatures,
      interiorFeatures: listing.interiorFeatures,
      technologyFeatures: listing.technologyFeatures,
      safetyFeatures: listing.safetyFeatures,
      otherFeatures: listing.otherFeatures,
      features: [
        ...listing.exteriorFeatures,
        ...listing.interiorFeatures,
        ...listing.technologyFeatures,
        ...listing.safetyFeatures,
        ...listing.otherFeatures,
      ],
    }));

    return {
      data: transformedListings,
      totalCount,
      totalPages: Math.ceil(totalCount / pageSize),
      currentPage: page,
    };
  } catch (err) {
    console.error("Error in getListings:", err);
    return {
      data: [],
      totalCount: 0,
      totalPages: 0,
      currentPage: 1,
    };
  } finally {
    await prisma.$disconnect();
  }
}

export async function getAllListings() {
  try {
    const listings = await prisma.carListing.findMany({
      where: { status: "published" },
      orderBy: { dateAdded: "desc" },
    });

    return listings.map((listing) => ({
      id: listing.id,
      listingPrice: listing.listingPrice,
      mileage: listing.mileage,
      model: `${listing.year} ${listing.make} ${listing.model}`,
      otdPrice: listing.otdPrice,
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
      exteriorFeatures: listing.exteriorFeatures,
      interiorFeatures: listing.interiorFeatures,
      technologyFeatures: listing.technologyFeatures,
      safetyFeatures: listing.safetyFeatures,
      otherFeatures: listing.otherFeatures,
      features: [
        ...listing.exteriorFeatures,
        ...listing.interiorFeatures,
        ...listing.technologyFeatures,
        ...listing.safetyFeatures,
        ...listing.otherFeatures,
      ],
    }));
  } catch (err) {
    console.error("Error in getAllListings:", err);
    return [];
  } finally {
    await prisma.$disconnect();
  }
}
