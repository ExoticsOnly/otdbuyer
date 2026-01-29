// app/api/marketcheck/sync-inventory/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

const MARKETCHECK_API_KEY = process.env.MARKETCHECK_API_KEY || "XDoxJ8tXcrCEr7Dpa7hNpK1RnCtwVRoL";

interface MarketCheckListing {
  id: string;
  vin: string;
  heading: string;
  price: number;
  price_change_percent?: number;
  miles: number;
  msrp?: number;
  data_source: string;
  vdp_url?: string;
  exterior_color?: string;
  interior_color?: string;
  base_int_color?: string;
  base_ext_color?: string;
  dom?: number;
  dom_active?: number;
  dos_active?: number;
  seller_type: string;
  inventory_type: string;
  stock_no?: string;
  last_seen_at?: number;
  first_seen_at?: number;
  ref_price?: number;
  ref_miles?: number;
  in_transit?: boolean;
  financing_options?: any[];
  media?: {
    photo_links?: string[];
    photo_links_cached?: string[];
  };
  build?: {
    year?: number;
    make?: string;
    model?: string;
    trim?: string;
    version?: string;
    body_type?: string;
    vehicle_type?: string;
    transmission?: string;
    drivetrain?: string;
    fuel_type?: string;
    engine?: string;
    engine_size?: number;
    engine_block?: string;
    doors?: number;
    cylinders?: number;
    overall_height?: string;
    overall_width?: string;
    std_seating?: string;
    highway_mpg?: number;
    city_mpg?: number;
    powertrain_type?: string;
  };
}

// Helper function to convert Unix timestamp to Date
function unixToDate(timestamp?: number): Date | undefined {
  return timestamp ? new Date(timestamp * 1000) : undefined;
}

// Helper function to map MarketCheck listing to CarListing
function mapMarketCheckToCarListing(
  listing: MarketCheckListing,
  companyId: number
): any {
  const build = listing.build || {};
  const media = listing.media || {};
  
  return {
    // Basic info
    vin: listing.vin,
    make: build.make,
    model: build.model,
    year: build.year,
    trim: build.trim,
    version: build.version,
    
    // Pricing
    listingPrice: listing.price,
    msrp: listing.msrp,
    priceChangePercent: listing.price_change_percent,
    refPrice: listing.ref_price,
    
    // Mileage
    mileage: listing.miles,
    refMiles: listing.ref_miles,
    
    // Stock and identification
    stockNo: listing.stock_no,
    marketCheckId: listing.id,
    vdpUrl: listing.vdp_url,
    dataSource: listing.data_source,
    
    // Colors
    exteriorColor: listing.exterior_color,
    interiorColor: listing.interior_color,
    baseExtColor: listing.base_ext_color,
    baseIntColor: listing.base_int_color,
    
    // Condition and type
    condition: listing.inventory_type === "new" ? "New" : "Used",
    sellerType: listing.seller_type,
    
    // Days on market
    dom: listing.dom,
    domActive: listing.dom_active,
    dosActive: listing.dos_active,
    
    // Vehicle specs
    bodyType: build.body_type,
    vehicleType: build.vehicle_type,
    transmission: build.transmission,
    driveType: build.drivetrain,
    fuelType: build.fuel_type,
    engine: build.engine,
    engineSize: build.engine_size,
    engineBlock: build.engine_block,
    cylinders: build.cylinders?.toString(),
    doors: build.doors,
    seats: build.std_seating ? parseInt(build.std_seating) : undefined,
    powertrainType: build.powertrain_type,
    
    // MPG
    highwayMpg: build.highway_mpg,
    cityMpg: build.city_mpg,
    mpg: build.highway_mpg && build.city_mpg 
      ? (build.highway_mpg + build.city_mpg) / 2 
      : undefined,
    
    // Dimensions
    overallHeight: build.overall_height ? parseFloat(build.overall_height) : undefined,
    overallWidth: build.overall_width ? parseFloat(build.overall_width) : undefined,
    
    // Images
    images: media.photo_links_cached || media.photo_links || [],
    thumbnail: (media.photo_links_cached && media.photo_links_cached[0]) || 
               (media.photo_links && media.photo_links[0]),
    
    // Timestamps
    lastSeenAt: unixToDate(listing.last_seen_at),
    firstSeenAt: unixToDate(listing.first_seen_at),
    
    // Other
    inTransit: listing.in_transit || false,
    financingOptions: listing.financing_options ? JSON.stringify(listing.financing_options) : undefined,
    
    // Status
    status: "published",
    
    // Company relation
    companyId,
  };
}

