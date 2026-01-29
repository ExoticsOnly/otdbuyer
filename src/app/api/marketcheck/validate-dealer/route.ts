// app/api/marketcheck/validate-dealer/route.ts
import { NextRequest, NextResponse } from "next/server";

const MARKETCHECK_API_KEY = process.env.MARKETCHECK_API_KEY;

// Helper function to normalize URL
function normalizeUrl(url: string): string {
  return url
    .replace(/^https?:\/\//, '') // Remove protocol
    .replace(/^www\./, '')        // Remove www
    .replace(/\/$/, '')           // Remove trailing slash
    .toLowerCase();
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const url = searchParams.get('url');

    if (!url) {
      return NextResponse.json(
        { message: "URL parameter is required" },
        { status: 400 }
      );
    }

    // Normalize the URL
    const normalizedUrl = normalizeUrl(url);

    console.log(`Validating dealer URL: ${normalizedUrl}`);
    
    // Call MarketCheck API to find dealer
    const dealerSearchResponse = await fetch(
      `https://api.marketcheck.com/v2/dealers/car?api_key=${MARKETCHECK_API_KEY}&inventory_url=${encodeURIComponent(normalizedUrl)}`
    );

    if (!dealerSearchResponse.ok) {
      throw new Error(`MarketCheck dealer search failed: ${dealerSearchResponse.statusText}`);
    }

    const dealerData = await dealerSearchResponse.json();

    if (dealerData.num_found === 0 || !dealerData.dealers || dealerData.dealers.length === 0) {
      return NextResponse.json(
        { 
          message: "Dealer not found in database. Please check your URL or contact support to add your dealership.",
          url: normalizedUrl 
        },
        { status: 404 }
      );
    }

    const dealer = dealerData.dealers[0];
    
    return NextResponse.json({
      success: true,
      dealerId: dealer.id.toString(),
      dealerName: dealer.seller_name,
      dealerInfo: {
        city: dealer.city,
        state: dealer.state,
        listingCount: dealer.listing_count
      }
    });

  } catch (error) {
    console.error("Dealer validation error:", error);
    return NextResponse.json(
      { 
        message: error instanceof Error ? error.message : "Failed to validate dealer",
        error: String(error)
      },
      { status: 500 }
    );
  }
}
