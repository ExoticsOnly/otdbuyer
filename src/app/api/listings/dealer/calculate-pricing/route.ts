// app/api/listings/dealer/calculate-pricing/route.ts
import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const vehicleData = await req.json();

    // Build a comprehensive prompt with all vehicle details
    const prompt = `You are an expert automotive pricing analyst specializing in dealer pricing strategies. Based on the following vehicle details, provide:
1. A recommended listing price range (min and max) for a dealer to list this vehicle
2. A fair "Out The Door" (OTD) price estimate including taxes, fees, and registration costs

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
- Tires Condition: ${vehicleData.tiresLastReplaced || "Unknown"}

Safety Features:
${vehicleData.safetyFeatures?.length > 0 ? vehicleData.safetyFeatures.join(", ") : "None specified"}

Package Options:
${vehicleData.packageOptions?.length > 0 ? vehicleData.packageOptions.join(", ") : "None specified"}

Additional Information:
${vehicleData.exteriorCondition ? `- Exterior Condition: ${JSON.stringify(vehicleData.exteriorCondition)}` : ""}
${vehicleData.mechanicalCondition ? `- Mechanical Condition: ${JSON.stringify(vehicleData.mechanicalCondition)}` : ""}
${vehicleData.interiorCondition ? `- Interior Condition: ${JSON.stringify(vehicleData.interiorCondition)}` : ""}

Please provide:
1. A recommended listing price range (min and max) - this is the price the dealer should list the vehicle at
2. An estimated Out The Door (OTD) price - this includes the listing price plus taxes, fees, and registration
3. Estimated sales tax percentage (based on typical rates)
4. Estimated registration fee
5. Brief justification for the pricing

Return your response in the following JSON format:
{
  "listingPriceMin": <number>,
  "listingPriceMax": <number>,
  "otdPrice": <number>,
  "salesTaxRate": <number between 0 and 1, e.g., 0.0725 for 7.25%>,
  "registrationFee": <number>,
  "confidence": "<high|medium|low>",
  "justification": "<your explanation in 2-3 sentences>"
}`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are an expert automotive pricing analyst with deep knowledge of dealer pricing strategies, used car markets, depreciation, regional pricing variations, and typical taxes and fees. Provide accurate, competitive pricing recommendations.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: { type: "json_object" },
      temperature: 0.3,
    });

    const responseContent = completion.choices[0]?.message?.content;

    if (!responseContent) {
      throw new Error("No response from OpenAI");
    }

    const pricing = JSON.parse(responseContent);

    return NextResponse.json({
      success: true,
      pricing: {
        listingPriceMin: pricing.listingPriceMin,
        listingPriceMax: pricing.listingPriceMax,
        otdPrice: pricing.otdPrice,
        salesTaxRate: pricing.salesTaxRate,
        registrationFee: pricing.registrationFee,
        confidence: pricing.confidence,
        justification: pricing.justification,
      },
      usage: {
        promptTokens: completion.usage?.prompt_tokens,
        completionTokens: completion.usage?.completion_tokens,
        totalTokens: completion.usage?.total_tokens,
      },
    });
  } catch (error) {
    console.error("Error calculating pricing:", error);
    return NextResponse.json(
      {
        error: "Failed to calculate pricing",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
