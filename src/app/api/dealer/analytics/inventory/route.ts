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

    const { searchParams } = new URL(req.url);
    const period = parseInt(searchParams.get("period") || "30");
    const make = searchParams.get("make");
    const model = searchParams.get("model");
    const year = searchParams.get("year");

    const startDate = subDays(new Date(), period);

    // ✅ Build filter with flexible where clause and timeline
    const where: any = { 
      ...baseWhere,  // ✅ Use flexible where clause
      dateAdded: { gte: startDate }
    };
    if (make) where.make = make;
    if (model) where.model = model;
    if (year) where.year = parseInt(year);

    // ✅ Inventory breakdown (within timeline)
    const inventoryByStatus = await prisma.carListing.groupBy({
      by: ["status"],
      where,
      _count: { id: true },
    });

    // ✅ Get detailed inventory (within timeline)
    const inventory = await prisma.carListing.findMany({
      where,
      select: {
        id: true,
        make: true,
        model: true,
        year: true,
        status: true,
        dateAdded: true,
        listingPrice: true,
        viewCount: true,
        leadCount: true,
        Leads: {
          select: { id: true },
        },
      },
      orderBy: { dateAdded: "desc" },
    });

    // Calculate daysListed for each item
    const inventoryWithDays = inventory.map((item: any) => {
      const daysListed = Math.floor(
        (Date.now() - item.dateAdded.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      return {
        ...item,
        daysListed,
        leadsCount: item.Leads.length,
      };
    });

    // ✅ Fastest and slowest selling (within timeline)
    const soldVehicles = await prisma.carListing.findMany({
      where: {
        ...baseWhere,  // ✅ Use flexible where clause
        status: "sold",
        sale: { soldAt: { gte: startDate } },
      },
      include: {
        sale: true,
      },
    });

    // Calculate daysListed and sort
    const soldWithDays = soldVehicles.map((vehicle: any) => {
      const daysListed = Math.floor(
        (new Date(vehicle.sale!.soldAt).getTime() - vehicle.dateAdded.getTime()) / 
        (1000 * 60 * 60 * 24)
      );
      return { ...vehicle, daysListed };
    }).sort((a: any, b: any) => a.daysListed - b.daysListed);

    const fastestSelling = soldWithDays.slice(0, 5);
    const slowestSelling = soldWithDays.slice(-5).reverse();

    // ✅ Vehicles at risk (from listings in timeline)
    const allActiveListings = await prisma.carListing.findMany({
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
        dateAdded: true,
        listingPrice: true,
        viewCount: true,
        leadCount: true,
      },
    });

    // Filter for at-risk vehicles (45+ days OR low engagement)
    const atRiskVehicles = allActiveListings
      .map((listing: any) => {
        const daysListed = Math.floor(
          (Date.now() - listing.dateAdded.getTime()) / (1000 * 60 * 60 * 24)
        );
        return { ...listing, daysListed };
      })
      .filter((listing: any) => {
        // At risk if: 45+ days OR (30+ days AND low engagement)
        if (listing.daysListed >= 45) return true;
        if (listing.daysListed >= 30 && (listing.viewCount <= 10 || listing.leadCount <= 1)) return true;
        return false;
      })
      .sort((a: any, b: any) => b.daysListed - a.daysListed);

    // ✅ Inventory by make (within timeline)
    const inventoryByMake = await prisma.carListing.groupBy({
      by: ["make"],
      where: { 
        ...baseWhere,  // ✅ Use flexible where clause
        status: "published",
        dateAdded: { gte: startDate }
      },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 10,
    });

    // ✅ Calculate average days on market for sold vehicles
    const avgDaysToSell = soldWithDays.length > 0
      ? Math.round(soldWithDays.reduce((sum: any, v: any) => sum + v.daysListed, 0) / soldWithDays.length)
      : 0;

    // ✅ Group by body type
    const inventoryByBodyType = await prisma.carListing.groupBy({
      by: ["bodyType"],
      where: {
        ...baseWhere,  // ✅ Use flexible where clause
        status: "published",
        dateAdded: { gte: startDate }
      },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
    });

    return NextResponse.json({
      breakdown: inventoryByStatus,
      inventory: inventoryWithDays,
      fastestSelling,
      slowestSelling,
      atRiskVehicles,
      inventoryByMake,
      inventoryByBodyType: inventoryByBodyType.map((item: any) => ({
        bodyType: item.bodyType || "Unknown",
        count: item._count.id,
      })),
      metrics: {
        totalInventory: inventory.length,
        avgDaysToSell,
        atRiskCount: atRiskVehicles.length,
      },
    });
  } catch (error: any) {
    console.error("Inventory analytics error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch inventory analytics" },
      { status: 500 }
    );
  }
}
