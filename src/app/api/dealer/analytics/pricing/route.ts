import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";

export async function GET(req: NextRequest) {
    try {
        const { id, role } = await getAuthContext(req);

        if (!id || role !== "DEALER") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // Get all active listings
        const activeListings = await prisma.carListing.findMany({
            where: {
                userId: id,
                status: "published",
            },
            select: {
                id: true,
                make: true,
                model: true,
                year: true,
                listingPrice: true,
                mileage: true,
                leadCount: true,
                viewCount: true,
                dateAdded: true, // Add this to calculate daysListed if needed
            },
        });

        // Price distribution
        const priceRanges = {
            "0-10k": 0,
            "10k-20k": 0,
            "20k-30k": 0,
            "30k-50k": 0,
            "50k+": 0,
        };

        activeListings.forEach(listing => {
            const price = listing.listingPrice || 0;
            if (price < 10000) priceRanges["0-10k"]++;
            else if (price < 20000) priceRanges["10k-20k"]++;
            else if (price < 30000) priceRanges["20k-30k"]++;
            else if (price < 50000) priceRanges["30k-50k"]++;
            else priceRanges["50k+"]++;
        });

        // Get market averages (simplified - you'd want to fetch from external API or cached data)
        const marketComparisons = await Promise.all(
            activeListings.slice(0, 20).map(async (listing) => {
                // Simulate market comparison
                const similarVehicles = await prisma.carListing.findMany({
                    where: {
                        make: listing.make,
                        model: listing.model,
                        year: { gte: (listing.year || 0) - 2, lte: (listing.year || 0) + 2 },
                        status: "sold",
                        NOT: { userId: id },
                    },
                    select: { listingPrice: true },
                    take: 10,
                });

                const marketAvg = similarVehicles.length > 0
                    ? similarVehicles.reduce((sum, v) => sum + (v.listingPrice || 0), 0) / similarVehicles.length
                    : listing.listingPrice || 0;

                const yourPrice = listing.listingPrice || 0;
                const priceDiff = yourPrice - marketAvg;
                const priceDiffPercent = marketAvg > 0 ? (priceDiff / marketAvg) * 100 : 0;

                let competitiveness = "At Market";
                if (priceDiffPercent < -5) competitiveness = "Below Market";
                else if (priceDiffPercent > 5) competitiveness = "Above Market";

                return {
                    id: listing.id,
                    vehicle: `${listing.year} ${listing.make} ${listing.model}`,
                    yourPrice,
                    marketAvg,
                    priceDiff,
                    priceDiffPercent,
                    competitiveness,
                    leadCount: listing.leadCount,
                    viewCount: listing.viewCount,
                };
            })
        );

        // Pricing insights
        const overpriced = marketComparisons.filter(v => v.competitiveness === "Above Market");
        const competitive = marketComparisons.filter(v => v.competitiveness === "At Market");
        const underpriced = marketComparisons.filter(v => v.competitiveness === "Below Market");

        // Price optimization suggestions
        const suggestions = overpriced.slice(0, 5).map(vehicle => {
            const suggestedReduction = Math.abs(vehicle.priceDiff) * 0.5; // 50% of the difference
            const estimatedLeadIncrease = 15 + (vehicle.priceDiffPercent * 0.5); // Rough estimate

            return {
                ...vehicle,
                suggestedPrice: vehicle.yourPrice - suggestedReduction,
                suggestedReduction,
                estimatedLeadIncrease: `+${Math.round(estimatedLeadIncrease)}%`,
            };
        });

        return NextResponse.json({
            priceDistribution: Object.entries(priceRanges).map(([range, count]) => ({
                range,
                count,
            })),
            marketComparisons,
            insights: {
                overpriced: overpriced.length,
                competitive: competitive.length,
                underpriced: underpriced.length,
            },
            suggestions,
            avgListingPrice: activeListings.reduce((sum, l) => sum + (l.listingPrice || 0), 0) / (activeListings.length || 1),
        });
    } catch (error: any) {
        console.error("Pricing analytics error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch pricing analytics" },
            { status: 500 }
        );
    }
}
