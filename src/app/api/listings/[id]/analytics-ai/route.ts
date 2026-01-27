import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/libs/prismaDb";
import { Prisma } from "@prisma/client";
import { Groq } from "groq-sdk";

const groq = new Groq();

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
  if (m.includes("maserati")) return 2100;
  if (m.includes("ferrari")) return 2500;
  if (m.includes("lamborghini")) return 2400;
  if (m.includes("rolls-royce") || m.includes("rolls royce")) return 3000;
  if (m.includes("mclaren")) return 2200;
  if (m.includes("lexus")) return 713;
  if (m.includes("genesis")) return 763;
  if (m.includes("acura")) return 1000;
  if (m.includes("infiniti")) return 1050;
  if (m.includes("cadillac")) return 950;
  if (m.includes("lincoln")) return 1000;
  if (m.includes("volvo")) return 1100;
  if (m.includes("aston martin")) return 1800;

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

function depreciationRateBaseByAge(vehicleAge: number, isLuxury: boolean) {
  if (vehicleAge <= 1) return isLuxury ? 0.2 : 0.15;
  if (vehicleAge <= 3) return isLuxury ? 0.12 : 0.09;
  if (vehicleAge <= 5) return isLuxury ? 0.095 : 0.07;
  return isLuxury ? 0.08 : 0.06;
}

function annualFuelCostUS(mpg?: number | null, annualMiles: number = 12000): number {
  const usAvgGasPrice2026 = 2.92;
  const effectiveMpg = Math.max(10, mpg || 20);
  const gallonsNeeded = annualMiles / effectiveMpg;
  return Math.round(gallonsNeeded * usAvgGasPrice2026);
}

