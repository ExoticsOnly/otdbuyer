// app/api/chat/route.ts
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "crypto";
import type { UIMessage } from "ai";
import { prisma } from "@/lib/prisma";
import type { QuestionId } from "./types";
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

// ---- LLM preference extraction ----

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

// ---- main handler ----

export async function POST(req: NextRequest) {
  try {
    const { messages }: { messages: UIMessage[] } = await req.json();

    // Aggregate answers from all user messages (stateless; no DB session)
    const allAnswers: Partial<Record<QuestionId, string>> = {};

    for (const m of messages) {
      if (m.role !== "user") continue;

      // Safely get text from custom `text` or `content` fields (your client sends `text`)
      const txt =
        typeof (m as any).text === "string"
          ? (m as any).text
          : typeof (m as any).content === "string"
            ? ((m as any).content as string)
            : null;

      if (!txt) continue;

      // Try structured payload first (button clicks)
      try {
        const parsed = JSON.parse(txt);
        if (parsed && typeof parsed === "object" && typeof parsed.questionId === "string") {
          const qid = parsed.questionId as QuestionId;
          allAnswers[qid] = String(parsed.answer ?? "");
          continue;
        }
      } catch {
        // Not JSON → treat as free text and extract prefs
        const prefs = await extractPreferencesFromText(txt);

        if (!allAnswers["car-type"] && prefs.carType && prefs.carType !== UNKNOWN) {
          const ct = normalizeCarType(prefs.carType);
          if (ct) allAnswers["car-type"] = ct;
        }

        if (!allAnswers["fuel-type"] && prefs.fuelType && prefs.fuelType !== UNKNOWN) {
          allAnswers["fuel-type"] = prefs.fuelType;
        }

        if (!allAnswers.condition && prefs.condition && prefs.condition !== UNKNOWN) {
          const cond = normalizeCondition(prefs.condition);
          if (cond) allAnswers.condition = cond;
        }

        if (!allAnswers.mileage && prefs.mileageBucket && prefs.mileageBucket !== UNKNOWN) {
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

    // Handle Back button from the last message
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

    // Decide next step
    const matchCount = await countMatchingListings(allAnswers);
    const nextQuestion = await getNextQuestion(allAnswers, matchCount, backFromQuestionId);

    if (!nextQuestion) {
      const recs = await buildRecommendations(allAnswers);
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
  if (v.includes("used") || v.includes("pre-owned") || v.includes("preowned")) return "Used";
  return null;
}

function buildWhereClause(answers: Partial<Record<QuestionId, string>>): any {
  const where: any = { status: "published" };

  if (answers["car-type"]) {
    where.bodyType = { equals: answers["car-type"], mode: "insensitive" };
  }

  if (answers["fuel-type"] && answers["fuel-type"] !== NO_PREFERENCE) {
    where.fuelType = { equals: answers["fuel-type"], mode: "insensitive" };
  }

  if (answers["brand"] && answers["brand"] !== NO_PREFERENCE) {
    where.make = { equals: answers["brand"], mode: "insensitive" };
  }

  if (answers.mileage) {
    const m = answers.mileage;
    if (m === MILEAGE_RANGES.ALMOST_NEW) where.mileage = { lte: 10000 };
    else if (m === MILEAGE_RANGES.LIGHTLY_USED) where.mileage = { gte: 10001, lte: 50000 };
    else if (m === MILEAGE_RANGES.MODERATE) where.mileage = { gte: 50001, lte: 100000 };
    else if (m === MILEAGE_RANGES.BUDGET) where.mileage = { gte: 100001 };
  }

  return where;
}

async function getNextQuestion(
  answers: Partial<Record<QuestionId, string>>,
  matchCount: number,
  backFromQuestionId: QuestionId | null,
): Promise<QuestionId | null> {
  // Base question order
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

  // SMART FILTERING: Skip questions that are already answered or redundant
  const filteredOrder = baseOrder.filter((qid) => {
    // If brand is already known, skip brand-category (it's redundant)
    if (qid === "brand-category" && answers.brand) {
      return false;
    }

    // If specific usage is known, skip usage-intent (it's redundant)
    if (qid === "usage-intent" && answers.usage) {
      return false;
    }

    // Keep all other questions
    return true;
  });

  // Handle back button
  if (backFromQuestionId) {
    const idx = filteredOrder.indexOf(backFromQuestionId);
    return idx > 0 ? filteredOrder[idx - 1] : "car-type";
  }

  // If few matches, ask broader questions first
  if (matchCount < 5) {
    const broadQuestions: QuestionId[] = ["brand-category", "car-type"];
    const next = broadQuestions.find((q) => !answers[q] && filteredOrder.includes(q));
    return next ?? null;
  }

  // If many matches, ask clarifying questions
  if (matchCount > 50) {
    const clarifying: QuestionId[] = ["usage-intent", "fuel-type", "mileage"];
    const next = clarifying.find((q) => !answers[q] && filteredOrder.includes(q));
    return next ?? null;
  }

  // Default: first unanswered in filtered order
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
      options: [NO_PREFERENCE, "BMW", "Audi", "Mercedes-Benz", "Toyota", "Honda"],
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
      options: ["Daily Commute", "Long Trips", "City Only", "Family Use", "Performance"],
    },
    "brand-category": {
      question: "Which brand category do you prefer?",
      options: ["American 🇺🇸", "Japanese 🇯🇵", "German 🇩🇪", "Korean 🇰🇷", "Any 🌐"],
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

async function buildRecommendations(answers: Partial<Record<QuestionId, string>>) {
  let where = buildWhereClause(answers);

  let listings = await prisma.carListing.findMany({
    where,
    orderBy: { dateAdded: "desc" },
    take: 3,
  });

  if (listings.length === 0) {
    const { mileage, ...rest } = where;
    listings = await prisma.carListing.findMany({
      where: rest,
      orderBy: { dateAdded: "desc" },
      take: 3,
    });
  }

  if (listings.length === 0) {
    const relaxed: any = { status: "published" };
    if (answers["brand"] && answers["brand"] !== NO_PREFERENCE) {
      relaxed.make = { equals: answers["brand"], mode: "insensitive" };
    }
    listings = await prisma.carListing.findMany({
      where: relaxed,
      orderBy: { dateAdded: "desc" },
      take: 3,
    });
  }

  if (listings.length === 0) {
    listings = await prisma.carListing.findMany({
      where: { status: "published" },
      orderBy: { dateAdded: "desc" },
      take: 3,
    });
  }

  const vehicles = listings.map((l) => ({
    id: l.id,
    displayName: `${l.year ?? ""} ${l.make ?? ""} ${l.model ?? ""}`.trim() || "Vehicle",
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
    thumbnail: l.thumbnail?.length ? l.thumbnail : l.images?.[0] ?? null,
    seats: l.seats ?? null,
    driveType: l.driveType ?? null,
    hasAccident: l.hasAccident ?? null,
    titleType: l.titleType ?? null,
    keyFeatures: [...(l.technologyFeatures ?? []), ...(l.safetyFeatures ?? [])].slice(0, 5),
  }));

  const { text: summary } = await generateText({
    model: groq("llama-3.1-8b-instant"),
    prompt:
      "User preferences:\n" +
      JSON.stringify(answers, null, 2) +
      "\n\nRecommended vehicles:\n" +
      JSON.stringify(
        vehicles.map((v) => ({
          displayName: v.displayName,
          price: v.price,
          mileage: v.mileage,
          fuelType: v.fuelType,
          bodyType: v.bodyType,
        })),
        null,
        2,
      ) +
      "\n\nWrite a brief, friendly summary (2-3 sentences) explaining why these cars fit the user.",
  });

  return {
    type: "recommendations",
    summary,
    vehicles,
  } as const;
}
