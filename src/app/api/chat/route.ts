// app/api/chat/route.ts
import { NextRequest, NextResponse } from "next/server";
import type { UIMessage } from "ai";
import { prisma } from "@/lib/prisma";
import type { QuestionId } from "./types";
import { createGroq } from "@ai-sdk/groq";
import { generateText } from "ai";

const groq = createGroq({ apiKey: process.env.GROQ_API_KEY! });

export const maxDuration = 30;

// POST /api/chat
export async function POST(req: NextRequest) {
  const {
    messages,
  }: {
    messages: UIMessage[];
  } = await req.json();

  // Find last user message text
  const lastUser = [...messages].reverse().find((m) => m.role === "user") as
    | (UIMessage & { text?: string; content?: string })
    | undefined;

  const raw =
    lastUser && typeof lastUser.text === "string"
      ? lastUser.text
      : lastUser && typeof lastUser.content === "string"
        ? lastUser.content
        : "";

  // Parse last user payload
  let lastQuestionId: QuestionId | null = null;
  let backFromQuestionId: QuestionId | null = null;

  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        if (typeof parsed.questionId === "string") {
          lastQuestionId = parsed.questionId as QuestionId;
        } else if (typeof parsed.backFromQuestionId === "string") {
          backFromQuestionId = parsed.backFromQuestionId as QuestionId;
        }
      }
    } catch {
      // free text, ignore
    }
  }

  // Aggregate all answers from history
  const allAnswers: Partial<Record<QuestionId, string>> = {};
  for (const m of messages) {
    if (m.role !== "user") continue;
    const txt =
      typeof (m as any).text === "string"
        ? (m as any).text
        : typeof (m as any).content === "string"
          ? (m as any).content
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
      }
    } catch {
      // non-JSON, ignore
    }
  }

  // Handle back: drop that answer
  if (backFromQuestionId) {
    delete allAnswers[backFromQuestionId];
  }

  const order: QuestionId[] = [
    "car-type",
    "fuel-type",
    "condition",
    "mileage",
    "brand",
    "usage",
  ];

  // If no questionId yet → start at first question
  if (!lastQuestionId && !backFromQuestionId) {
    return jsonQuestion("car-type");
  }

  // After we have at least one answer, see how many cars match so far
  const matchCount = await countMatchingListings(allAnswers);

  // If 3 or fewer cars match current filters → stop asking, show recs now
  if (matchCount <= 3) {
    const recs = await buildRecommendations(allAnswers);
    return NextResponse.json({
      id: crypto.randomUUID(),
      role: "assistant",
      content: JSON.stringify(recs),
    });
  }

  // Otherwise, keep asking the next question (up to the last one)
  let nextId: QuestionId;
  if (backFromQuestionId) {
    const idx = order.indexOf(backFromQuestionId);
    nextId = idx > 0 ? order[idx - 1] : "car-type";
  } else {
    const idx = order.indexOf(lastQuestionId as QuestionId);
    nextId = idx >= 0 && idx < order.length - 1 ? order[idx + 1] : "usage";
  }

  const q = buildQuestion(nextId);

  return NextResponse.json({
    id: crypto.randomUUID(),
    role: "assistant",
    content: JSON.stringify(q),
  });
}

// ---------- helpers ----------

