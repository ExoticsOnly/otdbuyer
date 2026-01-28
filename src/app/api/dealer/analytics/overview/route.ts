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

    // ✅ Get user info
    const user = await prisma.user.findUnique({
      where: { id },
      select: { companyId: true },
    });

    // ✅ Build where clause - use companyId if available, otherwise userId
    const listingWhere = user?.companyId 
      ? { companyId: user.companyId }
      : { userId: id };

    const leadsWhere = user?.companyId
      ? { companyId: user.companyId }
      : { userId: id };

    const { searchParams } = new URL(req.url);
    const period = searchParams.get("period") || "30";

    const periodDays = parseInt(period);
    const startDate = subDays(new Date(), periodDays);
    const previousStartDate = subDays(startDate, periodDays);

    // ✅ CURRENT PERIOD - All metrics filtered by timeline
    const [
      totalListings,
      activeListings,
      soldListings,
      pendingListings,
      totalLeads,
      totalRevenue,
      allListingsInPeriod,
      previousTotalListings,
      previousActiveListings,
      previousSoldListings,
      previousTotalLeads,
      previousRevenue,
    ] = await Promise.all([
      // Current Period Counts
      prisma.carListing.count({ 
        where: { 
          ...listingWhere,  // ✅ Use flexible where clause
          dateAdded: { gte: startDate }
        } 
      }),
      
      prisma.carListing.count({ 
        where: { 
          ...listingWhere,  // ✅ Use flexible where clause
          status: "published",
          dateAdded: { gte: startDate }
        } 
      }),
      
      prisma.carListing.count({ 
        where: { 
          ...listingWhere,  // ✅ Use flexible where clause
          status: "sold",
          sale: { soldAt: { gte: startDate } }
        } 
      }),
      
      prisma.carListing.count({ 
        where: { 
          ...listingWhere,  // ✅ Use flexible where clause
          status: "pending",
          dateAdded: { gte: startDate }
        } 
      }),
      
      prisma.leads.count({ 
        where: { 
          ...leadsWhere,  // ✅ Use flexible where clause
          createdAt: { gte: startDate } 
        } 
      }),
      
      prisma.listingSale.aggregate({
        where: { 
          listing: listingWhere,  // ✅ Use flexible where clause
          soldAt: { gte: startDate }
        },
        _sum: { salePrice: true }
      }),
      
      // Get listings for avg days calculation
      prisma.carListing.findMany({
        where: { 
          ...listingWhere,  // ✅ Use flexible where clause
          dateAdded: { gte: startDate },
          status: { in: ["published", "sold", "pending"] } 
        },
        select: { dateAdded: true, status: true, sale: true },
      }),
      
      // Previous Period Counts
      prisma.carListing.count({ 
        where: { 
          ...listingWhere,  // ✅ Use flexible where clause
          dateAdded: { gte: previousStartDate, lt: startDate }
        } 
      }),
      
      prisma.carListing.count({ 
        where: { 
          ...listingWhere,  // ✅ Use flexible where clause
          status: "published",
          dateAdded: { gte: previousStartDate, lt: startDate }
        } 
      }),
      
      prisma.carListing.count({
        where: {
          ...listingWhere,  // ✅ Use flexible where clause
          status: "sold",
          sale: { soldAt: { gte: previousStartDate, lt: startDate } }
        }
      }),
      
      prisma.leads.count({ 
        where: { 
          ...leadsWhere,  // ✅ Use flexible where clause
          createdAt: { gte: previousStartDate, lt: startDate } 
        } 
      }),
      
      prisma.listingSale.aggregate({
        where: {
          listing: listingWhere,  // ✅ Use flexible where clause
          soldAt: { gte: previousStartDate, lt: startDate }
        },
        _sum: { salePrice: true }
      }),
    ]);

    // Calculate avg days on lot for listings in the period
    const totalDays = allListingsInPeriod.reduce((sum: any, listing: any) => {
      const endDate = listing.status === "sold" && listing.sale 
        ? listing.sale.soldAt 
        : new Date();
      const days = Math.floor(
        (endDate.getTime() - listing.dateAdded.getTime()) / (1000 * 60 * 60 * 24)
      );
      return sum + days;
    }, 0);

    const avgDaysOnLot = allListingsInPeriod.length > 0 
      ? Math.round(totalDays / allListingsInPeriod.length) 
      : 0;

    // Calculate conversion rate
    const leadToSaleConversion = totalLeads > 0 
      ? ((soldListings / totalLeads) * 100).toFixed(1)
      : "0.0";

    // Calculate average revenue per vehicle
    const avgRevenuePerVehicle = soldListings > 0
      ? Math.round((totalRevenue._sum.salePrice || 0) / soldListings)
      : 0;

    // Calculate trends
    const calculateTrend = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Number((((current - previous) / previous) * 100).toFixed(1));
    };

    return NextResponse.json({
      kpis: {
        totalListings: {
          value: totalListings,
          trend: calculateTrend(totalListings, previousTotalListings),
        },
        activeListings: {
          value: activeListings,
          trend: calculateTrend(activeListings, previousActiveListings),
        },
        soldListings: {
          value: soldListings,
          trend: calculateTrend(soldListings, previousSoldListings),
        },
        pendingListings: {
          value: pendingListings,
          trend: 0,
        },
        totalLeads: {
          value: totalLeads,
          trend: calculateTrend(totalLeads, previousTotalLeads),
        },
        leadConversion: {
          value: leadToSaleConversion,
          trend: 0,
        },
        totalRevenue: {
          value: totalRevenue._sum.salePrice || 0,
          trend: calculateTrend(
            totalRevenue._sum.salePrice || 0,
            previousRevenue._sum.salePrice || 0
          ),
        },
        avgRevenuePerVehicle: {
          value: avgRevenuePerVehicle,
          trend: 0,
        },
        avgDaysOnLot: {
          value: avgDaysOnLot,
          trend: 0,
        },
      },
    });
  } catch (error: any) {
    console.error("Analytics overview error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}
