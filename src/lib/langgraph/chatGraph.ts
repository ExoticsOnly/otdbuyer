// lib/langgraph/chatGraph.ts
import { Annotation, StateGraph, END } from "@langchain/langgraph";
import prisma from "@/lib/prisma";
import type { QuestionId } from "@/app/api/chat/types";
import { z } from "zod";

// ---- State ----

export const ChatState = Annotation.Root({
  lastUserText: {
    value: (x: string) => x,
    default: () => "",
  },
  // keep for reference / debug, but do NOT use to advance steps
  lastQuestionId: {
    value: (x: QuestionId | null) => x,
    default: () => null,
  },
  answers: {
    value: (
      x: Partial<Record<QuestionId, string>>,
      y: Partial<Record<QuestionId, string>>,
    ) => ({
      ...x,
      ...y,
    }),
    default: () => ({}),
  },
  assistantJson: {
    value: (x: any) => x,
    default: () => null,
  },
} as unknown as any);

type ChatStateType = typeof ChatState.State;

const UserPayloadSchema = z.union([
  z.object({
    questionId: z.enum([
      "car-type",
      "fuel-type",
      "condition",
      "brand-category",
      "mileage",
      "brand",
      "usage-intent",
      "usage",
    ]),
    answer: z.any(),
  }),
  z.object({
    backFromQuestionId: z.enum([
      "car-type",
      "fuel-type",
      "condition",
      "brand-category",
      "mileage",
      "brand",
      "usage-intent",
      "usage",
    ]),
  }),
]);

type ParsedForward = z.infer<typeof UserPayloadSchema> & {
  questionId?: QuestionId;
};

// ---- Node 1: ingest user, update answers and lastQuestionId (for debugging) ----
async function ingestUser(
  state: ChatStateType,
): Promise<Partial<ChatStateType>> {
  const raw = state.lastUserText;
  const updatedAnswers: Partial<Record<QuestionId, string>> = {
    ...state.answers,
  };

  let lastQuestionId: QuestionId | null = null;

  try {
    const parsed = UserPayloadSchema.parse(JSON.parse(raw)) as ParsedForward;
    if ("questionId" in parsed && "answer" in parsed) {
      lastQuestionId = parsed.questionId!;
      updatedAnswers[parsed.questionId!] = String(parsed.answer);
    } else if ("backFromQuestionId" in parsed) {
      delete updatedAnswers[parsed.backFromQuestionId];
      lastQuestionId = null; // force start from first question again
    }
  } catch {
    // initial free text → no questionId yet
    lastQuestionId = null;
  }

  return {
    lastQuestionId,
    answers: updatedAnswers,
  };
}

