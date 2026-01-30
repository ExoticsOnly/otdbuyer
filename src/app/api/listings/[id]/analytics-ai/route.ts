// app/api/listings/[id]/analytics-ai/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import {
  getVINHistory,
  getMarketDaysSupply,
  getMarketCheckPrice,
  calculateDepreciationCurve,
  calculateMaintenanceCurve,
} from "@/lib/marketcheck/service";

type Condition = "excellent" | "good" | "fair";

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function isValidZip(zip?: string | null) {
  return !!zip && /^\d{5}$/.test(zip);
}

function makeIsLuxury(make?: string | null) {
  const m = (make || "").toLowerCase();
  const luxuryBrands = [
    "mercedes", "bmw", "audi", "porsche", "lexus", "acura", "infiniti",
    "genesis", "jaguar", "rolls-royce", "bentley", "aston martin",
    "mclaren", "ferrari", "lamborghini", "maserati", "cadillac",
    "lincoln", "volvo", "land rover",
  ];
  return luxuryBrands.some((x) => m.includes(x));
}

function annualMaintenanceCostUS(make?: string | null, bodyType?: string | null): number {
  const bt = (bodyType || "").toLowerCase();
  const isTruck = bt.includes("truck");
  const isSuv = bt.includes("suv") || bt.includes("crossover");
  const m = (make || "").toLowerCase();

  if (m.includes("bentley")) return 3640;
  if (m.includes("land rover")) return 1807;
  if (m.includes("jaguar")) return 1562;
  if (m.includes("bmw")) return 1602;
  if (m.includes("mercedes")) return 1294;
  if (m.includes("audi")) return 1150;
  if (m.includes("porsche")) return 1400;
  if (m.includes("lexus")) return 713;

  const isLux = makeIsLuxury(make);
  if (isLux && isSuv) return 1200;
  if (isLux && isTruck) return 1100;
  if (isLux) return 1100;
  if (isSuv) return 650;
  if (isTruck) return 750;
  return 500;
}

function conditionMultiplier(condition: Condition) {
  if (condition === "excellent") return 0.85;
  if (condition === "fair") return 1.25;
  return 1.0;
}

function annualMilesMultiplier(annualMiles: number) {
  if (annualMiles <= 7500) return 0.8;
  if (annualMiles <= 12000) return 1.0;
  if (annualMiles <= 15000) return 1.15;
  if (annualMiles <= 20000) return 1.35;
  return 1.55;
}

