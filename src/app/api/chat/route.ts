// app/api/chat/route.ts
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import type { UIMessage } from "ai";
import prisma from "@/lib/prisma";
import type { QuestionId } from "./types";

type QuestionIdWithPreference = QuestionId | "price-preference";
import { createGroq } from "@ai-sdk/groq";
import { generateText } from "ai";
import { z } from "zod";

const groq = createGroq({ apiKey: process.env.GROQ_API_KEY! });
export const maxDuration = 30;

// ---- constants ----

const MILEAGE_RANGES = {
  ALMOST_NEW: "<10k miles - almost new with minimal mileage.",
  LIGHTLY_USED: "10k - 50k miles - Lightly used, well maintained.",
  MODERATE: "50k - 100k miles - Affordable with moderate usage.",
  BUDGET: "100k+ miles - Budget-friendly, often older models.",
} as const;

const NO_PREFERENCE = "No Preference";
const UNKNOWN = "Unknown";

const preferenceSchema = z.object({
  carType: z.string().optional(),
  fuelType: z.string().optional(),
  condition: z.string().optional(),
  mileageBucket: z.string().optional(),
  brand: z.string().nullable().optional(),
  model: z.string().nullable().optional(), // Add model extraction
  usage: z
    .enum([
      "Daily Commute",
      "Long Trips",
      "City Only",
      "Family Use",
      "Performance",
      UNKNOWN,
    ])
    .optional(),
});

// ---- Enhanced LLM preference extraction for follow-ups ----

async function extractPreferencesFromFollowUp(
  text: string,
  previousPreferences: Partial<Record<QuestionIdWithPreference, string>>,
): Promise<Partial<z.infer<typeof preferenceSchema>>> {
  try {
    const { text: raw } = await generateText({
      model: groq("llama-3.1-8b-instant"),
      temperature: 0.1,
      prompt:
        "You are a car-buying assistant analyzing a follow-up request.\n" +
        "Extract NEW preferences from the user's message. Be AGGRESSIVE in extracting brand names and models.\n\n" +
        "Previous preferences:\n" +
        JSON.stringify(previousPreferences, null, 2) +
        "\n\n" +
        `Allowed values:\n` +
        `- carType: Sedan|SUV|Hatchback|Coupe|Truck|${UNKNOWN}\n` +
        `- fuelType: Gasoline|Diesel|Hybrid|Electric|${NO_PREFERENCE}|${UNKNOWN}\n` +
        `- condition: New|Used|${UNKNOWN}\n` +
        `- mileageBucket: ${Object.values(MILEAGE_RANGES).join("|")}|${UNKNOWN}\n` +
        `- brand: ANY car brand name (Ford, Toyota, Honda, BMW, etc.) or null\n` +
        `- model: ANY car model name (Focus, Camry, Civic, etc.) or null\n` +
        `- usage: Daily Commute|Long Trips|City Only|Family Use|Performance|${UNKNOWN}\n\n` +
        `IMPORTANT: If user mentions ANY brand or model name, extract it even if not in a predefined list.\n` +
        `Respond with ONLY a JSON object. No explanations.\n\n` +
        `User's follow-up: "${text}"`,
    });

    console.log("🔍 Follow-up extraction result:", raw);
    const parsed = JSON.parse(raw);
    return preferenceSchema.parse(parsed);
  } catch (error) {
    console.error("Follow-up preference extraction failed:", error);
    return {};
  }
}

// Original extraction function for initial messages
async function extractPreferencesFromText(
  text: string,
): Promise<Partial<z.infer<typeof preferenceSchema>>> {
  try {
    const { text: raw } = await generateText({
      model: groq("llama-3.1-8b-instant"),
      temperature: 0.2,
      prompt:
        "You are a car-buying assistant.\n" +
        "From the user message, extract preferences as JSON. Only include values you are confident about.\n" +
        `Allowed values:\n` +
        `- carType: Sedan|SUV|Hatchback|Coupe|Truck|${UNKNOWN}\n` +
        `- fuelType: Gasoline|Diesel|Hybrid|Electric|${NO_PREFERENCE}|${UNKNOWN}\n` +
        `- condition: New|Used|${UNKNOWN}\n` +
        `- mileageBucket: ${Object.values(MILEAGE_RANGES).join("|")}|${UNKNOWN}\n` +
        `- brand: string or null\n` +
        `- model: string or null\n` +
        `- usage: Daily Commute|Long Trips|City Only|Family Use|Performance|${UNKNOWN}\n\n` +
        `Respond with ONLY a JSON object. No explanations.\n\n` +
        `User: "${text}"`,
    });

    const parsed = JSON.parse(raw);
    return preferenceSchema.parse(parsed);
  } catch (error) {
    console.error("Preference extraction failed:", error);
    return {};
  }
}

