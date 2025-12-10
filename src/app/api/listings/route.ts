// app/api/listings/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET() {
  try {
    // ✅ Include both user and company data
    const listings = await prisma.carListing.findMany({
      where: { status: "published" },
      orderBy: { dateAdded: "desc" },
      include: {
        user: {
          select: {
            facebookPageId: true,
            name: true,
            phone: true,
            role: true,
          },
        },
        Company: {
          select: {
            facebookPageId: true,
            name: true,
            phone: true,
            Users: {
              where: { role: "DEALER" },
              take: 1,
              select: {
                facebookPageId: true,
                name: true,
                phone: true,
                role: true,
              },
            },
          },
        },
      },
    });

    const data = listings.map((l) => {
      let contactInfo = null;

      if (l.user) {
        // ✅ User exists - check if they're a dealer with company
        if ((l.user.role === "DEALER" || l.user.role === "dealer") && l.Company) {
          // Dealer with company - prioritize company info
          contactInfo = {
            facebookPageId: l.Company.facebookPageId || l.user.facebookPageId,
            name: l.Company.name || l.user.name,
            phone: l.Company.phone || l.user.phone,
          };
        } else {
          // Regular user
          contactInfo = {
            facebookPageId: l.user.facebookPageId,
            name: l.user.name,
            phone: l.user.phone,
          };
        }
      } else if (l.Company) {
        // ✅ No user but company exists - fetch user from company's dealers
        const companyDealer = l.Company.Users?.[0];
        
        contactInfo = {
          facebookPageId: l.Company.facebookPageId || companyDealer?.facebookPageId,
          name: l.Company.name || companyDealer?.name,
          phone: l.Company.phone || companyDealer?.phone,
        };
      }

      return {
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
        user: contactInfo,
      };
    });
    console.log("Fetched listings with user data:", data);
    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Error fetching listings:", error);
    return NextResponse.json({ error: "Failed to fetch listings" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
