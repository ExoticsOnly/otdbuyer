import { Groq } from "groq-sdk";

export async function POST(req: Request) {
  const body = await req.json();
  const { prompt, apiKey } = body;

  // Initialize Groq client with API key from environment or request body
  const groq = apiKey ? new Groq({ apiKey }) : new Groq();

  try {
    const chatCompletion = await groq.chat.completions.create({
      messages: prompt,
      model: "openai/gpt-oss-120b", // Closest available Groq model to GPT-3.5-turbo
      temperature: 1,
      top_p: 1,
      frequency_penalty: 0,
      presence_penalty: 0,
      stream: false,
      reasoning_effort: "medium",
      stop: null,
      max_completion_tokens: 8192,
    });

    const generatedContent = chatCompletion.choices[0]?.message?.content;

    return new Response(JSON.stringify(generatedContent));
  } catch (error: any) {
    return new Response(
      JSON.stringify(error.error?.message || "Unknown error"),
      { status: 500 }
    );
  }
}
