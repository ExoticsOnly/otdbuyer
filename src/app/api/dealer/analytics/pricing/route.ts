import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { subDays } from "date-fns";

export async function GET(req: NextRequest) {
    try {
        const { id, role } = await getAuthContext(req);

        if (!id || (role !== "DEALER" && role !== "USER")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        // ✅ Get user's company
        const user = await prisma.user.findUnique({
            where: { id },
            select: { companyId: true },
        });

        // ✅ Build where clause - use companyId if available, otherwise userId
        const baseWhere = user?.companyId 
            ? { companyId: user.companyId }
            : { userId: id };

        // ✅ Get timeline from query params
        const { searchParams } = new URL(req.url);
        const period = parseInt(searchParams.get("period") || "30");
        const startDate = subDays(new Date(), period);

        // ✅ Get all active listings (using flexible where clause and timeline)
        const activeListings = await prisma.carListing.findMany({
            where: {
                ...baseWhere,  // ✅ Use flexible where clause
                status: "published",
                dateAdded: { gte: startDate },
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
                dateAdded: true,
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

        // ✅ Get market averages (comparing to sold vehicles from other dealers/users)
        const marketComparisons = await Promise.all(
            activeListings.slice(0, 20).map(async (listing) => {
                // Build NOT clause based on user type
                const notClause = user?.companyId 
                    ? { companyId: user.companyId }
                    : { userId: id };

                // Find similar vehicles that sold recently
                const similarVehicles = await prisma.carListing.findMany({
                    where: {
                        make: listing.make,
                        model: listing.model,
                        year: { gte: (listing.year || 0) - 2, lte: (listing.year || 0) + 2 },
                        status: "sold",
                        NOT: notClause,  // ✅ Exclude own listings
                        sale: {
                            soldAt: { gte: subDays(new Date(), 180) }
                        }
                    },
                    include: {
                        sale: {
                            select: { salePrice: true }
                        }
                    },
                    take: 10,
                });

                const marketAvg = similarVehicles.length > 0
                    ? similarVehicles.reduce((sum, v) => sum + (v.sale?.salePrice || v.listingPrice || 0), 0) / similarVehicles.length
                    : listing.listingPrice || 0;

                const yourPrice = listing.listingPrice || 0;
                const priceDiff = yourPrice - marketAvg;
                const priceDiffPercent = marketAvg > 0 ? (priceDiff / marketAvg) * 100 : 0;

                let competitiveness = "At Market";
                if (priceDiffPercent < -5) competitiveness = "Below Market";
                else if (priceDiffPercent > 5) competitiveness = "Above Market";

                // Calculate days on market
                const daysListed = Math.floor(
                    (Date.now() - listing.dateAdded.getTime()) / (1000 * 60 * 60 * 24)
                );

                return {
                    id: listing.id,
                    vehicle: `${listing.year} ${listing.make} ${listing.model}`,
                    yourPrice,
                    marketAvg: Math.round(marketAvg),
                    priceDiff: Math.round(priceDiff),
                    priceDiffPercent: Number(priceDiffPercent.toFixed(1)),
                    competitiveness,
                    leadCount: listing.leadCount,
                    viewCount: listing.viewCount,
                    daysListed,
                    similarVehicleCount: similarVehicles.length,
                };
            })
        );

        // Pricing insights
        const overpriced = marketComparisons.filter(v => v.competitiveness === "Above Market");
        const competitive = marketComparisons.filter(v => v.competitiveness === "At Market");
        const underpriced = marketComparisons.filter(v => v.competitiveness === "Below Market");

        // ✅ Price optimization suggestions (prioritize by days listed and lead count)
        const suggestions = overpriced
            .sort((a, b) => {
                // Prioritize vehicles with: high days listed, low leads, high price difference
                const scoreA = (a.daysListed * 0.5) - (a.leadCount * 10) + (Math.abs(a.priceDiffPercent) * 2);
                const scoreB = (b.daysListed * 0.5) - (b.leadCount * 10) + (Math.abs(b.priceDiffPercent) * 2);
                return scoreB - scoreA;
            })
            .slice(0, 5)
            .map(vehicle => {
                const suggestedReduction = Math.abs(vehicle.priceDiff) * 0.5; // 50% of the difference
                const estimatedLeadIncrease = 15 + (vehicle.priceDiffPercent * 0.5); // Rough estimate

                return {
                    ...vehicle,
                    suggestedPrice: Math.round(vehicle.yourPrice - suggestedReduction),
                    suggestedReduction: Math.round(suggestedReduction),
                    estimatedLeadIncrease: `+${Math.round(estimatedLeadIncrease)}%`,
                    priority: vehicle.daysListed > 45 ? "High" : vehicle.daysListed > 30 ? "Medium" : "Low",
                };
            });

        // ✅ Price trends over time
        const priceHistory = await prisma.priceChange.findMany({
            where: {
                listing: baseWhere,  // ✅ Use flexible where clause
                changedAt: { gte: startDate },
            },
            orderBy: { changedAt: "desc" },
            take: 10,
            include: {
                listing: {
                    select: {
                        make: true,
                        model: true,
                        year: true,
                    }
                }
            }
        });

        // ✅ Calculate average price by make
        const priceByMake = await prisma.carListing.groupBy({
            by: ["make"],
            where: {
                ...baseWhere,  // ✅ Use flexible where clause
                status: "published",
                dateAdded: { gte: startDate },
            },
            _avg: { listingPrice: true },
            _count: { id: true },
            orderBy: { _count: { id: "desc" } },
            take: 10,
        });

        // ✅ Performance insights
        const highPerformers = marketComparisons
            .filter(v => v.competitiveness === "At Market" && v.leadCount >= 3)
            .sort((a, b) => b.leadCount - a.leadCount)
            .slice(0, 5);

        const lowPerformers = marketComparisons
            .filter(v => v.daysListed > 30 && v.leadCount < 2)
            .sort((a, b) => b.daysListed - a.daysListed)
            .slice(0, 5);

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
                totalAnalyzed: marketComparisons.length,
            },
            suggestions,
            priceHistory: priceHistory.map((ph: any) => ({
                vehicle: `${ph.listing.year} ${ph.listing.make} ${ph.listing.model}`,
                oldPrice: ph.oldPrice,
                newPrice: ph.newPrice,
                change: ph.newPrice - ph.oldPrice,
                changePercent: ph.oldPrice > 0 ? Number((((ph.newPrice - ph.oldPrice) / ph.oldPrice) * 100).toFixed(1)) : 0,
                changedAt: ph.changedAt,
            })),
            priceByMake: priceByMake.map(m => ({
                make: m.make,
                avgPrice: Math.round(m._avg.listingPrice || 0),
                count: m._count.id,
            })),
            performance: {
                highPerformers,
                lowPerformers,
            },
            avgListingPrice: Math.round(
                activeListings.reduce((sum, l) => sum + (l.listingPrice || 0), 0) / (activeListings.length || 1)
            ),
        });
    } catch (error: any) {
        console.error("Pricing analytics error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch pricing analytics" },
            { status: 500 }
        );
    }
}
