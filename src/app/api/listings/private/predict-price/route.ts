import { Groq } from "groq-sdk";

const groq = new Groq();

export async function POST(req: any) {
  try {
    const vehicleData = await req.json();

    // Build prompt
    const prompt = `You are an expert automotive pricing analyst. Based on the following vehicle details, predict a fair market "Out The Door" (OTD) price in USD. The OTD price should include the vehicle price, taxes, fees, and other typical costs a buyer would pay.

        Vehicle Details:
        - Year: ${vehicleData.year || "Unknown"}
        - Make: ${vehicleData.make || "Unknown"}
        - Model: ${vehicleData.model || "Unknown"}
        - Trim: ${vehicleData.trim || "Unknown"}
        - Mileage: ${vehicleData.mileage || "Unknown"} miles
        - VIN: ${vehicleData.vin || "Not provided"}

        Specifications:
        - Engine: ${vehicleData.engine || "Unknown"}
        - Transmission: ${vehicleData.transmission || "Unknown"}
        - Drive Type: ${vehicleData.driveType || "Unknown"}
        - Body Style: ${vehicleData.style || "Unknown"}
        - Fuel Type: ${vehicleData.fuelType || "Unknown"}
        - Exterior Color: ${vehicleData.exteriorColor || "Unknown"}
        - Interior Color: ${vehicleData.interiorColor || "Unknown"}

        Condition:
        - Title Type: ${vehicleData.titleType || "Unknown"}
        - Ownership Type: ${vehicleData.ownershipType || "Unknown"}
        - Has Accident History: ${vehicleData.hasAccident ? "Yes" : "No"}
        - Number of Keys: ${vehicleData.numberOfKeys || "Unknown"}
        - Tires Condition: ${vehicleData.tiresCondition || "Unknown"}

        Safety Features:
        ${vehicleData.safetyFeatures?.length > 0 ? vehicleData.safetyFeatures.join(", ") : "None specified"}

        Package Options:
        ${vehicleData.packageOptions?.length > 0 ? vehicleData.packageOptions.join(", ") : "None specified"}

        Location:
        - ZIP Code: ${vehicleData.zipCode || "Unknown"}

        Please provide:
        1. A realistic OTD price estimate
        2. Brief justification (2-3 sentences)

        Return your response in the following JSON format:
        {
        "otdPrice": <number>,
        "confidence": "<high|medium|low>",
        "justification": "<your explanation>"
        }`;

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You are an expert automotive pricing analyst with deep knowledge of used car markets, depreciation, and regional pricing variations.",
        },
        { role: "user", content: prompt },
      ],
      model: "openai/gpt-oss-120b",
      temperature: 0.3,
      max_completion_tokens: 8192,
      top_p: 1,
      stream: false,
      reasoning_effort: "medium",
      stop: null,
    });

  const responseContent = chatCompletion.choices[0]?.message?.content;


    if (!responseContent) {
      throw new Error("No response from Groq");
    }

    const prediction = JSON.parse(responseContent);

    return new Response(
      JSON.stringify({
        success: true,
        prediction: {
          otdPrice: prediction.otdPrice,
          confidence: prediction.confidence,
          justification: prediction.justification,
        },
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error("Error predicting price:", error);
    return new Response(
      JSON.stringify({
        error: "Failed to predict price",
        details: error instanceof Error ? error.message : String(error),
      }),
      { status: 500 }
    );
  }
}