export async function POST(req: NextRequest) {
  try {
    const context = await getAuthContext(req);

    if (!context.companyId) {
      return NextResponse.json(
        { message: "No company associated with this user" },
        { status: 404 }
      );
    }

    // Get company details from database
    const company = await prisma.company.findUnique({
      where: { id: context.companyId },
    });

    if (!company) {
      return NextResponse.json(
        { message: "Company not found" },
        { status: 404 }
      );
    }

    // Check if marketCheckDealerId is already saved
    if (!company.marketCheckDealerId) {
      return NextResponse.json(
        { message: "MarketCheck dealer ID not found. Please complete the signup process." },
        { status: 400 }
      );
    }

    const dealerId = company.marketCheckDealerId;
    console.log(`Using saved dealer ID: ${dealerId}`);

    // Update last synced timestamp
    await prisma.company.update({
      where: { id: context.companyId },
      data: { inventoryLastSyncedAt: new Date() },
    });

    // Fetch inventory using dealer ID from database
    let allListings: MarketCheckListing[] = [];
    let start = 0;
    const rows = 1500;
    let hasMore = true;

    while (hasMore) {
      console.log(`Fetching inventory batch: start=${start}, rows=${rows}`);
      
      const inventoryResponse = await fetch(
        `https://api.marketcheck.com/v2/dealerships/inventory?api_key=${MARKETCHECK_API_KEY}&dealer_id=${dealerId}&start=${start}&rows=${rows}&owned=true`
      );

      if (!inventoryResponse.ok) {
        throw new Error(`MarketCheck inventory fetch failed: ${inventoryResponse.statusText}`);
      }

      const inventoryData = await inventoryResponse.json();
      
      if (inventoryData.listings && inventoryData.listings.length > 0) {
        allListings = allListings.concat(inventoryData.listings);
        start += rows;
        
        // Check if there are more listings
        hasMore = inventoryData.listings.length === rows && start < inventoryData.num_found;
      } else {
        hasMore = false;
      }
    }

    console.log(`Total listings fetched: ${allListings.length}`);

    // Save listings to database
    const createdListings = [];
    const errors = [];

    for (const listing of allListings) {
      try {
        // Check if listing already exists
        const existing = await prisma.carListing.findFirst({
          where: {
            companyId: context.companyId,
            OR: [
              { marketCheckId: listing.id },
              { vin: listing.vin, stockNo: listing.stock_no }
            ]
          }
        });

        const listingData = mapMarketCheckToCarListing(listing, context.companyId);

        if (existing) {
          // Update existing listing
          await prisma.carListing.update({
            where: { id: existing.id },
            data: listingData,
          });
          createdListings.push({ action: 'updated', vin: listing.vin });
        } else {
          // Create new listing
          await prisma.carListing.create({
            data: listingData,
          });
          createdListings.push({ action: 'created', vin: listing.vin });
        }
      } catch (error) {
        console.error(`Error processing listing ${listing.vin}:`, error);
        errors.push({
          vin: listing.vin,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    return NextResponse.json({
      success: true,
      dealerId,
      totalFetched: allListings.length,
      processed: createdListings.length,
      errors: errors.length,
      details: {
        created: createdListings.filter(l => l.action === 'created').length,
        updated: createdListings.filter(l => l.action === 'updated').length,
      }
    });

  } catch (error) {
    console.error("MarketCheck sync error:", error);
    return NextResponse.json(
      { 
        message: error instanceof Error ? error.message : "Failed to sync inventory",
        error: String(error)
      },
      { status: 500 }
    );
  }
}
