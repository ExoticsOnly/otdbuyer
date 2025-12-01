// app/api/chat/route.ts
import { createGroq } from "@ai-sdk/groq";
import { convertToCoreMessages, streamText, type UIMessage } from "ai";
import { prisma } from "@/lib/prisma"; // adjust path if needed

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
});

export const maxDuration = 30;

type QuestionId =
  | "car-type"
  | "fuel-type"
  | "condition"
  | "mileage"
  | "brand"
  | "usage";

type AnswersMap = Partial<Record<QuestionId, string>>;

function extractAnswers(messages: UIMessage[]): AnswersMap {
  const answers: AnswersMap = {};

  for (const m of messages) {
    if (m.role !== "user") continue;

    const anyMsg = m as any;
    const text =
      typeof anyMsg.text === "string"
        ? anyMsg.text
        : typeof anyMsg.content === "string"
          ? anyMsg.content
          : null;

    if (!text) continue;

    try {
      const parsed = JSON.parse(text);
      if (
        parsed &&
        typeof parsed === "object" &&
        typeof parsed.questionId === "string" &&
        typeof parsed.answer !== "undefined"
      ) {
        const qid = parsed.questionId as QuestionId;
        answers[qid] = String(parsed.answer);
      }
    } catch {
      // ignore non‑JSON user messages
    }
  }

  return answers;
}

const BASE_SYSTEM_PROMPT = `
You are OutTheDoor's AI vehicle recommendation assistant.

You MUST follow this exact, linear 6-step flow.
For EACH user answer, you MUST respond with EXACTLY ONE JSON object and NOTHING else in the same turn.

User messages are provided as:
1) Initial free-text preference, like "I want a BMW".
2) Then, for all multiple-choice steps, the LAST user message TEXT is a JSON object:
   {
     "questionId": "car-type" | "fuel-type" | "condition" | "mileage" | "brand" | "usage",
     "answer": "one of the options you provided"
   }

Optionally, the user can go back using:
   { "backFromQuestionId": "car-type" | "fuel-type" | "condition" | "mileage" | "brand" | "usage" }

You MUST:
- Look at the LAST user message.
- If its text is valid JSON with a "questionId", read questionId and answer from that JSON.
- If its text is valid JSON with "backFromQuestionId", you can adjust your summary logic, but you MUST still follow the 6-step forward flow in order.
- If its text is NOT valid JSON (e.g. natural language like "I want a BMW"), treat it as the initial preference before step 1 and then send the Step 1 car-type question.
- Immediately send the JSON for the NEXT step in the SAME response.
- NEVER wait for a second click to move to the next step.
- NEVER send an empty message or any assistant response that is not JSON.

Valid assistant responses:

1) Question step:
{
  "type": "question",
  "id": "car-type" | "fuel-type" | "condition" | "mileage" | "brand" | "usage",
  "question": "string",
  "options": [ "string", ... ],
  "showBack": true
}

2) Final recommendations:
{
  "type": "recommendations",
  "summary": "short friendly summary of user's choices and what you found",
  "vehicles": [ ... ]
}

Flow logic:

- If the LAST user message text is NOT JSON with "questionId":
  -> send Step 1 "car-type" question JSON.

- If the LAST user message has questionId "car-type":
  -> send Step 2 "fuel-type" question JSON.

- If the LAST user message has questionId "fuel-type":
  -> send Step 3 "condition" question JSON.

- If the LAST user message has questionId "condition":
  -> send Step 4 "mileage" question JSON.

- If the LAST user message has questionId "mileage":
  -> send Step 5 "brand" question JSON.

- If the LAST user message has questionId "brand":
  -> send Step 6 "usage" question JSON.

- If the LAST user message has questionId "usage":
  -> send a single "recommendations" JSON object.

After sending "recommendations":
- Do NOT ask more questions.
- "summary" should briefly restate all six answers.
`;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();
  const coreMessages = convertToCoreMessages(messages);

  // Figure out what the last user did.
  const lastUser = [...messages].reverse().find((m) => m.role === "user") as
    | (UIMessage & { text?: string; content?: string })
    | undefined;

  let lastQuestionId: QuestionId | null = null;
  if (lastUser) {
    const raw =
      typeof lastUser.text === "string"
        ? lastUser.text
        : typeof lastUser.content === "string"
          ? lastUser.content
          : null;
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed.questionId === "string") {
          lastQuestionId = parsed.questionId as QuestionId;
        }
      } catch {
        // ignore
      }
    }
  }

  let systemPrompt = BASE_SYSTEM_PROMPT;

  // If final step (usage) was just answered, fetch real vehicles from CarListing
  // and embed them into the system prompt so the model must use them.
  if (lastQuestionId === "usage") {
    const answers = extractAnswers(messages);

    const where: any = {
      status: "published",
    };

    if (answers["car-type"]) {
      where.bodyType = answers["car-type"];
    }

    if (answers["fuel-type"]) {
      where.fuelType = answers["fuel-type"];
    }

    if (answers["brand"] && answers["brand"] !== "No Preference") {
      where.make = answers["brand"];
    }

    if (answers["mileage"]) {
      const m = answers["mileage"];
      if (m === "0-10,000 km") {
        where.mileage = { lte: 10000 };
      } else if (m === "10,001-30,000 km") {
        where.mileage = { gte: 10001, lte: 30000 };
      } else if (m === "30,001-60,000 km") {
        where.mileage = { gte: 30001, lte: 60000 };
      } else if (m === "60,001-100,000 km") {
        where.mileage = { gte: 60001, lte: 100000 };
      } else if (m === "100,001+ km") {
        where.mileage = { gte: 100001 };
      }
    }

    const listings = await prisma.carListing.findMany({
      where,
      orderBy: { dateAdded: "desc" },
      take: 3,
    }); // [web:82][web:107]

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

    const vehiclesJson = JSON.stringify(vehicles);

    systemPrompt =
      BASE_SYSTEM_PROMPT +
      `

You have already received all 6 answers from the user.

Here is the EXACT vehicles array from the database (CarListing table):
VEHICLES_FROM_DB = ${vehiclesJson}

When you send the final "recommendations" JSON object:
- Set its "vehicles" field to EXACTLY VEHICLES_FROM_DB.
- Do NOT add, remove, or modify any vehicles.
- Only customize the "summary" field based on the user's answers and these vehicles.
`;
  }

  const result = streamText({
    model: groq("llama-3.1-8b-instant"),
    system: systemPrompt,
    messages: coreMessages,
    temperature: 0,
    onError: (err) => {
      console.error("streamText error", err);
    },
  }); // [web:75]

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
  });
}