async function getAIEnhancedInsights(params: {
  listing: any;
  marketAverage: number;
  compCount: number;
  ownershipYears: number;
  annualMiles: number;
  condition: Condition;
  baseMaintenanceCost: number;
  baseDepreciationRate: number;
}) {
  try {
    const prompt = `You are an expert automotive market analyst specializing in vehicle valuation, depreciation trends, and total cost of ownership for the US market.

Vehicle Details:
- ${params.listing.year || "Unknown"} ${params.listing.make || "Unknown"} ${params.listing.model || "Unknown"} ${params.listing.trim || "Unknown"}
- Current Mileage: ${params.listing.mileage?.toLocaleString() || "Unknown"} miles
- Body Type: ${params.listing.bodyType || "Unknown"}
- MPG: ${params.listing.mpg || "Unknown"}
- ZIP Code: ${params.listing.zipcode || "Unknown"}

Market Context:
- Our calculated market average: $${Math.round(params.marketAverage).toLocaleString()}
- Comparable vehicles in database: ${params.compCount}
- Planned ownership: ${params.ownershipYears} years
- Annual mileage: ${params.annualMiles.toLocaleString()} miles
- Vehicle condition: ${params.condition}

Mathematical Model Baselines (for your reference):
- Base annual maintenance estimate: $${Math.round(params.baseMaintenanceCost).toLocaleString()}
- Base depreciation rate: ${(params.baseDepreciationRate * 100).toFixed(1)}% per year

Please provide AI-enhanced insights for this vehicle analysis:

1. Market Average Adjustment: Is our calculated market average realistic for this specific vehicle in 2026? Should we adjust it up/down based on current US market trends, regional demand, or model-specific factors? Provide adjustment multiplier (0.85-1.15).

2. Maintenance Cost Adjustment: Based on known reliability issues, common problems, or exceptional reliability for this specific make/model/year, should we adjust the baseline maintenance cost? Provide adjustment multiplier (0.7-1.5).

3. Depreciation Rate Adjustment: Does this specific vehicle (trim/features/model year) have better or worse than average resale value retention in the US market? Consider factors like demand trends, reliability reputation, and model popularity. Provide adjustment multiplier (0.8-1.2).

4. Key Insight: One specific factor buyers should know about this vehicle's total cost of ownership (e.g., "2017 BMWs from this generation have known issues with X" or "This trim holds value exceptionally well due to Y").

Return your response in the following JSON format:
{
  "marketAverageMultiplier": <number between 0.85 and 1.15>,
  "maintenanceMultiplier": <number between 0.7 and 1.5>,
  "depreciationMultiplier": <number between 0.8 and 1.2>,
  "keyInsight": "<2-3 sentence insight>",
  "confidence": "<high|medium|low>"
}`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You are an expert automotive market analyst with deep knowledge of US vehicle markets, depreciation trends, brand reliability, and regional pricing. Your insights enhance mathematical models with real-world market intelligence.",
        },
        { role: "user", content: prompt },
      ],
      model: "openai/gpt-oss-120b",
      temperature: 0.3,
      max_completion_tokens: 2048,
      top_p: 1,
      stream: false,
      reasoning_effort: "medium",
      stop: null,
    });

    const responseContent = chatCompletion.choices[0]?.message?.content;

    if (!responseContent) {
      throw new Error("No response from Groq");
    }

    const aiInsights = JSON.parse(responseContent);

    return {
      marketAverageMultiplier: clamp(aiInsights.marketAverageMultiplier || 1.0, 0.85, 1.15),
      maintenanceMultiplier: clamp(aiInsights.maintenanceMultiplier || 1.0, 0.7, 1.5),
      depreciationMultiplier: clamp(aiInsights.depreciationMultiplier || 1.0, 0.8, 1.2),
      keyInsight: aiInsights.keyInsight || "",
      confidence: aiInsights.confidence || "medium",
    };
  } catch (error) {
    console.error("AI insights failed, using baseline math:", error);
    return {
      marketAverageMultiplier: 1.0,
      maintenanceMultiplier: 1.0,
      depreciationMultiplier: 1.0,
      keyInsight: "",
      confidence: "math-only",
    };
  }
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
  const useAI = searchParams.get("useAI") !== "false";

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

  let marketAverage = compPrices.length ? avg(compPrices) : listingPrice;
  const p25 = compPrices.length
    ? percentile(compPrices, 0.25)
    : listingPrice * 0.95;
  const p75 = compPrices.length
    ? percentile(compPrices, 0.75)
    : listingPrice * 1.05;

  const nowYear = new Date().getFullYear();
  const vehicleAge = listing.year
    ? clamp(nowYear - listing.year, 0, 30)
    : 5;

  const isLux = makeIsLuxury(listing.make);
  const baseDepRate = depreciationRateBaseByAge(vehicleAge, isLux);
  const baseMaintCost = annualMaintenanceCostUS(listing.make, listing.bodyType);

  let aiInsights = {
    marketAverageMultiplier: 1.0,
    maintenanceMultiplier: 1.0,
    depreciationMultiplier: 1.0,
    keyInsight: "",
    confidence: "math-only" as string,
  };

  if (useAI) {
    aiInsights = await getAIEnhancedInsights({
      listing,
      marketAverage,
      compCount: comps.length,
      ownershipYears,
      annualMiles,
      condition,
      baseMaintenanceCost: baseMaintCost,
      baseDepreciationRate: baseDepRate,
    });
  }

  marketAverage = Math.round(marketAverage * aiInsights.marketAverageMultiplier);

  const depRate =
    baseDepRate *
    aiInsights.depreciationMultiplier *
    annualMilesMultiplier(annualMiles) *
    conditionMultiplier(condition);

  const maintRate =
    baseMaintCost *
    aiInsights.maintenanceMultiplier *
    annualMilesMultiplier(annualMiles) *
    conditionMultiplier(condition);

  const fuelCostPerYear = annualFuelCostUS(listing.mpg, annualMiles);

  const startValue = marketAverage > 0 ? marketAverage : listingPrice;

  const points = Array.from({ length: 11 }, (_, yearIdx) => {
    const depreciation = Math.round(
      startValue * Math.pow(1 - depRate, yearIdx)
    );

    const maintenance = Math.round(
      Array.from({ length: yearIdx }, (_, i) =>
        maintRate * (1 + i * 0.08)
      ).reduce((a, b) => a + b, 0)
    );

    const fuel = Math.round(fuelCostPerYear * yearIdx);

    const totalCost = Math.round(
      startValue - depreciation + maintenance + fuel
    );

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
      aiAdjusted: useAI,
      aiConfidence: aiInsights.confidence,
    },
    summary: {
      resaleValueAtEnd: Math.round(resaleValueAtEnd),
      totalMaintenance: Math.round(totalMaintenance),
      totalFuel: Math.round(totalFuel),
      totalCostToOwn: Math.round(totalCostToOwn),
      costPerMile: Number(costPerMile.toFixed(2)),
    },
    chart: { points },
    aiInsights: {
      keyInsight: aiInsights.keyInsight,
      adjustments: {
        marketAverage: `${aiInsights.marketAverageMultiplier !== 1.0 ? ((aiInsights.marketAverageMultiplier - 1) * 100).toFixed(1) + "%" : "none"}`,
        maintenance: `${aiInsights.maintenanceMultiplier !== 1.0 ? ((aiInsights.maintenanceMultiplier - 1) * 100).toFixed(1) + "%" : "none"}`,
        depreciation: `${aiInsights.depreciationMultiplier !== 1.0 ? ((aiInsights.depreciationMultiplier - 1) * 100).toFixed(1) + "%" : "none"}`,
      },
      confidence: aiInsights.confidence,
    },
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
      aiEnhanced: useAI,
    },
  });
}
