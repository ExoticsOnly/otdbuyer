import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { startOfDay, subDays, subMonths } from "date-fns";

export async function GET(req: NextRequest) {
  try {
    const { id, role } = await getAuthContext(req);
    
    if (!id || role !== "DEALER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const period = searchParams.get("period") || "30";
    const companyId = searchParams.get("companyId");

    const periodDays = parseInt(period);
    const startDate = subDays(new Date(), periodDays);
    const previousStartDate = subDays(startDate, periodDays);

    // Build where clause
    const whereClause: any = {
      userId: id,
      dateAdded: { gte: startDate },
    };
    
    const previousWhereClause: any = {
      userId: id,
      dateAdded: { gte: previousStartDate, lt: startDate },
    };

    if (companyId) {
      whereClause.companyId = parseInt(companyId);
      previousWhereClause.companyId = parseInt(companyId);
    }

    // Current period metrics
    const [
      totalListings,
      activeListings,
      soldListings,
      pendingListings,
      totalLeads,
      totalRevenue,
      previousTotalListings,
      previousSoldListings,
      previousTotalLeads,
      previousRevenue,
    ] = await Promise.all([
      // Current period
      prisma.carListing.count({ where: { userId: id } }),
      prisma.carListing.count({ where: { userId: id, status: "published" } }),
      prisma.carListing.count({ 
        where: { 
          userId: id, 
          status: "sold",
          sale: { soldAt: { gte: startDate } }
        } 
      }),
      prisma.carListing.count({ where: { userId: id, status: "pending" } }),
      prisma.leads.count({ where: { userId: id, createdAt: { gte: startDate } } }),
      prisma.listingSale.aggregate({
        where: { 
          listing: { userId: id },
          soldAt: { gte: startDate }
        },
        _sum: { salePrice: true }
      }),
      
      // Previous period
      prisma.carListing.count({ 
        where: { 
          userId: id,
          dateAdded: { gte: previousStartDate, lt: startDate }
        } 
      }),
      prisma.carListing.count({
        where: {
          userId: id,
          status: "sold",
          sale: { soldAt: { gte: previousStartDate, lt: startDate } }
        }
      }),
      prisma.leads.count({ 
        where: { 
          userId: id, 
          createdAt: { gte: previousStartDate, lt: startDate } 
        } 
      }),
      prisma.listingSale.aggregate({
        where: {
          listing: { userId: id },
          soldAt: { gte: previousStartDate, lt: startDate }
        },
        _sum: { salePrice: true }
      }),
    ]);

    // Calculate avg days on lot manually
    const allListings = await prisma.carListing.findMany({
      where: { userId: id, status: { in: ["published", "sold"] } },
      select: { dateAdded: true, status: true, sale: true },
    });

    const totalDays = allListings.reduce((sum, listing) => {
      const endDate = listing.status === "sold" && listing.sale 
        ? listing.sale.soldAt 
        : new Date();
      const days = Math.floor(
        (endDate.getTime() - listing.dateAdded.getTime()) / (1000 * 60 * 60 * 24)
      );
      return sum + days;
    }, 0);

    const avgDaysOnLot = allListings.length > 0 
      ? Math.round(totalDays / allListings.length) 
      : 0;

    // Calculate conversion rate
    const leadToSaleConversion = totalLeads > 0 
      ? ((soldListings / totalLeads) * 100).toFixed(1)
      : "0.0";

    // Calculate average revenue per vehicle
    const avgRevenuePerVehicle = soldListings > 0
      ? (totalRevenue._sum.salePrice || 0) / soldListings
      : 0;

    // Calculate trends
    const calculateTrend = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    return NextResponse.json({
      kpis: {
        totalListings: {
          value: totalListings,
          trend: calculateTrend(totalListings, previousTotalListings),
        },
        activeListings: {
          value: activeListings,
          trend: 0,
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