function buildQuestion(id: QuestionId) {
  const map: Record<QuestionId, { question: string; options: string[] }> = {
    "car-type": {
      question: "What type of car are you looking for?",
      options: ["Sedan", "SUV", "Hatchback", "Coupe", "Truck"],
    },
    "fuel-type": {
      question: "What fuel type do you prefer?",
      options: ["Petrol", "Diesel", "Hybrid", "Electric", "No Preference"],
    },
    condition: {
      question: "Do you want a new or used car?",
      options: ["New", "Used", "Certified Pre-Owned", "No Preference"],
    },
    mileage: {
      question: "What mileage range are you comfortable with?",
      options: [
        "0-10,000 km",
        "10,001-30,000 km",
        "30,001-60,000 km",
        "60,001-100,000 km",
        "100,001+ km",
      ],
    },
    brand: {
      question: "Any brand preference?",
      options: [
        "No Preference",
        "BMW",
        "Audi",
        "Mercedes-Benz",
        "Toyota",
        "Honda",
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
    id: crypto.randomUUID(),
    role: "assistant",
    content: JSON.stringify(buildQuestion(id)),
  });
}

async function countMatchingListings(
  answers: Partial<Record<QuestionId, string>>
) {
  const where: any = { status: "published" };

  if (answers["car-type"]) {
    where.bodyType = {
      equals: answers["car-type"],
      mode: "insensitive",
    };
  }

  if (answers["fuel-type"] && answers["fuel-type"] !== "No Preference") {
    where.fuelType = {
      equals: answers["fuel-type"],
      mode: "insensitive",
    };
  }

  if (answers["brand"] && answers["brand"] !== "No Preference") {
    where.make = {
      equals: answers["brand"],
      mode: "insensitive",
    };
  }

  if (answers["mileage"]) {
    const m = answers["mileage"];
    if (m === "0-10,000 km") where.mileage = { lte: 10000 };
    else if (m === "10,001-30,000 km")
      where.mileage = { gte: 10001, lte: 30000 };
    else if (m === "30,001-60,000 km")
      where.mileage = { gte: 30001, lte: 60000 };
    else if (m === "60,001-100,000 km")
      where.mileage = { gte: 60001, lte: 100000 };
    else if (m === "100,001+ km") where.mileage = { gte: 100001 };
  }

  return prisma.carListing.count({ where });
}

async function buildRecommendations(
  answers: Partial<Record<QuestionId, string>>
) {
  // 1) Build the *strict* filter from answers
  let where: any = { status: "published" };

  if (answers["car-type"]) {
    where.bodyType = {
      equals: answers["car-type"],
      mode: "insensitive",
    };
  }

  if (answers["fuel-type"] && answers["fuel-type"] !== "No Preference") {
    where.fuelType = {
      equals: answers["fuel-type"],
      mode: "insensitive",
    };
  }

  if (answers["brand"] && answers["brand"] !== "No Preference") {
    where.make = {
      equals: answers["brand"],
      mode: "insensitive",
    };
  }

  if (answers["mileage"]) {
    const m = answers["mileage"];
    if (m === "0-10,000 km") where.mileage = { lte: 10000 };
    else if (m === "10,001-30,000 km")
      where.mileage = { gte: 10001, lte: 30000 };
    else if (m === "30,001-60,000 km")
      where.mileage = { gte: 30001, lte: 60000 };
    else if (m === "60,001-100,000 km")
      where.mileage = { gte: 60001, lte: 100000 };
    else if (m === "100,001+ km") where.mileage = { gte: 100001 };
  }

  // 2) Try strict filters first
  let listings = await prisma.carListing.findMany({
    where,
    orderBy: { dateAdded: "desc" },
    take: 3,
  });

  // 3) If nothing matched, progressively relax constraints

  if (listings.length === 0) {
    // drop mileage filter
    const { mileage, ...rest } = where;
    listings = await prisma.carListing.findMany({
      where: rest,
      orderBy: { dateAdded: "desc" },
      take: 3,
    });
  }

  if (listings.length === 0) {
    // keep only status + maybe brand, drop bodyType/fuelType
    const relaxed: any = { status: "published" };
    if (answers["brand"] && answers["brand"] !== "No Preference") {
      relaxed.make = {
        equals: answers["brand"],
        mode: "insensitive",
      };
    }
    listings = await prisma.carListing.findMany({
      where: relaxed,
      orderBy: { dateAdded: "desc" },
      take: 3,
    });
  }

  if (listings.length === 0) {
    // final fallback: just latest published, no user filters
    listings = await prisma.carListing.findMany({
      where: { status: "published" },
      orderBy: { dateAdded: "desc" },
      take: 3,
    });
  }

  const vehicles = listings.map((l) => ({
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
    // use thumbnail, else first image, else null
    thumbnail:
      l.thumbnail && l.thumbnail.length > 0
        ? l.thumbnail
        : l.images && l.images.length > 0
          ? l.images[0]
          : null,
    seats: l.seats ?? null,
    driveType: l.driveType ?? null,
    hasAccident: l.hasAccident ?? null,
    titleType: l.titleType ?? null,
    keyFeatures: [
      ...(l.technologyFeatures ?? []),
      ...(l.safetyFeatures ?? []),
    ].slice(0, 5),
  }));

  const { text: summary } = await generateText({
    model: groq("llama-3.1-8b-instant"),
    prompt:
      "User answers:\n" +
      JSON.stringify(answers, null, 2) +
      "\n\nMatching vehicles:\n" +
      JSON.stringify(
        vehicles.map((v) => ({
          displayName: v.displayName,
          price: v.price,
          mileage: v.mileage,
          fuelType: v.fuelType,
          bodyType: v.bodyType,
        })),
        null,
        2
      ) +
      "\n\nWrite a short, friendly summary explaining why these cars fit the user's needs.",
  });

  return {
    type: "recommendations",
    summary,
    vehicles,
  } as const;
}