// ---- Node 2: final step → fetch cars + recommendations ----
async function fetchAndBuildRecommendations(
  state: ChatStateType,
): Promise<Partial<ChatStateType>> {
  // When last message was "usage", ingestUser will set lastQuestionId to "usage"
  if (state.lastQuestionId !== "usage") {
    return {};
  }

  const answers: any = state.answers;
  const where: any = { status: "published" };

  if (answers["car-type"]) where.bodyType = answers["car-type"];
  if (answers["fuel-type"]) where.fuelType = answers["fuel-type"];
  if (answers["brand"] && answers["brand"] !== "No Preference") {
    where.make = answers["brand"];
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

  const listings = await prisma.carListing.findMany({
    where,
    orderBy: { dateAdded: "desc" },
    take: 3,
  });

  const vehicles = listings.map((l) => ({
    id: l.id,
    displayName:
      `${l.year ?? ""} ${l.make ?? ""} ${l.model ?? ""}`.trim() || "Vehicle",
    make: l.make ?? "",
    model: l.model ?? "",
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
    thumbnail: l.thumbnail ?? null,
    seats: l.seats ?? null,
    driveType: l.driveType ?? null,
    hasAccident: l.hasAccident ?? null,
    titleType: l.titleType ?? null,
    keyFeatures: [
      ...(l.technologyFeatures ?? []),
      ...(l.safetyFeatures ?? []),
    ].slice(0, 5),
  }));

  const summary =
    `Here are vehicles that match your preferences across car type, fuel, condition, mileage, brand and usage. ` +
    `You chose: car-type=${answers["car-type"] ?? "—"}, fuel=${
      answers["fuel-type"] ?? "—"
    }, ` +
    `condition=${answers["condition"] ?? "—"}, mileage=${
      answers["mileage"] ?? "—"
    }, ` +
    `brand=${answers["brand"] ?? "—"}, usage=${answers["usage"] ?? "—"}.`;

  return {
    assistantJson: {
      type: "recommendations",
      summary,
      vehicles,
    },
  };
}

// ---- Node 3: compute NEXT question based ONLY on the last turn ----
async function computeNextQuestion(
  state: ChatStateType,
): Promise<Partial<ChatStateType>> {
  if (state.assistantJson) return {}; // recommendations already set

  const raw = state.lastUserText;
  let lastQ: QuestionId | null = null;

  try {
    const parsed = UserPayloadSchema.parse(JSON.parse(raw)) as ParsedForward;
    if ("questionId" in parsed) {
      lastQ = parsed.questionId!;
    }
  } catch {
    lastQ = null;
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

  const answers = state.answers as Partial<Record<QuestionId, string>>;

  let nextId: QuestionId | null;
  if (lastQ === null) {
    nextId =
      (order.find((qid) => !answers[qid]) as QuestionId | undefined) ??
      "car-type";
  } else {
    nextId =
      (order.find((qid) => !answers[qid]) as QuestionId | undefined) ?? null;
  }

  // if everything is answered, do nothing (maybeFetchRecs will handle recs)
  if (!nextId) return {};

  const questionMap: Record<QuestionId, { question: string; options: any[] }> =
    {
      "car-type": {
        question: "What type of car are you looking for?",
        options: [
          "Sedan",
          "SUV",
          "Hatchback",
          "Coupe",
          "Truck",
          "No Preference",
        ],
      },
      "fuel-type": {
        question: "What fuel type do you prefer?",
        options: ["Gasoline", "Diesel", "Hybrid", "Electric", "No Preference"],
      },
      condition: {
        question: "Do you want a new or used car?",
        options: ["New", "Used", "Certified Pre-Owned", "No Preference"],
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
      "brand-category": {
        question: "Which brand do you prefer?",
        options: [
          {
            label: "American",
            description: "Ford, Chevrolet, etc.",
            value: "American",
          },
          {
            label: "Japanese",
            description: "Toyota, Honda, reliable and popular.",
            value: "Japanese",
          },
          {
            label: "German",
            description: "BMW, Mercedes, known for luxury.",
            value: "German",
          },
          {
            label: "Korean",
            description: "Hyundai, Kia, innovative and affordable.",
            value: "Korean",
          },
          {
            label: "Any",
            description: "Open to exploring all brands.",
            value: "Any",
          },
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
          {
            label: "Family",
            description: "Roomy and safe for family trips.",
            value: "Family",
          },
          {
            label: "Work",
            description: "Reliable for professional use and commuting.",
            value: "Work",
          },
          {
            label: "Fun",
            description: "Exciting and sporty for enjoyment.",
            value: "Fun",
          },
          {
            label: "Commuting",
            description: "Efficient and easy to drive daily.",
            value: "Commuting",
          },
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

  const { question, options } = questionMap[nextId];

  return {
    assistantJson: {
      type: "question",
      id: nextId,
      question,
      options,
      showBack: true,
    },
  };
}

// ---- Graph wiring ----

const graph = new StateGraph(ChatState)
  .addNode("ingest", ingestUser)
  .addNode("maybeFetchRecs", fetchAndBuildRecommendations)
  .addNode("nextQuestion", computeNextQuestion);

graph.setEntryPoint("ingest");
graph.addEdge("ingest", "maybeFetchRecs");
graph.addEdge("maybeFetchRecs", "nextQuestion");
graph.addEdge("nextQuestion", END);

export const chatGraph = graph.compile();