// ---- Check if recommendations already sent ----

function hasRecommendationsBeenSent(messages: UIMessage[]): boolean {
  for (const m of messages) {
    if (m.role !== "assistant") continue;

    const txt =
      typeof (m as any).text === "string"
        ? (m as any).text
        : typeof (m as any).content === "string"
          ? ((m as any).content as string)
          : null;

    if (!txt) continue;

    try {
      const parsed = JSON.parse(txt);
      if (parsed && parsed.type === "recommendations") {
        return true;
      }
    } catch {
      // Not JSON
    }
  }
  return false;
}

function haversine(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 3958.8; // miles
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(a));
}

async function getCoordinatesFromZip(
  zipCode: string,
): Promise<{ lat: number; lon: number } | null> {
  try {
    const response = await fetch(`https://api.zippopotam.us/us/${zipCode}`);
    if (!response.ok) return null;

    const data = await response.json();
    if (data.places && data.places.length > 0) {
      return {
        lat: parseFloat(data.places[0].latitude),
        lon: parseFloat(data.places[0].longitude),
      };
    }
    return null;
  } catch (error) {
    console.error("Error fetching coordinates:", error);
    return null;
  }
}

async function addDistanceToListings(
  listings: any[],
  userZipCode: string | null,
): Promise<Array<any & { distance: number | null }>> {
  if (!userZipCode) {
    return listings.map((l) => ({ ...l, distance: null }));
  }

  const userCoords = await getCoordinatesFromZip(userZipCode);
  if (!userCoords) {
    return listings.map((l) => ({ ...l, distance: null }));
  }

  const listingsWithDistance = await Promise.all(
    listings.map(async (listing) => {
      if (!listing.zipcode) {
        return { ...listing, distance: null };
      }

      const listingCoords = await getCoordinatesFromZip(listing.zipcode);
      if (!listingCoords) {
        return { ...listing, distance: null };
      }

      const distance = haversine(
        userCoords.lat,
        userCoords.lon,
        listingCoords.lat,
        listingCoords.lon,
      );

      return { ...listing, distance: Math.round(distance) };
    }),
  );

  return listingsWithDistance.sort((a, b) => {
    if (a.distance === null) return 1;
    if (b.distance === null) return -1;
    return a.distance - b.distance;
  });
}

// ---- Enhanced follow-up handler ----

