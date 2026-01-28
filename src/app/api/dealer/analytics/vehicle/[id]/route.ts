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

        if (!id || role !== "DEALER") {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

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
                    },
                },
                sale: true,
            },
        });

        if (!listing || listing.userId !== id) {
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

        // Get similar vehicles for comparison
        const similarVehicles = await prisma.carListing.findMany({
            where: {
                make: listing.make,
                model: listing.model,
                year: { gte: (listing.year || 0) - 2, lte: (listing.year || 0) + 2 },
                status: { in: ["published", "sold"] },
                NOT: { id: listingId },
            },
            select: {
                listingPrice: true,
                dateAdded: true,  // ✅ Changed: Get dateAdded instead of daysListed
                status: true,
                leadCount: true,
                sale: {           // ✅ Added: Need soldAt date for sold vehicles
                    select: {
                        soldAt: true,
                    },
                },
            },
            take: 20,
        });

        const avgMarketPrice = similarVehicles.length > 0
            ? similarVehicles.reduce((sum, v) => sum + (v.listingPrice || 0), 0) / similarVehicles.length
            : listing.listingPrice || 0;

        // ✅ Fixed: Calculate daysListed for sold vehicles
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

        // ✅ Calculate daysOnMarket for current listing
        const daysOnMarket = Math.floor(
            (Date.now() - listing.dateAdded.getTime()) / (1000 * 60 * 60 * 24)
        );

        return NextResponse.json({
            listing: {
                id: listing.id,
                vehicle: `${listing.year} ${listing.make} ${listing.model}`,
                status: listing.status,
                daysOnMarket, // ✅ Calculated dynamically
                currentPrice: listing.listingPrice,
                views: listing.viewCount,
                leads: listing.Leads.length,
                sold: !!listing.sale,
            },
            viewsOverTime,
            priceHistory: listing.priceHistory.map(ph => ({
                date: format(new Date(ph.changedAt), "yyyy-MM-dd"),
                price: ph.newPrice,
                oldPrice: ph.oldPrice,
            })),
            leadsGenerated: listing.Leads.map(lead => ({
                id: lead.id,
                date: format(new Date(lead.createdAt), "yyyy-MM-dd"),
                name: lead.name,
                status: lead.status,
            })),
            marketComparison: {
                yourPrice: listing.listingPrice || 0,
                marketAvg: Math.round(avgMarketPrice),
                difference: Math.round((listing.listingPrice || 0) - avgMarketPrice),
                differencePercent: avgMarketPrice > 0
                    ? (((listing.listingPrice || 0) - avgMarketPrice) / avgMarketPrice * 100).toFixed(1)
                    : "0.0",
                yourDaysOnMarket: daysOnMarket, // ✅ Fixed: Use calculated value
                marketAvgDays: avgMarketDays,   // ✅ Fixed: Calculated from dateAdded
            },
        });
    } catch (error: any) {
        console.error("Vehicle analytics error:", error);
        return NextResponse.json(
            { error: error.message || "Failed to fetch vehicle analytics" },
            { status: 500 }
        );
    }
}
