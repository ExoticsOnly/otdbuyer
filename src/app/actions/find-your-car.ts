"use server";

import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/libs/auth";

export async function getListings({
  searchParams,
  pageSize = 10,
}: {
  searchParams: Record<string, string>;
  pageSize?: number;
}): Promise<{
  data: any[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
  error?: string;
}> {
  try {
    // Get authenticated user session
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return {
        data: [],
        totalCount: 0,
        totalPages: 0,
        currentPage: 1,
        error: "Unauthorized",
      };
    }

    const page = searchParams?.page ? parseInt(searchParams.page) : 1;
    const { searchKeys, sortBy, search } = searchParams;

    let whereClause: any = {
      // status: "published",
      isInstantOffer: false
    };

    // Filter by userId or companyId based on user role
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { id: true, role: true, companyId: true },
    });

    if (!user) {
      return {
        data: [],
        totalCount: 0,
        totalPages: 0,
        currentPage: 1,
        error: "User not found",
      };
    }

    // Apply user/company filter based on role
    if (user.role === "dealer" || user.role === "DEALER" || user.role === "salesperson" || user.role === "SALESPERSON") {
      // Dealer: filter by companyId
      if (user.companyId) {
        whereClause.companyId = user.companyId;
      } else {
        // Dealer without company shouldn't see any listings
        return {
          data: [],
          totalCount: 0,
          totalPages: 0,
          currentPage: 1,
        };
      }
    } else {
      // Regular user: filter by userId
      whereClause.userId = user.id;
    }

    // Parse sortBy if provided
    let orderByClause: any = { dateAdded: "desc" };
    if (sortBy) {
      try {
        const sortOptions = JSON.parse(decodeURIComponent(sortBy));
        if (!Array.isArray(sortOptions) && typeof sortOptions === 'object') {
             orderByClause = Object.entries(sortOptions).map(([key, value]) => ({ [key]: value }));
        } else {
             orderByClause = sortOptions;
        }
      } catch (err) {
        console.error("Error parsing sortBy:", err);
      }
    }
    if (search) {
      let keysToSearch = ["make", "model", "vin"]; // Default keys

      if (searchKeys) {
        try {
          const parsedKeys = JSON.parse(decodeURIComponent(searchKeys));
          if (Array.isArray(parsedKeys) && parsedKeys.length > 0) {
             // Filter out non-string keys
             const validKeys = parsedKeys.filter(k => typeof k === 'string');
             if (validKeys.length > 0) {
               keysToSearch = validKeys;
             }
          }
        } catch (e) {
          console.error("Error parsing searchKeys for search:", e);
        }
      }

      whereClause.OR = keysToSearch.map((key) => {
        if (key === 'year' || key === 'stock') {
           const numVal = parseInt(search);
           if (!isNaN(numVal)) {
             return { [key]: { equals: numVal } };
           }
           return {}; 
        }
        return { [key]: { contains: search, mode: "insensitive" } };
      });
      
      // Clean up empty objects
      whereClause.OR = whereClause.OR.filter((obj: any) => Object.keys(obj).length > 0);
      if (whereClause.OR.length === 0) {
          delete whereClause.OR;
      }
    } else if (searchKeys) {
      // Legacy filter support (only if no global search)
      try {
        const filters = JSON.parse(decodeURIComponent(searchKeys));
        if (Array.isArray(filters)) {
             filters.forEach((filter: Record<string, any>) => {
               if (typeof filter !== 'object') return;
               const [key, value] = Object.entries(filter)[0] ?? [];
               if (!key) return;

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
                 case "interiorFeatures":
                 case "technologyFeatures":
                 case "safetyFeatures":
                 case "otherFeatures":
                   if (Array.isArray(value) && value.length > 0) {
                     whereClause[key] = { hasSome: value };
                   }
                   break;
                 case "stock":
                    whereClause.stock = { equals: parseInt(value) };
                    break;
                 case "vin":
                    whereClause.vin = { contains: value, mode: "insensitive" };
                    break;
               }
             });
        }
      } catch (err) {
        console.error("Error parsing searchKeys filters:", err);
      }
    }

    const totalCount = await prisma.carListing.count({ where: whereClause });

    // ✅ Updated with include for user data
    const listings = await prisma.carListing.findMany({
      where: whereClause,
      skip: (page - 1) * pageSize,
      take: pageSize,
      orderBy: orderByClause,
      include: {
        user: {
          select: {
            facebookPageId: true,
            name: true,
            phone: true,
          },
        },
      },
    });

    const transformedListings = listings.map((listing) => ({
      id: listing.id,

      // Core pricing and mileage
      listingPrice: listing.listingPrice,
      otdPrice: listing.otdPrice,
      mileage: listing.mileage,

      // Vehicle identification
      make: listing.make,
      model: listing.model,
      year: listing.year,
      trim: listing.trim,
      vin: listing.vin,
      stock: listing.stock,
      licensePlate: listing.licensePlate,
      mpg: listing.mpg,
      condition: listing.condition,

      // Vehicle specifications
      bodyType: listing.bodyType,
      fuelType: listing.fuelType,
      transmission: listing.transmission,
      driveType: listing.driveType,
      cylinders: listing.cylinders,
      seats: listing.seats,
      engine: listing.engine,
      style: listing.style,

      // Colors
      exteriorColor: listing.exteriorColor,
      interiorColor: listing.interiorColor,

      // Location
      zipcode: listing.zipcode,
      distanceMeter: listing.distanceMeter,

      // Seller info
      sellerType: listing.sellerType,

      // Features arrays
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

      // Media - Use database thumbnail field instead of computing from array
      images: listing.images,
      thumbnail: listing.thumbnail, // Direct from database

      // Listing metadata
      dateAdded: listing.dateAdded,
      daysListed: listing.daysListed,
      status: listing.status,
      inquiries: listing.inquiries,

      // Contact information
      contactName: listing.contactName,
      contactPhone: listing.contactPhone,
      contactEmail: listing.contactEmail,

      // Title and ownership
      titleType: listing.titleType,
      ownershipType: listing.ownershipType,
      hasAccident: listing.hasAccident,

      // Condition details
      numberOfKeys: listing.numberOfKeys,
      tiresCondition: listing.tiresCondition,

      // Payment and subscription
      stripeSessionId: listing.stripeSessionId,
      stripePriceId: listing.stripePriceId,
      paymentStatus: listing.paymentStatus,
      subscriptionId: listing.subscriptionId,
      subscriptionStatus: listing.subscriptionStatus,
      subscriptionEndsAt: listing.subscriptionEndsAt,

      // Relations
      userId: listing.userId,
      companyId: listing.companyId,

      // ✅ Add user data for Messenger integration
      user: listing.user ? {
        facebookPageId: listing.user.facebookPageId,
        name: listing.user.name,
        phone: listing.user.phone,
      } : null,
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

export const getFullListing = async (id: number) => {
  try {
    console.log("Fetching listing with Prisma for ID:", id);
    
    const listing = await prisma.carListing.findUnique({
      where: { id },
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
        mpg: true,
        condition: true,
        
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
        
        // Fees - IMPORTANT for your use case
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
      },
    });

    if (!listing) {
      console.error("Listing not found with ID:", id);
      return null;
    }

    console.log("Successfully fetched listing:", listing.id);
    console.log("Taxes:", listing.taxes);
    console.log("Registration Fees:", listing.registrationFees);

    // Normalize the data (convert Dates to strings for React state)
    return {
      ...listing,
      dateAdded: listing.dateAdded instanceof Date 
        ? listing.dateAdded.toISOString() 
        : listing.dateAdded,
      subscriptionEndsAt: listing.subscriptionEndsAt instanceof Date
        ? listing.subscriptionEndsAt.toISOString()
        : listing.subscriptionEndsAt,
    };
  } catch (err) {
    console.error("Error fetching listing details:", err);
    return null;
  }
};

export async function getAllListings() {
  try {
    // ✅ Updated with include for user data
    const listings = await prisma.carListing.findMany({
      where: { status: "published" },
      orderBy: { dateAdded: "desc" },
      include: {
        user: {
          select: {
            facebookPageId: true,
            name: true,
            phone: true,
          },
        },
      },
    });

    return listings.map((listing) => ({
      id: listing.id,
      listingPrice: listing.listingPrice,
      mileage: listing.mileage,
      model: listing.model,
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
      mpg: listing.mpg,
      condition: listing.condition,
      features: [
        ...listing.exteriorFeatures,
        ...listing.interiorFeatures,
        ...listing.technologyFeatures,
        ...listing.safetyFeatures,
        ...listing.otherFeatures,
      ],
      // ✅ Add user data for Messenger integration
      user: listing.user ? {
        facebookPageId: listing.user.facebookPageId,
        name: listing.user.name,
        phone: listing.user.phone,
      } : null,
    }));
  } catch (err) {
    console.error("Error in getAllListings:", err);
    return [];
  } finally {
    await prisma.$disconnect();
  }
}

export async function getIndividualListing({ id }: { id: string }) {
  try {
    // ✅ Updated with include for user data
    const listing: any = await prisma.carListing.findUnique({
      where: {
        id: parseInt(id),
        status: "published",
      },
      include: {
        user: {
          select: {
            facebookPageId: true,
            name: true,
            phone: true,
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

    // Transform the data to match the expected format
    const transformedListing = {
      id: listing.id,
      listingPrice: listing.listingPrice,
      otdPrice: listing.otdPrice,
      mileage: listing.mileage,
      model: listing.model,
      year: listing.year,

      // Vehicle details
      make: listing.make,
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
      condition: listing.condition || "Used",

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
      thumbnail: listing.images[0] || "/placeholder.jpg",

      // Dealer information - ✅ Use user data if available
      dealerName: listing.user?.name || listing.dealerName || "Authorized Dealer",
      dealerPhone: listing.user?.phone || listing.dealerPhone || "(555) 123-4567",
      dealerEmail: listing.dealerEmail || "contact@dealer.com",
      dealerAddress: listing.dealerAddress || "123 Auto Lane, City, State 12345",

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

      // ✅ Add user data for Messenger integration
      user: listing.user ? {
        facebookPageId: listing.user.facebookPageId,
        name: listing.user.name,
        phone: listing.user.phone,
      } : null,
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