async function handleFollowUpQuestion(
  messages: UIMessage[],
  previousAnswers: Partial<Record<QuestionIdWithPreference, string>>,
  zipCode?: string | null,
): Promise<any> {
  const lastMessage = messages[messages.length - 1];
  const lastText =
    typeof (lastMessage as any)?.text === "string"
      ? ((lastMessage as any).text as string)
      : typeof (lastMessage as any)?.content === "string"
        ? ((lastMessage as any).content as string)
        : "";

  if (!lastText) {
    return buildRecommendations(previousAnswers, zipCode);
  }

  console.log("📝 Follow-up text:", lastText);
  console.log("📦 Previous answers:", previousAnswers);

  // Extract new preferences using enhanced extraction
  const newPrefs = await extractPreferencesFromFollowUp(
    lastText,
    previousAnswers,
  );
  console.log("🎯 Extracted preferences:", newPrefs);

  // Check if user wants to refine search or it's conversational
  const lowerText = lastText.toLowerCase();

  // More specific refinement detection
  const refinementKeywords = [
    "show me",
    "find",
    "look for",
    "search for",
    "i want",
    "get me",
    "cheaper",
    "expensive",
    "different",
    "other",
    "more",
    "less",
    "instead",
    "rather",
    "prefer",
    "like",
    "looking for",
  ];

  const hasRefinementKeyword = refinementKeywords.some((keyword) =>
    lowerText.includes(keyword),
  );
  const hasNewPreferences = Object.keys(newPrefs).some(
    (key) =>
      newPrefs[key as keyof typeof newPrefs] &&
      newPrefs[key as keyof typeof newPrefs] !== UNKNOWN,
  );

  const isRefinement = hasRefinementKeyword || hasNewPreferences;

  console.log("🔄 Is refinement?", isRefinement, {
    hasKeyword: hasRefinementKeyword,
    hasNewPrefs: hasNewPreferences,
  });

  if (isRefinement) {
    // Start with a CLEAN slate for refinements that specify new brands/models
    const shouldResetFilters = newPrefs.brand || newPrefs.model;
    const updatedAnswers: Partial<Record<QuestionIdWithPreference, string>> =
      shouldResetFilters ? {} : { ...previousAnswers };

    // Apply new preferences
    if (newPrefs.carType && newPrefs.carType !== UNKNOWN) {
      const ct = normalizeCarType(newPrefs.carType);
      if (ct) updatedAnswers["car-type"] = ct;
    }

    if (newPrefs.fuelType && newPrefs.fuelType !== UNKNOWN) {
      updatedAnswers["fuel-type"] = newPrefs.fuelType;
    }

    if (newPrefs.condition && newPrefs.condition !== UNKNOWN) {
      const cond = normalizeCondition(newPrefs.condition);
      if (cond) updatedAnswers.condition = cond;
    }

    if (newPrefs.mileageBucket && newPrefs.mileageBucket !== UNKNOWN) {
      updatedAnswers.mileage = newPrefs.mileageBucket;
    }

    // Enhanced brand handling
    if (newPrefs.brand && newPrefs.brand !== UNKNOWN) {
      updatedAnswers.brand = newPrefs.brand;
      console.log("✅ Set brand to:", newPrefs.brand);
    }

    // Add model to answers (we'll use it in buildWhereClause)
    if (newPrefs.model && newPrefs.model !== UNKNOWN) {
      updatedAnswers["model" as QuestionIdWithPreference] = newPrefs.model;
      console.log("✅ Set model to:", newPrefs.model);
    }

    if (newPrefs.usage && newPrefs.usage !== UNKNOWN) {
      updatedAnswers.usage = newPrefs.usage;
    }

    // Price keywords
    if (
      lowerText.includes("cheaper") ||
      lowerText.includes("budget") ||
      lowerText.includes("affordable")
    ) {
      updatedAnswers["price-preference"] = "lower";
    } else if (
      lowerText.includes("expensive") ||
      lowerText.includes("luxury") ||
      lowerText.includes("premium")
    ) {
      updatedAnswers["price-preference"] = "higher";
    }

    console.log("🔧 Updated answers:", updatedAnswers);
    return buildRecommendations(updatedAnswers, zipCode);
  }

  // Conversational response
  let previousVehicles: any[] = [];
  for (const m of messages) {
    if (m.role !== "assistant") continue;
    const txt =
      typeof (m as any).text === "string"
        ? (m as any).text
        : typeof (m as any).content === "string"
          ? ((m as any).content as string)
          : null;

    if (!txt) continue;

    try {
      const parsed = JSON.parse(txt);
      if (parsed && parsed.type === "recommendations") {
        previousVehicles = parsed.vehicles || [];
        break;
      }
    } catch {
      // ignore
    }
  }

  const { text: response } = await generateText({
    model: groq("llama-3.1-8b-instant"),
    temperature: 0.7,
    prompt:
      "You are a helpful car-buying assistant. The user previously received these vehicle recommendations:\n" +
      JSON.stringify(
        previousVehicles.map((v: any) => ({
          name: v.displayName,
          price: v.price,
          mileage: v.mileage,
          fuelType: v.fuelType,
          bodyType: v.bodyType,
        })),
        null,
        2,
      ) +
      "\n\nUser's follow-up question: " +
      lastText +
      "\n\nProvide a helpful, conversational response (2-4 sentences). If they want to see different cars, ask them to specify what they're looking for (brand, type, price range, etc.).",
  });

  return {
    type: "conversation",
    message: response,
  };
}

// ---- main handler ----

