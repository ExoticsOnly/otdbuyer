import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { format, eachDayOfInterval, subDays } from "date-fns";

export async function GET(
    req: NextRequest,
    { params }: { params: { id: string } }
) {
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

        const listingId = parseInt(params.id);

        // Get listing details
        const listing = await prisma.carListing.findUnique({
            where: { id: listingId },
            include: {
                priceHistory: {
                    orderBy: { changedAt: "asc" },
                },
                Leads: {
                    select: {
                        id: true,
                        createdAt: true,
                        name: true,
                        status: true,
                        phone: true,
                        email: true,
                    },
                    orderBy: { createdAt: "desc" },
                },
                sale: true,
            },
        });

        // ✅ Check if listing belongs to user (company or individual)
        if (!listing) {
            return NextResponse.json({ error: "Listing not found" }, { status: 404 });
        }

        const belongsToUser = user?.companyId
            ? listing.companyId === user.companyId
            : listing.userId === id;

        if (!belongsToUser) {
            return NextResponse.json({ error: "Listing not found" }, { status: 404 });
        }

        // Get views over time (last 30 days)
        const thirtyDaysAgo = subDays(new Date(), 30);
        const days = eachDayOfInterval({ start: thirtyDaysAgo, end: new Date() });

        const viewsByDay: any = {};
        days.forEach(day => {
            viewsByDay[format(day, "yyyy-MM-dd")] = 0;
        });

        const views = await prisma.listingView.findMany({
            where: {
                listingId,
                viewedAt: { gte: thirtyDaysAgo },
            },
        });

        views.forEach(view => {
            const key = format(new Date(view.viewedAt), "yyyy-MM-dd");
            if (viewsByDay[key] !== undefined) {
                viewsByDay[key]++;
            }
        });

        const viewsOverTime = Object.entries(viewsByDay).map(([date, count]) => ({
            date,
            views: count,
        }));

        // ✅ Get similar vehicles for comparison (exclude own listings)
        const notClause = user?.companyId
            ? { companyId: user.companyId }
            : { userId: id };

        const similarVehicles = await prisma.carListing.findMany({
            where: {
                make: listing.make,
                model: listing.model,
                year: { gte: (listing.year || 0) - 2, lte: (listing.year || 0) + 2 },
                status: { in: ["published", "sold"] },
                NOT: notClause,  // ✅ Exclude based on user type
            },
            select: {
                listingPrice: true,
                dateAdded: true,
                status: true,
                leadCount: true,
                sale: {
                    select: {
                        soldAt: true,
                        salePrice: true,
                    },
                },
            },
            take: 20,
        });

        const avgMarketPrice = similarVehicles.length > 0
            ? similarVehicles.reduce((sum, v) => sum + (v.listingPrice || 0), 0) / similarVehicles.length
            : listing.listingPrice || 0;

        // Calculate daysListed for sold vehicles
        const soldVehiclesWithDays = similarVehicles
            .filter(v => v.status === "sold" && v.sale)
            .map(v => {
                const endDate = v.sale!.soldAt;
                const daysListed = Math.floor(
                    (endDate.getTime() - v.dateAdded.getTime()) / (1000 * 60 * 60 * 24)
                );
                return daysListed;
            });

        const avgMarketDays = soldVehiclesWithDays.length > 0
            ? Math.round(
                soldVehiclesWithDays.reduce((sum, days) => sum + days, 0) / soldVehiclesWithDays.length
            )
            : 0;

        // Calculate daysOnMarket for current listing
        const endDate = listing.status === "sold" && listing.sale
            ? listing.sale.soldAt
            : new Date();

        const daysOnMarket = Math.floor(
            (endDate.getTime() - listing.dateAdded.getTime()) / (1000 * 60 * 60 * 24)
        );

        // ✅ Calculate engagement rate
        const engagementRate = listing.viewCount > 0
            ? Number(((listing.Leads.length / listing.viewCount) * 100).toFixed(1))
            : 0;

        // ✅ Calculate views per day
        const viewsPerDay = daysOnMarket > 0
            ? Number((listing.viewCount / daysOnMarket).toFixed(1))
            : 0;

        // ✅ Lead status breakdown
        const leadsByStatus = listing.Leads.reduce((acc: any, lead) => {
            const status = lead.status || "new";
            acc[status] = (acc[status] || 0) + 1;
            return acc;
        }, {});

        // ✅ Performance score (0-100)
        const performanceScore = Math.min(100, Math.round(
            (listing.viewCount * 0.3) +
            (listing.Leads.length * 5) +
            (engagementRate * 2) -
            (daysOnMarket * 0.2)
        ));

        return NextResponse.json({
            listing: {
                id: listing.id,
                vehicle: `${listing.year} ${listing.make} ${listing.model}`,
                status: listing.status,
                daysOnMarket,
                currentPrice: listing.listingPrice,
                views: listing.viewCount,
                leads: listing.Leads.length,
                sold: !!listing.sale,
                salePrice: listing.sale?.salePrice,
                soldAt: listing.sale?.soldAt,
                engagementRate,
                viewsPerDay,
                performanceScore,
            },
            viewsOverTime,
            priceHistory: listing.priceHistory.map(ph => ({
                date: format(new Date(ph.changedAt), "yyyy-MM-dd"),
                price: ph.newPrice,
                oldPrice: ph.oldPrice,
                change: ph.newPrice - ph.oldPrice,
                changePercent: ph.oldPrice > 0
                    ? Number((((ph.newPrice - ph.oldPrice) / ph.oldPrice) * 100).toFixed(1))
                    : 0,
                reason: ph.reason,
            })),
            leadsGenerated: listing.Leads.map(lead => ({
                id: lead.id,
                date: format(new Date(lead.createdAt), "yyyy-MM-dd"),
                name: lead.name,
                status: lead.status,
                phone: lead.phone,
                email: lead.email,
            })),
            leadsByStatus: Object.entries(leadsByStatus).map(([status, count]) => ({
                status,
                count,
            })),
            marketComparison: {
                yourPrice: listing.listingPrice || 0,
                marketAvg: Math.round(avgMarketPrice),
                difference: Math.round((listing.listingPrice || 0) - avgMarketPrice),
                differencePercent: avgMarketPrice > 0
                    ? Number((((listing.listingPrice || 0) - avgMarketPrice) / avgMarketPrice * 100).toFixed(1))
                    : 0,
                yourDaysOnMarket: daysOnMarket,
                marketAvgDays: avgMarketDays,
                competitiveness:
                    avgMarketPrice === 0 ? "Unknown" :
                        (listing.listingPrice || 0) > avgMarketPrice * 1.05 ? "Above Market" :
                            (listing.listingPrice || 0) < avgMarketPrice * 0.95 ? "Below Market" :
                                "At Market",
                similarVehicleCount: similarVehicles.length,
            },
            recommendations: generateRecommendations(listing, {
                daysOnMarket,
                engagementRate,
                avgMarketPrice,
                avgMarketDays,
            }),
        });
    } catch (error: any) {
        console.error("Vehicle analytics error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch vehicle analytics" },
            { status: 500 }
        );
    }
}

