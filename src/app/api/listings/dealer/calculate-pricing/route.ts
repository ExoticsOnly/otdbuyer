// app/api/listings/dealer/calculate-pricing/route.ts
import { Groq } from "groq-sdk";

const groq = new Groq();

// Helper to clean markdown code blocks from LLM response
function cleanJsonResponse(content: string): string {
  let cleaned = content.trim();

  // Remove opening ``` or ```json
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?[\r\n]*/, "");
  }

  // Remove closing ```
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.replace(/[\r\n]*```$/, "");
  }

  return cleaned.trim();
}

// Use LLM to estimate tax and registration fees by ZIP code
async function estimateTaxByZip(zipCode: string): Promise<{
  salesTaxRate: number;
  registrationFee: number;
  state: string;
}> {
  try {
    const response = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You are a US tax expert. Return only valid JSON without any markdown formatting or explanation.",
        },
        {
          role: "user",
          content:
            "For US ZIP code " +
            zipCode +
            ", provide the estimated combined sales tax rate (state + local) for vehicle purchases and typical DMV/registration fees.\n\n" +
            "Return ONLY this JSON format:\n" +
            "{\n" +
            '  "state": "<state name>",\n' +
            '  "salesTaxRate": <number between 0 and 1>,\n' +
            '  "registrationFee": <number in dollars>\n' +
            "}",
        },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.2,
      max_tokens: 256,
    });

    // FIXED: correct Groq response extraction
    const content = response.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error("No response");

    const jsonStr = cleanJsonResponse(content);
    const data = JSON.parse(jsonStr);

    return {
      salesTaxRate: data.salesTaxRate || 0.07,
      registrationFee: data.registrationFee || 400,
      state: data.state || "Unknown",
    };
  } catch (error) {
    console.error("Error estimating tax:", error);
    return { salesTaxRate: 0.07, registrationFee: 400, state: "Unknown" };
  }
}

export async function POST(req: Request) {
  try {
    const data = await req.json();
    console.log("Received:", data);

    const dealerZipCode = data.dealerZipCode;
    const vehicleData = data; // or pick fields manually

    console.log("THE VEHICLE DATA", vehicleData, dealerZipCode);

    // Get ZIP code from seller information
    let zipCode: string =
      vehicleData.zipCode || vehicleData.contactZipCode || "";

    if(!zipCode || zipCode.length < 5) {
      zipCode = dealerZipCode.toString() || "";
    }


    // Default values
    let taxData = { salesTaxRate: 0.07, registrationFee: 400, state: "Unknown" };

    // Validate ZIP and estimate tax
    const zipRegex = /^\d{5}(-\d{4})?$/;
    if (zipCode && zipRegex.test(zipCode)) {
      taxData = await estimateTaxByZip(zipCode.substring(0, 5));
    }

    // Build pricing prompt
    const prompt =
      "You are an automotive pricing expert. Based on the following vehicle details, provide a recommended listing price range.\n\n" +
      "Vehicle Details:\n" +
      "- Year: " +
      (vehicleData.year || "Unknown") +
      "\n" +
      "- Make: " +
      (vehicleData.make || "Unknown") +
      "\n" +
      "- Model: " +
      (vehicleData.model || "Unknown") +
      "\n" +
      "- Trim: " +
      (vehicleData.trim || "Unknown") +
      "\n" +
      "- Mileage: " +
      (vehicleData.mileage || "Unknown") +
      " miles\n" +
      "- VIN: " +
      (vehicleData.vin || "Not provided") +
      "\n\n" +
      "Specifications:\n" +
      "- Engine: " +
      (vehicleData.engine || "Unknown") +
      "\n" +
      "- Transmission: " +
      (vehicleData.transmission || "Unknown") +
      "\n" +
      "- Drive Type: " +
      (vehicleData.driveType || "Unknown") +
      "\n" +
      "- Body Style: " +
      (vehicleData.style || "Unknown") +
      "\n" +
      "- Fuel Type: " +
      (vehicleData.fuelType || "Unknown") +
      "\n" +
      "- Exterior Color: " +
      (vehicleData.exteriorColor || "Unknown") +
      "\n" +
      "- Interior Color: " +
      (vehicleData.interiorColor || "Unknown") +
      "\n\n" +
      "Condition:\n" +
      "- Title Type: " +
      (vehicleData.titleType || "Unknown") +
      "\n" +
      "- Ownership Type: " +
      (vehicleData.ownershipType || "Unknown") +
      "\n" +
      "- Has Accident History: " +
      (vehicleData.hasAccident ? "Yes" : "No") +
      "\n" +
      "- Number of Keys: " +
      (vehicleData.numberOfKeys || "Unknown") +
      "\n" +
      "- Tires Condition: " +
      (vehicleData.tiresLastReplaced || "Unknown") +
      "\n\n" +
      "Safety Features:\n" +
      (vehicleData.safetyFeatures?.length > 0
        ? vehicleData.safetyFeatures.join(", ")
        : "None specified") +
      "\n\n" +
      "Package Options:\n" +
      (vehicleData.packageOptions?.length > 0
        ? vehicleData.packageOptions.join(", ")
        : "None specified") +
      "\n\n" +
      "Return ONLY a JSON object:\n" +
      "{\n" +
      '  "listingPriceMin": <number>,\n' +
      '  "listingPriceMax": <number>,\n' +
      '  "confidence": "<high|medium|low>",\n' +
      '  "justification": "<2-3 sentences>"\n' +
      "}";

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content:
            "You are an automotive pricing expert. Return only valid JSON without markdown formatting.",
        },
        { role: "user", content: prompt },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.3,
      max_tokens: 1024,
    });

    const responseContent = chatCompletion.choices?.[0]?.message?.content;

    if (!responseContent) {
      throw new Error("No response from Groq");
    }

    const jsonStr = cleanJsonResponse(responseContent);
    const pricing = JSON.parse(jsonStr);

    // Calculate OTD using LLM-estimated tax data
    const midPrice = Math.round(
      (pricing.listingPriceMin + pricing.listingPriceMax) / 2
    );

    const salesTax = Math.round(midPrice * taxData.salesTaxRate);
    const otdPrice = midPrice + salesTax + taxData.registrationFee;

    return Response.json({
      success: true,
      pricing: {
        listingPriceMin: pricing.listingPriceMin,
        listingPriceMax: pricing.listingPriceMax,
        otdPrice,
        salesTaxRate: taxData.salesTaxRate,
        registrationFee: taxData.registrationFee,
        state: taxData.state,
        confidence: pricing.confidence,
        justification: pricing.justification,
      },
    });
  } catch (error) {
    console.error("Error calculating pricing:", error);
    return Response.json(
      {
        success: false,
        error: "Failed to calculate pricing",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}
