// app/api/car-chat/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createGroq } from "@ai-sdk/groq";
import { generateText } from "ai";

const groq = createGroq({ apiKey: process.env.GROQ_API_KEY! });

export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  if (!body) {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const { messages, listing } = body as {
    messages: { role: "user" | "assistant"; content: string }[];
    listing?: any;
  };

  // Safety – if somehow listing is missing, still respond
  if (!listing) {
    const { text } = await generateText({
      model: groq("gpt-4.1-mini"),
      temperature: 0.3,
      prompt:
        "You are a car-buying assistant. The car details are unknown, so keep answers generic.\n\n" +
        messages
          .map(
            (m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`
          )
          .join("\n") +
        "\n\nAnswer the last user question.",
    });
    return NextResponse.json({ text, showConnectCTA: false });
  }

const l = listing;
const price = l.listingPrice ?? l.otdPrice ?? null;

const carContext =
  `You are helping the user evaluate ONE specific car listing.\n` +
  `Use ONLY the details below to answer questions. Do NOT ask the user again for make, model, year, mileage, or price – you already know them.\n\n` +
  `Car details:\n` +
  `- Year: ${l.year ?? "Unknown"}\n` +
  `- Make: ${l.make ?? "Unknown"}\n` +
  `- Model: ${l.model ?? "Unknown"}\n` +
  `- Trim: ${l.trim ?? "Unknown"}\n` +
  `- Body type: ${l.bodyType ?? "Unknown"}\n` +
  `- Drive type: ${l.driveType ?? "Unknown"}\n` +
  `- Fuel type: ${l.fuelType ?? "Unknown"}\n` +
  `- Transmission: ${l.transmission ?? "Unknown"}\n` +
  `- Mileage: ${l.mileage ?? "Unknown"}\n` +
  `- Listing price: ${price ?? "Unknown"}\n` +
  `- Condition: ${l.condition ?? "Unknown"}\n` +
  `- Owners: ${l.owners ?? "Unknown"}\n` +
  `- Previous accidents: ${l.previousAccidents ?? "Unknown"}\n` +
  `- Service history: ${l.serviceHistory ? "Available" : "No/Unknown"}\n` +
  `- Seats: ${l.seats ?? "Unknown"}\n` +
  `- Exterior color: ${l.exteriorColor ?? "Unknown"}\n` +
  `- Interior color: ${l.interiorColor ?? "Unknown"}\n` +
  `- Features: ${(l.features ?? []).slice(0, 20).join(", ") || "Not specified"}\n\n`;

const convo =
  messages
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
    .join("\n") + "\n";

const { text } = await generateText({
  model: groq("llama-3.1-8b-instant"), // or another Groq model
  temperature: 0.3,
  prompt:
    carContext +
    `Your job:\n` +
    `- Explain in plain language whether this car is a good deal given its year, mileage, condition, and price.\n` +
    `- Explain what the car is good or bad for (e.g., daily commute, weekend fun, family use).\n` +
    `- Be concise: 2–4 short paragraphs max.\n` +
    `- If the user clearly wants to buy or proceed (e.g. "I want to buy this", "I'm ready", "Let's go ahead"), encourage them to contact the dealer.\n` +
    `  In that case, end your answer with a line like: "If you’d like to move forward, tap Connect to contact the dealer.".\n\n` +
    `Conversation so far:\n` +
    convo +
    `\nAnswer the user's last message now.\n`,
});

  const lower = text.toLowerCase();
  const showConnectCTA =
    lower.includes("contact the dealer") ||
    lower.includes("reach out to the dealer") ||
    lower.includes("talk to the dealer") ||
    lower.includes("if you are interested in this car");

  return NextResponse.json({ text, showConnectCTA });
}