function annualFuelCostUS(mpg?: number | null, annualMiles: number = 12000): number {
  const usAvgGasPrice2026 = 2.92;
  const effectiveMpg = Math.max(10, mpg || 20);
  const gallonsNeeded = annualMiles / effectiveMpg;
  return Math.round(gallonsNeeded * usAvgGasPrice2026);
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { searchParams } = new URL(req.url);

  const annualMiles = clamp(Number(searchParams.get("annualMiles") || 12000), 5000, 25000);
  const ownershipYears = clamp(Number(searchParams.get("ownershipYears") || 5), 1, 10);
  const condition = (searchParams.get("condition") || "good") as Condition;
  const zipCode = searchParams.get("zipCode") || undefined;

  const listingId = Number(params.id);
  if (!Number.isFinite(listingId)) {
    return NextResponse.json({ error: "Invalid listing id" }, { status: 400 });
  }

  const listing = await prisma.carListing.findUnique({
    where: { id: listingId },
    select: {
      id: true,
      vin: true,
      listingPrice: true,
      otdPrice: true,
      make: true,
      model: true,
      year: true,
      trim: true,
      bodyType: true,
      mileage: true,
      mpg: true,
      zipcode: true,
      status: true,
    },
  });

  if (!listing) {
    return NextResponse.json({ error: "Listing not found" }, { status: 404 });
  }

  const listingPrice = Number(listing.listingPrice || 0);
  const effectiveZip = (isValidZip(zipCode) && zipCode) || (isValidZip(listing.zipcode) && listing.zipcode) || null;
  const nowYear = new Date().getFullYear();
  const vehicleAge = listing.year ? clamp(nowYear - listing.year, 0, 30) : 5;

  console.log('Analytics request:', {
    listingId,
    vin: listing.vin,
    mileage: listing.mileage,
    zip: effectiveZip,
  });

  // Fetch APIs with proper typing
  const vinHistoryPromise = listing.vin 
    ? getVINHistory(listing.vin) 
    : Promise.resolve(null);

  const marketCheckPricePromise = (listing.vin && listing.mileage && effectiveZip)
    ? getMarketCheckPrice({
        vin: listing.vin,
        miles: listing.mileage,
        dealer_type: 'independent',
        zip: effectiveZip,
      })
    : Promise.resolve(null);

  const marketDaysSupplyPromise = (listing.year && listing.make && listing.model)
    ? getMarketDaysSupply({
        year: listing.year,
        make: listing.make,
        model: listing.model,
        trim: listing.trim || undefined,
      })
    : Promise.resolve(null);

  const [vinHistory, marketCheckPrice, marketDaysSupply] = await Promise.all([
    vinHistoryPromise,
    marketCheckPricePromise,
    marketDaysSupplyPromise,
  ]);

  console.log('API Results:', {
    vinHistory: vinHistory ? `${vinHistory.history.length} records` : 'null',
    marketCheckPrice: marketCheckPrice ? `$${marketCheckPrice.marketcheck_price}` : 'null',
    marketDaysSupply: marketDaysSupply ? `${marketDaysSupply.mds} days` : 'null',
  });

  // Determine market average
  let marketAverage = listingPrice;
  let dataSource = "Listing Price";
  let p25 = listingPrice * 0.90;
  let p75 = listingPrice * 1.10;

  if (marketCheckPrice?.marketcheck_price) {
    marketAverage = marketCheckPrice.marketcheck_price;
    p25 = marketAverage * 0.92;
    p75 = marketAverage * 1.08;
    dataSource = "MarketCheck";
  }

  const percentDiff = ((listingPrice - marketAverage) / marketAverage) * 100;
  const rating: "Great Deal" | "Fair Price" | "Above Market" =
    percentDiff <= -5 ? "Great Deal" : percentDiff >= 5 ? "Above Market" : "Fair Price";

  // Calculate curves
  const depreciationCurve = calculateDepreciationCurve(vinHistory, marketAverage, ownershipYears);
  
  const baseMaintCost = annualMaintenanceCostUS(listing.make, listing.bodyType);
  const adjustedMaintCost = baseMaintCost * annualMilesMultiplier(annualMiles) * conditionMultiplier(condition);
  const maintenanceCurve = calculateMaintenanceCurve(adjustedMaintCost, ownershipYears, vehicleAge);

  const fuelCostPerYear = annualFuelCostUS(listing.mpg, annualMiles);

  // Build chart points
  const points = Array.from({ length: ownershipYears + 1 }, (_, yearIdx) => {
    const depreciation = depreciationCurve[yearIdx] || 0;
    const maintenance = maintenanceCurve[yearIdx] || 0;
    const fuel = Math.round(fuelCostPerYear * yearIdx);
    const totalCost = Math.round(marketAverage - depreciation + maintenance + fuel);

    return {
      year: yearIdx,
      priceTrend: depreciation,
      depreciation,
      maintenance,
      fuel,
      totalCost,
      depreciationLow: Math.round(depreciation * 0.85),
      depreciationHigh: Math.round(depreciation * 1.15),
    };
  });

  const resaleValueAtEnd = points[ownershipYears]?.depreciation ?? 0;
  const totalMaintenance = points[ownershipYears]?.maintenance ?? 0;
  const totalFuel = points[ownershipYears]?.fuel ?? 0;
  const totalCostToOwn = points[ownershipYears]?.totalCost ?? 0;
  const milesDriven = Math.max(1, annualMiles * ownershipYears);
  const costPerMile = totalCostToOwn / milesDriven;

  return NextResponse.json({
    priceOverview: {
      listingPrice,
      marketAverage: Math.round(marketAverage),
      p25: Math.round(p25),
      p75: Math.round(p75),
      rating,
      percentDiff: Number(percentDiff.toFixed(1)),
      dataSource,
      marketDaysSupply: marketDaysSupply?.mds || null,
      hasVINHistory: !!vinHistory && vinHistory.history.length > 0,
      hasHistoricalTrends: false,
      hasSalesData: marketDaysSupply ? marketDaysSupply.total_cars_sold_in_last_45_days > 0 : false,
    },
    summary: {
      resaleValueAtEnd: Math.round(resaleValueAtEnd),
      totalMaintenance: Math.round(totalMaintenance),
      totalFuel: Math.round(totalFuel),
      totalCostToOwn: Math.round(totalCostToOwn),
      costPerMile: Number(costPerMile.toFixed(2)),
    },
    chart: { points },
    marketData: {
      vinHistory: vinHistory
        ? {
            recordCount: vinHistory.history.length,
            priceRange: {
              min: Math.min(...vinHistory.history.map((h) => h.price)),
              max: Math.max(...vinHistory.history.map((h) => h.price)),
            },
            avgDOM: Math.round(
              vinHistory.history.reduce((sum: number, h) => sum + (h.dom || 0), 0) / vinHistory.history.length
            ),
          }
        : null,
      marketDaysSupply: marketDaysSupply,
    },
    meta: {
      annualMiles,
      ownershipYears,
      condition,
      zipCode: effectiveZip || undefined,
      updatedAt: new Date().toISOString(),
      listingId: listing.id,
      vin: listing.vin,
      make: listing.make,
      model: listing.model,
      year: listing.year,
      trim: listing.trim,
      mileage: listing.mileage,
      vehicleAge,
    },
  });
}
