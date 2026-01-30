// app/api/listings/[id]/analytics-ai/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { Groq } from "groq-sdk";
import {
  getVINHistory,
  getHistoricalPriceTrends,
  getPricePrediction,
  getSalesData,
  getMarketCheckPrice,
  calculateDepreciationCurve,
  calculateMaintenanceCurve,
  getMarketDaysSupply,
} from "@/lib/marketcheck/service";

const groq = new Groq();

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

function annualMaintenanceCostUS(
  make?: string | null,
  bodyType?: string | null
): number {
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

  // Fetch comprehensive MarketCheck data
  const [
    vinHistory,
    historicalTrends,
    pricePrediction,
    salesData,
    marketCheckPrice,
    daysSupply,
  ] = await Promise.all([
    listing.vin ? getVINHistory(listing.vin) : null,
    listing.year && listing.make && listing.model
      ? getHistoricalPriceTrends({
          year: listing.year,
          make: listing.make,
          model: listing.model,
          trim: listing.trim || undefined,
        })
      : null,
    listing.vin || (listing.year && listing.make && listing.model)
      ? getPricePrediction({
          vin: listing.vin || undefined,
          year: listing.year || undefined,
          make: listing.make || undefined,
          model: listing.model || undefined,
          trim: listing.trim || undefined,
          miles: listing.mileage || undefined,
        })
      : null,
    listing.year && listing.make && listing.model
      ? getSalesData({
          year: listing.year,
          make: listing.make,
          model: listing.model,
          trim: listing.trim || undefined,
        })
      : null,
    listing.vin || (listing.year && listing.make && listing.model)
      ? getMarketCheckPrice({
          vin: listing.vin || undefined,
          year: listing.year || undefined,
          make: listing.make || undefined,
          model: listing.model || undefined,
          trim: listing.trim || undefined,
          miles: listing.mileage || undefined,
          zip: effectiveZip || undefined,
        })
      : null,
    listing.year && listing.make && listing.model
      ? getMarketDaysSupply({
          year: listing.year,
          make: listing.make,
          model: listing.model,
        })
      : null,
  ]);

  // Determine best market average from available data
  let marketAverage = listingPrice;
  let dataSource = "Internal";
  
  if (marketCheckPrice && marketCheckPrice.price) {
    marketAverage = marketCheckPrice.price;
    dataSource = "MarketCheck Price API";
  } else if (pricePrediction) {
    marketAverage = pricePrediction.predictedPrice;
    dataSource = "MarketCheck Prediction";
  } else if (historicalTrends && historicalTrends.avgPrices.length > 0) {
    marketAverage = historicalTrends.avgPrices[historicalTrends.avgPrices.length - 1];
    dataSource = "MarketCheck Historical";
  }

  const p25 = marketCheckPrice?.price_p25 || marketAverage * 0.92;
  const p75 = marketCheckPrice?.price_p75 || marketAverage * 1.08;
  const percentDiff = ((listingPrice - marketAverage) / marketAverage) * 100;
  const rating: "Great Deal" | "Fair Price" | "Above Market" =
    percentDiff <= -5 ? "Great Deal" : percentDiff >= 5 ? "Above Market" : "Fair Price";

  // Calculate realistic depreciation curve from market data
  const depreciationCurve = calculateDepreciationCurve(
    historicalTrends,
    marketAverage,
    ownershipYears
  );

  // Calculate realistic maintenance curve
  const baseMaintCost = annualMaintenanceCostUS(listing.make, listing.bodyType);
  const adjustedMaintCost = baseMaintCost * annualMilesMultiplier(annualMiles) * conditionMultiplier(condition);
  const maintenanceCurve = calculateMaintenanceCurve(
    adjustedMaintCost,
    ownershipYears,
    vehicleAge,
    salesData
  );

  // Calculate fuel costs
  const fuelCostPerYear = annualFuelCostUS(listing.mpg, annualMiles);

  // Build chart data points
  const points = Array.from({ length: ownershipYears + 1 }, (_, yearIdx) => {
    const depreciation = Math.round(depreciationCurve[yearIdx] || 0);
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
      depreciationLow: Math.round(depreciation * 0.88),
      depreciationHigh: Math.round(depreciation * 1.12),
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
      percentDiff,
      dataSource,
      marketDaysSupply: daysSupply || null,
      hasVINHistory: !!vinHistory,
      hasHistoricalTrends: !!historicalTrends,
      hasSalesData: !!salesData,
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
              min: Math.min(...vinHistory.history.map(h => h.price)),
              max: Math.max(...vinHistory.history.map(h => h.price)),
            },
          }
        : null,
      historicalTrends: historicalTrends
        ? {
            dataPoints: historicalTrends.dates.length,
            avgDepreciationRate:
              historicalTrends.avgPrices.length > 1
                ? ((historicalTrends.avgPrices[0] - historicalTrends.avgPrices[historicalTrends.avgPrices.length - 1]) /
                    historicalTrends.avgPrices[0]) *
                  100
                : 0,
          }
        : null,
      salesData: salesData
        ? {
            avgDaysToSell: salesData.avg_dom || null,
            avgSalePrice: salesData.avg_price || null,
            salesVolume: salesData.count || 0,
          }
        : null,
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
