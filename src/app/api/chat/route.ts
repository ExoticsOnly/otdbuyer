// app/api/chat/route.ts
import { NextRequest, NextResponse } from "next/server";
import type { UIMessage } from "ai";
import { prisma } from "@/lib/prisma";
import type { QuestionId } from "./types";
import { createGroq } from "@ai-sdk/groq";
import { generateText } from "ai";
import { z } from "zod";

const groq = createGroq({ apiKey: process.env.GROQ_API_KEY! });

export const maxDuration = 30;

const preferenceSchema = z.object({
  carType: z.string().optional(),
  fuelType: z.string().optional(),
  condition: z.string().optional(),
  mileageBucket: z.string().optional(),
  brand: z.string().nullable().optional(), // <-- allow null
  usage: z
    .enum([
      "Daily Commute",
      "Long Trips",
      "City Only",
      "Family Use",
      "Performance",
      "Unknown",
    ])
    .optional(),
});

async function extractPreferencesFromText(text: string) {
  const { text: raw } = await generateText({
    model: groq("llama-3.1-8b-instant"),
    temperature: 0.2,
    prompt:
      "You are a car-buying assistant.\n" +
      "From the user's message, infer their preferences and respond with ONLY valid JSON.\n" +
      "The JSON object MUST have this shape (keys are optional, but values must follow these choices):\n" +
      `{
  "carType": "Sedan|SUV|Hatchback|Coupe|Truck|Unknown",
  "fuelType": "Gasoline|Diesel|Hybrid|Electric|No Preference|Unknown",
  "condition": "New|Used",
  "mileageBucket": "<10k miles - almost new with minimal mileage.|10k - 50k miles - Lightly used, well maintained.|50k - 100k miles - Affordable with moderate usage.|100k+ miles - Budget-friendly, often older models.|Unknown",
  "brand": "string or null",
  "usage": "Daily Commute|Long Trips|City Only|Family Use|Performance|Unknown"
}\n` +
      'If you are not sure about a value, use "Unknown" (or null for brand).\n' +
      "Do NOT include any explanation or extra text, only the JSON object.\n\n" +
      "User message:\n" +
      text,
  });

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    // if model fails, fall back to empty object
    return {};
  }

  // runtime validation / cleanup
  return preferenceSchema.partial().catchall(z.any()).parse(parsed);
}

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

  // Aggregate all answers from history + remember first free-text
  const allAnswers: Partial<Record<QuestionId, string>> = {};
  let firstFreeText: string | null = null;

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
        continue;
      }
    } catch {
      // non-JSON → treat as initial free text
      if (!firstFreeText) {
        firstFreeText = txt;
      }
    }
  }

  // Handle back: drop that answer
  if (backFromQuestionId) {
    delete allAnswers[backFromQuestionId];
  }

  const normalizeCarType = (raw?: string | null) => {
    if (!raw) return null;
    const v = raw.trim().toLowerCase();
    if (v.includes("suv")) return "SUV";
    if (v.includes("hatch")) return "Hatchback";
    if (v.includes("coupe")) return "Coupe";
    if (v.includes("truck") || v.includes("pickup")) return "Truck";
    if (v.includes("sedan") || v.includes("saloon")) return "Sedan";
    return null;
  };

  const normalizeCondition = (raw?: string | null) => {
    if (!raw) return null;
    const v = raw.trim().toLowerCase();
    if (v.includes("new")) return "New";
    if (v.includes("used") || v.includes("pre-owned") || v.includes("preowned"))
      return "Used";
    return null;
  };

  if (firstFreeText) {
    const prefs = await extractPreferencesFromText(firstFreeText);

    if (!allAnswers["car-type"]) {
      const ct = normalizeCarType(prefs.carType as string | undefined);
      if (ct) allAnswers["car-type"] = ct;
    }

    if (
      !allAnswers["fuel-type"] &&
      prefs.fuelType &&
      prefs.fuelType !== "Unknown"
    ) {
      allAnswers["fuel-type"] = prefs.fuelType;
    }

    if (!allAnswers.condition) {
      const cond = normalizeCondition(prefs.condition as string | undefined);
      if (cond) allAnswers.condition = cond;
    }

    if (
      !allAnswers.mileage &&
      prefs.mileageBucket &&
      prefs.mileageBucket !== "Unknown"
    ) {
      allAnswers.mileage = prefs.mileageBucket;
    }

    if (!allAnswers.brand && prefs.brand) {
      allAnswers.brand = prefs.brand;
    }

    if (!allAnswers.usage && prefs.usage && prefs.usage !== "Unknown") {
      allAnswers.usage = prefs.usage;
    }
  }

  const order: QuestionId[] = [
    "car-type",
    "fuel-type",
    "condition",
    "mileage",
    "brand-category",
    "brand",
    "usage-intent", // ask this before final usage
    "usage",
  ];

  // If no structured question yet, choose the first unanswered one
  if (!lastQuestionId && !backFromQuestionId) {
    const firstUnanswered =
      (order.find((qid) => !allAnswers[qid]) as QuestionId | undefined) ?? null;

    if (!firstUnanswered) {
      const recs = await buildRecommendations(allAnswers);
      return NextResponse.json({
        id: crypto.randomUUID(),
        role: "assistant",
        content: JSON.stringify(recs),
      });
    }

    return jsonQuestion(firstUnanswered);
  }

  // After we have at least one answer (or inferred prefs), see how many cars match so far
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

  // Otherwise, keep asking the next unanswered question (up to the last one)
  let nextId: QuestionId | null = null;

  if (backFromQuestionId) {
    // user hit Back: go to previous in order, regardless of answers
    const idx = order.indexOf(backFromQuestionId);
    nextId = idx > 0 ? order[idx - 1] : "car-type";
  } else {
    // find the first question in order that does NOT have an answer yet
    nextId =
      (order.find((qid) => !allAnswers[qid]) as QuestionId | undefined) ?? null;
  }

  // if everything is answered, just build recommendations
  if (!nextId) {
    const recs = await buildRecommendations(allAnswers);
    return NextResponse.json({
      id: crypto.randomUUID(),
      role: "assistant",
      content: JSON.stringify(recs),
    });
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
      options: ["Sedan", "SUV", "Hatchback", "Coupe", "Truck", "No Preference"],
    },
    "fuel-type": {
      question: "What fuel type do you prefer?",
      options: ["Gasoline", "Diesel", "Hybrid", "Electric", "No Preference"],
    },
    condition: {
      question: "Do you want a new or used car?",
      options: ["New", "Used"],
    },
    mileage: {
      question: "What mileage range are you comfortable with?",
      options: [
        "<10k miles - almost new with minimal mileage.",
        "10k - 50k miles - Lightly used, well maintained.",
        "50k - 100k miles - Affordable with moderate usage.",
        "100k+ miles - Budget-friendly, often older models.",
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
    if (m === "<10k miles - almost new with minimal mileage.")
      where.mileage = { lte: 10000 };
    else if (m === "10k - 50k miles - Lightly used, well maintained.")
      where.mileage = { gte: 10001, lte: 50000 };
    else if (m === "50k - 100k miles - Affordable with moderate usage.")
      where.mileage = { gte: 50001, lte: 100000 };
    else if (m === "100k+ miles - Budget-friendly, often older models.")
      where.mileage = { gte: 100001 };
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
    if (m === "<10k miles - almost new with minimal mileage.")
      where.mileage = { lte: 10000 };
    else if (m === "10k - 50k miles - Lightly used, well maintained.")
      where.mileage = { gte: 10001, lte: 50000 };
    else if (m === "50k - 100k miles - Affordable with moderate usage.")
      where.mileage = { gte: 50001, lte: 100000 };
    else if (m === "100k+ miles - Budget-friendly, often older models.")
      where.mileage = { gte: 100001 };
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
