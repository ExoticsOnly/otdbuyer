import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { subDays, format, eachDayOfInterval, eachMonthOfInterval } from "date-fns";

export async function GET(req: NextRequest) {
  try {
    const { id, role } = await getAuthContext(req);
    
    if (!id || role !== "DEALER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const period = parseInt(searchParams.get("period") || "30");
    const groupBy = searchParams.get("groupBy") || "day";

    const startDate = subDays(new Date(), period);

    // Get all sales in period
    const sales = await prisma.listingSale.findMany({
      where: {
        listing: { userId: id },
        soldAt: { gte: startDate },
      },
      include: {
        listing: {
          select: {
            id: true,
            make: true,
            model: true,
            year: true,
            bodyType: true,
            listingPrice: true,
          },
        },
      },
      orderBy: { soldAt: "asc" },
    });

    // Group sales by time period
    const salesByPeriod: any = {};
    
    if (groupBy === "day") {
      const days = eachDayOfInterval({ start: startDate, end: new Date() });
      days.forEach(day => {
        const key = format(day, "yyyy-MM-dd");
        salesByPeriod[key] = { count: 0, revenue: 0, date: key };
      });
      
      sales.forEach(sale => {
        const key = format(new Date(sale.soldAt), "yyyy-MM-dd");
        if (salesByPeriod[key]) {
          salesByPeriod[key].count += 1;
          salesByPeriod[key].revenue += sale.salePrice;
        }
      });
    } else if (groupBy === "month") {
      const months = eachMonthOfInterval({ start: startDate, end: new Date() });
      months.forEach(month => {
        const key = format(month, "yyyy-MM");
        salesByPeriod[key] = { count: 0, revenue: 0, date: key };
      });
      
      sales.forEach(sale => {
        const key = format(new Date(sale.soldAt), "yyyy-MM");
        if (salesByPeriod[key]) {
          salesByPeriod[key].count += 1;
          salesByPeriod[key].revenue += sale.salePrice;
        }
      });
    }

    // Revenue by category (bodyType) - FIXED: Process from sales array
    const revenueByBodyType: any = {};
    
    sales.forEach(sale => {
      const bodyType = sale.listing.bodyType || "Unknown";
      
      if (!revenueByBodyType[bodyType]) {
        revenueByBodyType[bodyType] = { revenue: 0, count: 0 };
      }
      
      revenueByBodyType[bodyType].revenue += sale.salePrice;
      revenueByBodyType[bodyType].count += 1;
    });

    // Calculate pricing metrics
    const avgListPrice = sales.length > 0
      ? sales.reduce((sum, s) => sum + (s.listing.listingPrice || 0), 0) / sales.length
      : 0;
      
    const avgSalePrice = sales.length > 0
      ? sales.reduce((sum, s) => sum + s.salePrice, 0) / sales.length
      : 0;
      
    const avgDiscount = sales.length > 0
      ? sales.reduce((sum, s) => sum + (s.discount || 0), 0) / sales.length
      : 0;

    // List vs Sale price comparison
    const priceComparison = sales.map(sale => ({
      id: sale.id,
      listPrice: sale.listing.listingPrice || 0,
      salePrice: sale.salePrice,
      discount: sale.discount || 0,
      vehicle: `${sale.listing.year} ${sale.listing.make} ${sale.listing.model}`,
    }));

    return NextResponse.json({
      salesOverTime: Object.values(salesByPeriod),
      revenueByCategory: Object.entries(revenueByBodyType).map(([category, data]: any) => ({
        category,
        revenue: data.revenue,
        count: data.count,
      })),
      metrics: {
        avgListPrice,
        avgSalePrice,
        avgDiscount: avgListPrice > 0 ? (avgDiscount / avgListPrice) * 100 : 0,
        totalSales: sales.length,
        totalRevenue: sales.reduce((sum, s) => sum + s.salePrice, 0),
      },
      priceComparison,
    });
  } catch (error: any) {
    console.error("Sales analytics error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch sales analytics" },
      { status: 500 }
    );
  }
}