// ✅ Helper function to generate recommendations
function generateRecommendations(listing: any, metrics: any) {
    const recommendations = [];

    // Price recommendation
    if (listing.listingPrice && metrics.avgMarketPrice > 0) {
        const priceDiff = ((listing.listingPrice - metrics.avgMarketPrice) / metrics.avgMarketPrice) * 100;

        if (priceDiff > 10) {
            recommendations.push({
                type: "pricing",
                priority: "high",
                message: `Your price is ${priceDiff.toFixed(1)}% above market average. Consider reducing by $${Math.round((listing.listingPrice - metrics.avgMarketPrice) * 0.5)}.`,
            });
        } else if (priceDiff < -10) {
            recommendations.push({
                type: "pricing",
                priority: "medium",
                message: `Your price is ${Math.abs(priceDiff).toFixed(1)}% below market average. You may be leaving money on the table.`,
            });
        }
    }

    // Days on market recommendation
    if (metrics.daysOnMarket > 60) {
        recommendations.push({
            type: "urgency",
            priority: "high",
            message: `This listing has been active for ${metrics.daysOnMarket} days. Consider refreshing photos, updating description, or adjusting price.`,
        });
    }

    // Engagement recommendation
    if (metrics.engagementRate < 2 && listing.viewCount > 20) {
        recommendations.push({
            type: "engagement",
            priority: "medium",
            message: `Low lead conversion rate (${metrics.engagementRate}%). Consider improving listing details or adding more photos.`,
        });
    }

    // Low views recommendation
    if (metrics.daysOnMarket > 14 && listing.viewCount < 10) {
        recommendations.push({
            type: "visibility",
            priority: "high",
            message: "Low view count. Consider promoting this listing or improving SEO keywords.",
        });
    }

    return recommendations;
}
