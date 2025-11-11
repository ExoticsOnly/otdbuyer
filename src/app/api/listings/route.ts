// app/api/listings/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  const listings = await prisma.carListing.findMany({
    where: { status: "published" },
    orderBy: { dateAdded: "desc" },
  });

  const data = listings.map((l) => ({
    id: l.id,
    listingPrice: l.listingPrice,
    mileage: l.mileage,
    model: `${l.year} ${l.make} ${l.model}`,
    otdPrice: l.otdPrice,
    images: l.images,
    year: l.year,
    make: l.make,
    trim: l.trim,
    bodyType: l.bodyType,
    fuelType: l.fuelType,
    transmission: l.transmission,
    driveType: l.driveType,
    cylinders: l.cylinders,
    seats: l.seats,
    exteriorColor: l.exteriorColor,
    interiorColor: l.interiorColor,
    zipcode: l.zipcode,
    distanceMeter: l.distanceMeter,
    sellerType: l.sellerType,
    exteriorFeatures: l.exteriorFeatures,
    interiorFeatures: l.interiorFeatures,
    technologyFeatures: l.technologyFeatures,
    safetyFeatures: l.safetyFeatures,
    otherFeatures: l.otherFeatures,
    features: [
      ...l.exteriorFeatures,
      ...l.interiorFeatures,
      ...l.technologyFeatures,
      ...l.safetyFeatures,
      ...l.otherFeatures,
    ],
  }));

  return NextResponse.json(data, { status: 200 });
}
