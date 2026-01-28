import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getAuthContext } from "@/lib/auth";
import { subDays } from "date-fns";

export async function GET(req: NextRequest) {
  try {
    const { id, role } = await getAuthContext(req);
    
    if (!id || role !== "DEALER") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const period = parseInt(searchParams.get("period") || "30");
    const make = searchParams.get("make");
    const model = searchParams.get("model");
    const year = searchParams.get("year");

    const startDate = subDays(new Date(), period);

    // Build filter
    const where: any = { userId: id };
    if (make) where.make = make;
    if (model) where.model = model;
    if (year) where.year = parseInt(year);

    // Inventory breakdown
    const inventoryByStatus = await prisma.carListing.groupBy({
      by: ["status"],
      where,
      _count: { id: true },
    });

    // Get detailed inventory with calculated daysListed
    const inventory = await prisma.carListing.findMany({
      where,
      select: {
        id: true,
        make: true,
        model: true,
        year: true,
        status: true,
        dateAdded: true, // Changed: get dateAdded instead of daysListed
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
    const inventoryWithDays = inventory.map(item => {
      const daysListed = Math.floor(
        (Date.now() - item.dateAdded.getTime()) / (1000 * 60 * 60 * 24)
      );
      
      return {
        ...item,
        daysListed,
        leadsCount: item.Leads.length,
      };
    });

    // Fastest and slowest selling - need to calculate daysListed
    const soldVehicles = await prisma.carListing.findMany({
      where: {
        userId: id,
        status: "sold",
        sale: { soldAt: { gte: startDate } },
      },
      include: {
        sale: true,
      },
    });

    // Calculate daysListed and sort
    const soldWithDays = soldVehicles.map(vehicle => {
      const daysListed = Math.floor(
        (new Date(vehicle.sale!.soldAt).getTime() - vehicle.dateAdded.getTime()) / 
        (1000 * 60 * 60 * 24)
      );
      return { ...vehicle, daysListed };
    }).sort((a, b) => a.daysListed - b.daysListed);

    const fastestSelling = soldWithDays.slice(0, 5);
    const slowestSelling = soldWithDays.slice(-5).reverse();

    // Vehicles at risk - calculate daysListed on-the-fly
    const allActiveListings = await prisma.carListing.findMany({
      where: {
        userId: id,
        status: "published",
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

    // Filter for at-risk vehicles (45+ days, low engagement)
    const atRiskVehicles = allActiveListings
      .map(listing => {
        const daysListed = Math.floor(
          (Date.now() - listing.dateAdded.getTime()) / (1000 * 60 * 60 * 24)
        );
        return { ...listing, daysListed };
      })
      .filter(listing => 
        listing.daysListed >= 45 && 
        (listing.viewCount <= 10 || listing.leadCount <= 1)
      )
      .sort((a, b) => b.daysListed - a.daysListed);

    // Inventory by make/model
    const inventoryByMake = await prisma.carListing.groupBy({
      by: ["make"],
      where: { userId: id, status: "published" },
      _count: { id: true },
      orderBy: { _count: { id: "desc" } },
      take: 10,
    });

    return NextResponse.json({
      breakdown: inventoryByStatus,
      inventory: inventoryWithDays,
      fastestSelling,
      slowestSelling,
      atRiskVehicles,
      inventoryByMake,
    });
  } catch (error: any) {
    console.error("Inventory analytics error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch inventory analytics" },
      { status: 500 }
    );
  }
}
