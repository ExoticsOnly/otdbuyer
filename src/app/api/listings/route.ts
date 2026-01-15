// app/api/listings/route.ts
import { NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    // Optional: Get current user ID from request/session if you want to mark which listings the user liked
    const { searchParams } = new URL(request.url);
    const currentUserId = searchParams.get("userId"); // Or get from auth session

    const listings = await prisma.carListing.findMany({
      where: { status: "published", isInstantOffer: false },
      orderBy: { dateAdded: "desc" },
      include: {
        user: {
          select: {
            facebookPageId: true,
            whatsappBusinessNumber: true,
            name: true,
            phone: true,
            role: true,
          },
        },
        Company: {
          select: {
            facebookPageId: true,
            whatsappBusinessNumber: true,
            name: true,
            phone: true,
            Users: {
              where: { role: { in: ["DEALER", "SALESPERSON"] } },
              take: 1,
              select: {
                facebookPageId: true,
                whatsappBusinessNumber: true,
                name: true,
                phone: true,
                role: true,
              },
            },
          },
        },
        // Include liked by information
        likedBy: {
          select: {
            userId: true,
            createdAt: true,
          },
        },
      },
    });

    const data = listings.map((l) => {
      let contactInfo = null;

      if (l.user) {
        if ((l.user.role === "DEALER" || l.user.role === "dealer" || l.user.role === "SALESPERSON" || l.user.role === "salesperson") && l.Company) {
          contactInfo = {
            facebookPageId: l.Company.facebookPageId || l.user.facebookPageId,
            whatsappBusinessNumber: l.Company.whatsappBusinessNumber || l.user.whatsappBusinessNumber,
            name: l.Company.name || l.user.name,
            phone: l.Company.phone || l.user.phone,
          };
        } else {
          contactInfo = {
            facebookPageId: l.user.facebookPageId,
            whatsappBusinessNumber: l.user.whatsappBusinessNumber,
            name: l.user.name,
            phone: l.user.phone,
          };
        }
      } else if (l.Company) {
        const companyDealer = l.Company.Users?.[0];

        contactInfo = {
          facebookPageId: l.Company.facebookPageId || companyDealer?.facebookPageId,
          whatsappBusinessNumber: l.Company.whatsappBusinessNumber || companyDealer?.whatsappBusinessNumber,
          name: l.Company.name || companyDealer?.name,
          phone: l.Company.phone || companyDealer?.phone,
        };
      }

      // Process liked by information
      const likesCount = l.likedBy.length;
      const likedByUserIds = l.likedBy.map(like => like.userId);
      const isLikedByCurrentUser = currentUserId ? likedByUserIds.includes(currentUserId) : false;

      const listingData = {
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
        // Add liked information
        likesCount,
        likedByUserIds, // Optional: include if you want the full list
        isLikedByCurrentUser,
      };

      return listingData;
    });

    return NextResponse.json(data, { status: 200 });
  } catch (error) {
    console.error("Error fetching listings:", error);
    return NextResponse.json({ error: "Failed to fetch listings" }, { status: 500 });
  } finally {
    await prisma.$disconnect();
  }
}
