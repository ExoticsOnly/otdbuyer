import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/libs/prismaDb";
import { Prisma } from "@prisma/client";

type Condition = "excellent" | "good" | "fair";

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

function percentile(sorted: number[], p: number) {
  if (sorted.length === 0) return 0;
  const idx = (sorted.length - 1) * p;
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return sorted[lo];
  const w = idx - lo;
  return sorted[lo] * (1 - w) + sorted[hi] * w;
}

function avg(nums: number[]) {
  if (!nums.length) return 0;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

function isValidZip(zip?: string | null) {
  return !!zip && /^\d{5}$/.test(zip);
}

function makeIsLuxury(make?: string | null) {
  const m = (make || "").toLowerCase();
  const luxuryBrands = [
    "mercedes",
    "bmw",
    "audi",
    "porsche",
    "lexus",
    "acura",
    "infiniti",
    "genesis",
    "jaguar",
    "rolls-royce",
    "bentley",
    "aston martin",
    "mclaren",
    "rolls royce",
    "ferrari",
    "lamborghini",
    "maserati",
    "cadillac",
    "lincoln",
    "volvo",
    "polestar",
    "land rover",
    "lotus",
    "pagani",
    "koenigsegg",
  ];
  return luxuryBrands.some((x) => m.includes(x));
}

/**
 * US-based annual maintenance cost base (in USD, 2026)
 * Sources: CarEdge.com, GOBankingRates, SoFi 10-year averages
 */
function annualMaintenanceCostUS(
  make?: string | null,
  bodyType?: string | null
): number {
  const bt = (bodyType || "").toLowerCase();
  const isTruck = bt.includes("truck");
  const isSuv = bt.includes("suv") || bt.includes("crossover");
  const m = (make || "").toLowerCase();

  // Brand-specific US annual maintenance baseline
  if (m.includes("bentley")) return 3640; // ~$36.4k over 10 yrs
  if (m.includes("land rover")) return 1807; // ~$18.1k over 10 yrs
  if (m.includes("jaguar")) return 1562; // ~$15.6k over 10 yrs
  if (m.includes("bmw")) return 1602; // ~$16k over 10 yrs
  if (m.includes("mercedes")) return 1294; // ~$12.9k over 10 yrs
  if (m.includes("audi")) return 1150; // Slightly cheaper than Mercedes
  if (m.includes("porsche")) return 1400; // High-performance tax
  if (m.includes("maserati")) return 2100; // Ultra-luxury
  if (m.includes("ferrari")) return 2500; // Supercar maintenance
  if (m.includes("lamborghini")) return 2400;
  if (m.includes("rolls-royce") || m.includes("rolls royce")) return 3000;
  if (m.includes("mclaren")) return 2200;
  if (m.includes("lexus")) return 713; // ~$7.1k over 10 yrs (most reliable)
  if (m.includes("genesis")) return 763; // ~$7.6k over 10 yrs
  if (m.includes("acura")) return 1000;
  if (m.includes("infiniti")) return 1050;
  if (m.includes("cadillac")) return 950;
  if (m.includes("lincoln")) return 1000;
  if (m.includes("volvo")) return 1100;
  if (m.includes("aston martin")) return 1800;

  // Generic luxury vs. non-luxury
  const isLux = makeIsLuxury(make);
  if (isLux && isSuv) return 1200;
  if (isLux && isTruck) return 1100;
  if (isLux) return 1100;
  if (isSuv) return 650;
  if (isTruck) return 750;
  return 500; // Non-luxury sedan/coupe
}

function conditionMultiplier(condition: Condition) {
  if (condition === "excellent") return 0.85; // Better maintained = lower costs
  if (condition === "fair") return 1.25; // Deferred maintenance increases costs
  return 1.0; // "good"
}

/**
 * US mileage multiplier (2026 average US annual miles ≈ 12-13k)
 */
function annualMilesMultiplier(annualMiles: number) {
  if (annualMiles <= 7500) return 0.8;
  if (annualMiles <= 12000) return 1.0;
  if (annualMiles <= 15000) return 1.15;
  if (annualMiles <= 20000) return 1.35;
  return 1.55; // 20k+ miles/year
}

/**
 * US depreciation rates by vehicle age (based on CarEdge, Motozite 2025-2026 data)
 * Luxury cars depreciate faster than non-luxury in US market
 */
function depreciationRateBaseByAge(vehicleAge: number, isLuxury: boolean) {
  // Year 1: "new car premium" evaporation + registration tax
  if (vehicleAge <= 1) return isLuxury ? 0.2 : 0.15;
  // Year 2-3: Steady decline (luxury drops 10-15% annually)
  if (vehicleAge <= 3) return isLuxury ? 0.12 : 0.09;
  // Year 4-5: Slowdown (luxury ~8-10%)
  if (vehicleAge <= 5) return isLuxury ? 0.095 : 0.07;
  // 6+ years: Stabilization
  return isLuxury ? 0.08 : 0.06;
}

/**
 * US fuel cost projection (2026 EIA/GasBuddy forecast: $2.92-$2.97/gal avg)
 */
function annualFuelCostUS(
  mpg?: number | null,
  annualMiles: number = 12000
): number {
  const usAvgGasPrice2026 = 2.92; // $/gal
  const effectiveMpg = Math.max(10, mpg || 20); // Default 20 mpg if unknown
  const gallonsNeeded = annualMiles / effectiveMpg;
  return Math.round(gallonsNeeded * usAvgGasPrice2026);
}

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { searchParams } = new URL(req.url);

  const annualMiles = clamp(
    Number(searchParams.get("annualMiles") || 12000),
    5000,
    25000
  );
  const ownershipYears = clamp(
    Number(searchParams.get("ownershipYears") || 5),
    1,
    10
  );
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
  const otdPrice = Number(listing.otdPrice || 0);

  const effectiveZip =
    (isValidZip(zipCode) && zipCode) ||
    (isValidZip(listing.zipcode) && listing.zipcode) ||
    null;

  const zipPrefix3 = effectiveZip ? effectiveZip.slice(0, 3) : null;

  const targetMileage = listing.mileage ?? null;
  const mileageMin = targetMileage ? Math.round(targetMileage * 0.75) : null;
  const mileageMax = targetMileage ? Math.round(targetMileage * 1.25) : null;

  async function fetchComps(level: 1 | 2 | 3) {
    const where: Prisma.CarListingWhereInput = {
      status: "published",
      listingPrice: { gt: 0 },
      id: { not: listing?.id },
      ...(listing?.make ? { make: listing.make } : {}),
      ...(listing?.model ? { model: listing.model } : {}),
      ...(typeof listing?.year === "number" ? { year: listing.year } : {}),
    };

    if (level === 1 && listing?.trim) {
      where.trim = listing.trim;
    }

    if (level >= 1 && zipPrefix3) {
      where.zipcode = { startsWith: zipPrefix3 };
    }

    if (
      typeof targetMileage === "number" &&
      typeof mileageMin === "number" &&
      typeof mileageMax === "number"
    ) {
      where.mileage = { gte: mileageMin, lte: mileageMax };
    }

    if (level === 3) {
      delete where.zipcode;
    }
    if (level >= 2) {
      delete where.trim;
    }

    return prisma.carListing.findMany({
      where,
      select: {
        listingPrice: true,
        otdPrice: true,
        mileage: true,
        dateAdded: true,
      },
      orderBy: { dateAdded: "desc" },
      take: 400,
    });
  }

  let comps = await fetchComps(1);
  if (comps.length < 12) comps = await fetchComps(2);
  if (comps.length < 12) comps = await fetchComps(3);

  const compPrices = comps
    .map((c) => Number(c.listingPrice || 0))
    .filter((n) => Number.isFinite(n) && n > 0)
    .sort((a, b) => a - b);

  const marketAverage = compPrices.length ? avg(compPrices) : listingPrice;
  const p25 = compPrices.length
    ? percentile(compPrices, 0.25)
    : listingPrice * 0.95;
  const p75 = compPrices.length
    ? percentile(compPrices, 0.75)
    : listingPrice * 1.05;

  const percentDiff =
    marketAverage > 0
      ? ((listingPrice - marketAverage) / marketAverage) * 100
      : 0;

  const rating =
    percentDiff <= -5
      ? "Great Deal"
      : percentDiff >= 5
        ? "Above Market"
        : "Fair Price";

  const nowYear = new Date().getFullYear();
  const vehicleAge = listing.year
    ? clamp(nowYear - listing.year, 0, 30)
    : 5;

  const isLux = makeIsLuxury(listing.make);
  const depBase = depreciationRateBaseByAge(vehicleAge, isLux);
  const depRate =
    depBase *
    annualMilesMultiplier(annualMiles) *
    conditionMultiplier(condition);

  const maintBase = annualMaintenanceCostUS(listing.make, listing.bodyType);
  const maintRate =
    maintBase *
    annualMilesMultiplier(annualMiles) *
    conditionMultiplier(condition);

  const fuelCostPerYear = annualFuelCostUS(listing.mpg, annualMiles);

  const startValue = marketAverage > 0 ? marketAverage : listingPrice;

  const points = Array.from({ length: 11 }, (_, yearIdx) => {
    const depreciation = Math.round(startValue * Math.pow(1 - depRate, yearIdx));

    // Cumulative maintenance with acceleration
    const maintenance = Math.round(
      Array.from({ length: yearIdx }, (_, i) =>
        maintRate * (1 + i * 0.08) // 8% acceleration per year (aging)
      ).reduce((a, b) => a + b, 0)
    );

    // Cumulative fuel costs
    const fuel = Math.round(fuelCostPerYear * yearIdx);

    // Total cost to own: depreciation loss + maintenance + fuel
    const totalCost = Math.round(startValue - depreciation + maintenance + fuel);

    const priceTrend = depreciation;

    return {
      year: yearIdx,
      priceTrend,
      depreciation,
      maintenance,
      fuel,
      totalCost,
      depreciationLow: Math.round(
        depreciation * (1 - Math.min(0.35, 0.07 * yearIdx))
      ),
      depreciationHigh: Math.round(
        depreciation * (1 + Math.min(0.35, 0.07 * yearIdx))
      ),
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
      sampleCount: comps.length,
      region: zipPrefix3 ? `${zipPrefix3}xx` : null,
      mileageBand: targetMileage
        ? { min: mileageMin, max: mileageMax }
        : null,
    },
    summary: {
      resaleValueAtEnd: Math.round(resaleValueAtEnd),
      totalMaintenance: Math.round(totalMaintenance),
      totalFuel: Math.round(totalFuel),
      totalCostToOwn: Math.round(totalCostToOwn),
      costPerMile: Number(costPerMile.toFixed(2)),
    },
    chart: { points },
    meta: {
      annualMiles,
      ownershipYears,
      condition,
      zipCode: effectiveZip || undefined,
      updatedAt: new Date().toISOString(),
      listingId: listing.id,
      make: listing.make,
      model: listing.model,
      year: listing.year,
      trim: listing.trim,
      mileage: listing.mileage,
      otdPrice,
      country: "US",
      gasPrice2026: "$2.92/gal (EIA avg)",
    },
  });
}
