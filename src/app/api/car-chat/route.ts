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

  // Find last user message for intent checks
  const lastUserMessage =
    messages
      .slice()
      .reverse()
      .find((m) => m.role === "user")?.content ?? "";
  const lastUserLower = lastUserMessage.toLowerCase();

  const userAsksDealer =
    lastUserLower.includes("contact the dealer") ||
    lastUserLower.includes("contact dealer") ||
    lastUserLower.includes("talk to the dealer") ||
    lastUserLower.includes("call the dealer") ||
    lastUserLower.includes("reach the dealer") ||
    lastUserLower.includes("how do i contact") ||
    lastUserLower.includes("how to contact") ||
    lastUserLower.includes("dealer phone") ||
    lastUserLower.includes("dealer email");

  // If user explicitly asks how to contact the dealer → always show Connect button
  if (userAsksDealer) {
    return NextResponse.json({
      text: "You can contact the dealer directly using the Connect button below.",
      showConnectCTA: true,
    });
  }

  // Safety – if somehow listing is missing, still respond generically
  if (!listing) {
    const { text } = await generateText({
      model: groq("llama-3.1-8b-instant"),
      temperature: 0.3,
      prompt:
        "You are a car-buying assistant. The car details are unknown, so keep answers generic and brief (2–4 sentences).\n\n" +
        messages
          .map(
            (m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`
          )
          .join("\n") +
        "\n\nAnswer the last user question concisely.",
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
    `- Seller type: ${l.sellerType ?? "Unknown"}\n` +
    `- Dealer: ${l.dealerName ?? "Unknown"} (${l.dealerAddress ?? "Address unknown"})\n` +
    `- Features: ${(l.features ?? []).slice(0, 20).join(", ") || "Not specified"}\n\n`;

  const convo =
    messages
      .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content}`)
      .join("\n") + "\n";

  const { text } = await generateText({
    model: groq("llama-3.1-8b-instant"), // keep this model, just prompted better
    temperature: 0.3,
    prompt:
      carContext +
      `Your job:\n` +
      `- Give a clear, honest judgment about this specific car and whether it's a good deal.\n` +
      `- Mention 1–3 key pros and 1–2 cons based on the details.\n` +
      `- Keep the answer VERY SHORT: at most 3 short paragraphs OR 6 sentences total (prefer 2–4 sentences).\n` +
      `- If the user wants to buy or proceed (e.g. "I want this car", "I want to buy", "I'm ready", "go ahead"), end with a line like: "If you’d like to move forward, tap Connect to contact the dealer.".\n\n` +
      `Conversation so far:\n` +
      convo +
      `\nAnswer the user's last message now, following the brevity rules above.\n`,
  });

  const lower = text.toLowerCase();

  const userSoundsReady =
    lastUserLower.includes("i want this car") ||
    lastUserLower.includes("i want to buy") ||
    lastUserLower.includes("want to buy this") ||
    lastUserLower.includes("i'm ready") ||
    lastUserLower.includes("im ready") ||
    lastUserLower.includes("go ahead") ||
    lastUserLower.includes("proceed") ||
    lastUserLower.includes("let's do it") ||
    lastUserLower.includes("lets do it");

  const assistantSuggestsDealer =
    lower.includes("contact the dealer") ||
    lower.includes("reach out to the dealer") ||
    lower.includes("talk to the dealer") ||
    lower.includes("tap connect") ||
    lower.includes("click connect") ||
    lower.includes("use the connect button");

  const showConnectCTA = userSoundsReady || assistantSuggestsDealer;

  return NextResponse.json({ text, showConnectCTA });
}