export async function POST(req: NextRequest) {
  try {
    const {
      messages,
      zipCode,
    }: { messages: UIMessage[]; zipCode?: string | null } = await req.json();

    const recommendationsSent = hasRecommendationsBeenSent(messages);
    const allAnswers: Partial<Record<QuestionId, string>> = {};

    for (const m of messages) {
      if (m.role !== "user") continue;

      const txt =
        typeof (m as any).text === "string"
          ? (m as any).text
          : typeof (m as any).content === "string"
            ? ((m as any).content as string)
            : null;

      if (!txt) continue;

      try {
        const parsed = JSON.parse(txt);
        if (
          parsed &&
          typeof parsed === "object" &&
          typeof parsed.questionId === "string"
        ) {
          const qid = parsed.questionId as QuestionId;
          allAnswers[qid] = String(parsed.answer ?? "");
          continue;
        }
      } catch {
        if (!recommendationsSent) {
          const prefs = await extractPreferencesFromText(txt);

          if (
            !allAnswers["car-type"] &&
            prefs.carType &&
            prefs.carType !== UNKNOWN
          ) {
            const ct = normalizeCarType(prefs.carType);
            if (ct) allAnswers["car-type"] = ct;
          }

          if (
            !allAnswers["fuel-type"] &&
            prefs.fuelType &&
            prefs.fuelType !== UNKNOWN
          ) {
            allAnswers["fuel-type"] = prefs.fuelType;
          }

          if (
            !allAnswers.condition &&
            prefs.condition &&
            prefs.condition !== UNKNOWN
          ) {
            const cond = normalizeCondition(prefs.condition);
            if (cond) allAnswers.condition = cond;
          }

          if (
            !allAnswers.mileage &&
            prefs.mileageBucket &&
            prefs.mileageBucket !== UNKNOWN
          ) {
            allAnswers.mileage = prefs.mileageBucket;
          }

          if (!allAnswers.brand && prefs.brand && prefs.brand !== UNKNOWN) {
            allAnswers.brand = prefs.brand;
          }

          if (!allAnswers.usage && prefs.usage && prefs.usage !== UNKNOWN) {
            allAnswers.usage = prefs.usage;
          }
        }
      }
    }

    if (recommendationsSent) {
      const followUpResponse = await handleFollowUpQuestion(
        messages,
        allAnswers,
        zipCode,
      );
      return NextResponse.json({
        id: randomUUID(),
        role: "assistant",
        content: JSON.stringify(followUpResponse),
      });
    }

    let backFromQuestionId: QuestionId | null = null;
    const lastMessage = messages[messages.length - 1];

    const lastText =
      typeof (lastMessage as any)?.text === "string"
        ? ((lastMessage as any).text as string)
        : typeof (lastMessage as any)?.content === "string"
          ? ((lastMessage as any).content as string)
          : "";

    if (lastText) {
      try {
        const parsed = JSON.parse(lastText);
        if (
          parsed &&
          typeof parsed === "object" &&
          typeof parsed.backFromQuestionId === "string"
        ) {
          backFromQuestionId = parsed.backFromQuestionId as QuestionId;
          delete allAnswers[backFromQuestionId];
        }
      } catch {
        // ignore
      }
    }

    const matchCount = await countMatchingListings(allAnswers);
    const nextQuestion = await getNextQuestion(
      allAnswers,
      matchCount,
      backFromQuestionId,
    );

    if (!nextQuestion) {
      const recs = await buildRecommendations(allAnswers, zipCode);
      return NextResponse.json({
        id: randomUUID(),
        role: "assistant",
        content: JSON.stringify(recs),
      });
    }

    return jsonQuestion(nextQuestion);
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Failed to process request", success: false },
      { status: 500 },
    );
  }
}

// ---------- helpers ----------

function normalizeCarType(raw?: string | null): string | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v.includes("suv")) return "SUV";
  if (v.includes("hatch")) return "Hatchback";
  if (v.includes("coupe")) return "Coupe";
  if (v.includes("truck") || v.includes("pickup")) return "Truck";
  if (v.includes("sedan") || v.includes("saloon")) return "Sedan";
  return null;
}

function normalizeCondition(raw?: string | null): string | null {
  if (!raw) return null;
  const v = raw.trim().toLowerCase();
  if (v.includes("new")) return "New";
  if (v.includes("used") || v.includes("pre-owned") || v.includes("preowned"))
    return "Used";
  return null;
}

