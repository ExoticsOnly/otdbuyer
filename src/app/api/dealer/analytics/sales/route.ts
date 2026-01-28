import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { subDays, format, eachDayOfInterval, eachMonthOfInterval } from "date-fns";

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

    const { searchParams } = new URL(req.url);
    const period = parseInt(searchParams.get("period") || "30");
    const groupBy = searchParams.get("groupBy") || "day";

    const startDate = subDays(new Date(), period);

    // ✅ Get all sales in period (using flexible where clause)
    const sales = await prisma.listingSale.findMany({
      where: {
        listing: baseWhere,  // ✅ Use flexible where clause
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
            dateAdded: true,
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

    // Revenue by category (bodyType)
    const revenueByBodyType: any = {};
    
    sales.forEach(sale => {
      const bodyType = sale.listing.bodyType || "Unknown";
      
      if (!revenueByBodyType[bodyType]) {
        revenueByBodyType[bodyType] = { revenue: 0, count: 0 };
      }
      
      revenueByBodyType[bodyType].revenue += sale.salePrice;
      revenueByBodyType[bodyType].count += 1;
    });

    // ✅ Revenue by make
    const revenueByMake: any = {};
    
    sales.forEach(sale => {
      const make = sale.listing.make || "Unknown";
      
      if (!revenueByMake[make]) {
        revenueByMake[make] = { revenue: 0, count: 0 };
      }
      
      revenueByMake[make].revenue += sale.salePrice;
      revenueByMake[make].count += 1;
    });

    // Calculate pricing metrics
    const avgListPrice = sales.length > 0
      ? Math.round(sales.reduce((sum, s) => sum + (s.listing.listingPrice || 0), 0) / sales.length)
      : 0;
      
    const avgSalePrice = sales.length > 0
      ? Math.round(sales.reduce((sum, s) => sum + s.salePrice, 0) / sales.length)
      : 0;
      
    const totalDiscount = sales.reduce((sum, s) => sum + (s.discount || 0), 0);
    const avgDiscount = sales.length > 0 ? totalDiscount / sales.length : 0;

    // ✅ Calculate average days to sell
    const daysToSell = sales.map(sale => {
      const days = Math.floor(
        (new Date(sale.soldAt).getTime() - sale.listing.dateAdded.getTime()) / 
        (1000 * 60 * 60 * 24)
      );
      return days;
    });

    const avgDaysToSell = daysToSell.length > 0
      ? Math.round(daysToSell.reduce((sum, days) => sum + days, 0) / daysToSell.length)
      : 0;

    // List vs Sale price comparison
    const priceComparison = sales.map(sale => {
      const daysListed = Math.floor(
        (new Date(sale.soldAt).getTime() - sale.listing.dateAdded.getTime()) / 
        (1000 * 60 * 60 * 24)
      );

      return {
        id: sale.id,
        listPrice: sale.listing.listingPrice || 0,
        salePrice: sale.salePrice,
        discount: sale.discount || 0,
        discountPercent: sale.listing.listingPrice 
          ? Number((((sale.discount || 0) / sale.listing.listingPrice) * 100).toFixed(1))
          : 0,
        vehicle: `${sale.listing.year} ${sale.listing.make} ${sale.listing.model}`,
        daysListed,
        soldAt: sale.soldAt,
      };
    });

    // ✅ Top performers (vehicles that sold quickly at good prices)
    const topPerformers = [...priceComparison]
      .sort((a, b) => {
        // Score based on: quick sale + minimal discount
        const scoreA = (60 - a.daysListed) - (a.discountPercent * 2);
        const scoreB = (60 - b.daysListed) - (b.discountPercent * 2);
        return scoreB - scoreA;
      })
      .slice(0, 5);

    // ✅ Calculate profit margin
    const totalRevenue = sales.reduce((sum, s) => sum + s.salePrice, 0);
    const totalListPrice = sales.reduce((sum, s) => sum + (s.listing.listingPrice || 0), 0);
    const profitMargin = totalListPrice > 0 
      ? Number((((totalRevenue - totalDiscount) / totalListPrice) * 100).toFixed(1))
      : 0;

    return NextResponse.json({
      salesOverTime: Object.values(salesByPeriod),
      revenueByCategory: Object.entries(revenueByBodyType)
        .map(([category, data]: any) => ({
          category,
          revenue: Math.round(data.revenue),
          count: data.count,
        }))
        .sort((a, b) => b.revenue - a.revenue),
      revenueByMake: Object.entries(revenueByMake)
        .map(([make, data]: any) => ({
          make,
          revenue: Math.round(data.revenue),
          count: data.count,
        }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 10),
      metrics: {
        avgListPrice,
        avgSalePrice,
        avgDiscount: avgListPrice > 0 ? Number(((avgDiscount / avgListPrice) * 100).toFixed(1)) : 0,
        avgDaysToSell,
        totalSales: sales.length,
        totalRevenue: Math.round(totalRevenue),
        totalDiscount: Math.round(totalDiscount),
        profitMargin,
      },
      priceComparison,
      topPerformers,
    });
  } catch (error: any) {
    console.error("Sales analytics error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch sales analytics" },
      { status: 500 }
    );
  }
}