function buildWhereClause(
  answers: Partial<Record<QuestionIdWithPreference | "model", string>>,
): any {
  const where: any = { status: "published" };

  if (answers["car-type"]) {
    where.bodyType = { equals: answers["car-type"], mode: "insensitive" };
  }

  if (answers["fuel-type"] && answers["fuel-type"] !== NO_PREFERENCE) {
    where.fuelType = { equals: answers["fuel-type"], mode: "insensitive" };
  }

  if (answers["brand"] && answers["brand"] !== NO_PREFERENCE) {
    where.make = { contains: answers["brand"], mode: "insensitive" };
  }

  // Add model filtering
  if (answers["model"]) {
    where.model = { contains: answers["model"], mode: "insensitive" };
  }

  if (answers.mileage) {
    const m = answers.mileage;
    if (m === MILEAGE_RANGES.ALMOST_NEW) where.mileage = { lte: 10000 };
    else if (m === MILEAGE_RANGES.LIGHTLY_USED)
      where.mileage = { gte: 10001, lte: 50000 };
    else if (m === MILEAGE_RANGES.MODERATE)
      where.mileage = { gte: 50001, lte: 100000 };
    else if (m === MILEAGE_RANGES.BUDGET) where.mileage = { gte: 100001 };
  }

  if (answers["price-preference"] === "lower") {
    where.listingPrice = { lte: 25000 };
  } else if (answers["price-preference"] === "higher") {
    where.listingPrice = { gte: 40000 };
  }

  console.log("🔍 Where clause:", JSON.stringify(where, null, 2));
  return where;
}

// ... (keep all other helper functions the same: getNextQuestion, buildQuestion, jsonQuestion, countMatchingListings)

async function getNextQuestion(
  answers: Partial<Record<QuestionId, string>>,
  matchCount: number,
  backFromQuestionId: QuestionId | null,
): Promise<QuestionId | null> {
  const baseOrder: QuestionId[] = [
    "car-type",
    "fuel-type",
    "condition",
    "mileage",
    "brand-category",
    "brand",
    "usage-intent",
    "usage",
  ];

  const filteredOrder = baseOrder.filter((qid) => {
    if (qid === "brand-category" && answers.brand) {
      return false;
    }

    if (qid === "usage-intent" && answers.usage) {
      return false;
    }

    return true;
  });

  if (backFromQuestionId) {
    const idx = filteredOrder.indexOf(backFromQuestionId);
    return idx > 0 ? filteredOrder[idx - 1] : "car-type";
  }

  if (matchCount < 5) {
    const broadQuestions: QuestionId[] = ["brand-category", "car-type"];
    const next = broadQuestions.find(
      (q) => !answers[q] && filteredOrder.includes(q),
    );
    return next ?? null;
  }

  if (matchCount > 50) {
    const clarifying: QuestionId[] = ["usage-intent", "fuel-type", "mileage"];
    const next = clarifying.find(
      (q) => !answers[q] && filteredOrder.includes(q),
    );
    return next ?? null;
  }

  const next = filteredOrder.find((q) => !answers[q]);
  return next ?? null;
}

function buildQuestion(id: QuestionId) {
  const map: Record<QuestionId, { question: string; options: string[] }> = {
    "car-type": {
      question: "What type of car are you looking for?",
      options: ["Sedan", "SUV", "Hatchback", "Coupe", "Truck", NO_PREFERENCE],
    },
    "fuel-type": {
      question: "What fuel type do you prefer?",
      options: ["Gasoline", "Diesel", "Hybrid", "Electric", NO_PREFERENCE],
    },
    condition: {
      question: "Do you want a new or used car?",
      options: ["New", "Used"],
    },
    mileage: {
      question: "What mileage range are you comfortable with?",
      options: Object.values(MILEAGE_RANGES),
    },
    brand: {
      question: "Any brand preference?",
      options: [
        NO_PREFERENCE,
        "BMW",
        "Audi",
        "Mercedes-Benz",
        "Toyota",
        "Honda",
      ],
    },
    "usage-intent": {
      question: "How do you plan to use your car?",
      options: [
        "Family - Roomy and safe for family trips",
        "Work - Reliable for professional use and commuting.",
        "Fun - Exciting and sporty for enjoyment.",
        "Commuting - Efficient and easy to drive daily.",
      ],
    },
    usage: {
      question: "What will you mainly use the car for?",
      options: [
        "Daily Commute",
        "Long Trips",
        "City Only",
        "Family Use",
        "Performance",
      ],
    },
    "brand-category": {
      question: "Which brand category do you prefer?",
      options: [
        "American 🇺🇸",
        "Japanese 🇯🇵",
        "German 🇩🇪",
        "Korean 🇰🇷",
        "Any 🌐",
      ],
    },
  };

  const { question, options } = map[id];
  return {
    type: "question",
    id,
    question,
    options,
    showBack: true,
  } as const;
}

function jsonQuestion(id: QuestionId) {
  return NextResponse.json({
    id: randomUUID(),
    role: "assistant",
    content: JSON.stringify(buildQuestion(id)),
  });
}

async function countMatchingListings(
  answers: Partial<Record<QuestionId, string>>,
): Promise<number> {
  const where = buildWhereClause(answers);
  return prisma.carListing.count({ where });
}

async function buildRecommendations(
  answers: Partial<Record<QuestionId | "model", string>>,
  userZipCode?: string | null,
) {
  let where = buildWhereClause(answers);

  console.log("🔎 Searching with where clause:", where);

  let listings = await prisma.carListing.findMany({
    where,
    orderBy: { dateAdded: "desc" },
    take: 50,
  });

  console.log(`✅ Found ${listings.length} listings`);

  if (listings.length === 0) {
    const { mileage, model, ...rest } = where;
    listings = await prisma.carListing.findMany({
      where: rest,
      orderBy: { dateAdded: "desc" },
      take: 50,
    });
    console.log(
      `✅ Relaxed search (no mileage/model): ${listings.length} listings`,
    );
  }

  if (listings.length === 0) {
    const relaxed: any = { status: "published" };
    if (answers["brand"] && answers["brand"] !== NO_PREFERENCE) {
      relaxed.make = { contains: answers["brand"], mode: "insensitive" };
    }
    listings = await prisma.carListing.findMany({
      where: relaxed,
      orderBy: { dateAdded: "desc" },
      take: 50,
    });
    console.log(`✅ Brand-only search: ${listings.length} listings`);
  }

  if (listings.length === 0) {
    listings = await prisma.carListing.findMany({
      where: { status: "published" },
      orderBy: { dateAdded: "desc" },
      take: 50,
    });
    console.log(`✅ Fallback (all published): ${listings.length} listings`);
  }

  const listingsWithDistance = await addDistanceToListings(
    listings,
    userZipCode || null,
  );
  const topListings = listingsWithDistance.slice(0, 3);

  const vehicles = topListings.map((l) => ({
    id: l.id,
    displayName:
      `${l.year ?? ""} ${l.make ?? ""} ${l.model ?? ""}`.trim() || "Vehicle",
    make: l.make ?? null,
    model: l.model ?? null,
    year: l.year ?? null,
    price: l.listingPrice ?? null,
    otdPrice: l.otdPrice ?? null,
    mileage: l.mileage ?? null,
    bodyType: l.bodyType ?? null,
    fuelType: l.fuelType ?? null,
    transmission: l.transmission ?? null,
    engine: l.engine ?? null,
    exteriorColor: l.exteriorColor ?? null,
    interiorColor: l.interiorColor ?? null,
    thumbnail: l.thumbnail?.length ? l.thumbnail : (l.images?.[0] ?? null),
    seats: l.seats ?? null,
    driveType: l.driveType ?? null,
    hasAccident: l.hasAccident ?? null,
    titleType: l.titleType ?? null,
    keyFeatures: [
      ...(l.technologyFeatures ?? []),
      ...(l.safetyFeatures ?? []),
    ].slice(0, 5),
    distance: l.distance,
  }));

  const locationContext = userZipCode
    ? `\nUser is searching near zip code ${userZipCode}. Vehicles shown with distance.`
    : "";

  const { text: summary } = await generateText({
    model: groq("llama-3.1-8b-instant"),
    prompt:
      "User preferences:\n" +
      JSON.stringify(answers, null, 2) +
      locationContext +
      "\n\nRecommended vehicles:\n" +
      JSON.stringify(
        vehicles.map((v) => ({
          displayName: v.displayName,
          price: v.price,
          mileage: v.mileage,
          fuelType: v.fuelType,
          bodyType: v.bodyType,
          distance: v.distance
            ? `${v.distance} miles away`
            : "Distance unknown",
        })),
        null,
        2,
      ) +
      "\n\nWrite a brief, friendly summary (2-3 sentences) explaining why these cars fit the user. Mention proximity if distances are available.",
  });

  return {
    type: "recommendations",
    summary,
    vehicles,
  } as const;
}
