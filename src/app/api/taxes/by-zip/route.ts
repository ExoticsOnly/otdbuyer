// app/api/taxes/by-zip/route.ts
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma"; // Adjust path to your prisma instance
import { Groq } from "groq-sdk";

const groq = new Groq();

// Helper to clean markdown from LLM response
function cleanJsonResponse(content: string): string {
  let cleaned = content.trim();
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?[\r\n]*/, "");
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.replace(/[\r\n]*```$/, "");
  }
  return cleaned.trim();
}

// Use LLM to get detailed tax breakdown
async function fetchTaxFromLLM(zipCode: string) {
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
            `For US ZIP code ${zipCode}, provide the tax breakdown for vehicle purchases.\n\n` +
            "Return ONLY this JSON format:\n" +
            "{\n" +
            '  "state": "<state name>",\n' +
            '  "city": "<city name>",\n' +
            '  "county": "<county name>",\n' +
            '  "cityTaxRate": <number between 0 and 1>,\n' +
            '  "countyTaxRate": <number between 0 and 1>,\n' +
            '  "stateTaxRate": <number between 0 and 1>,\n' +
            '  "combinedTaxRate": <sum of all tax rates>,\n' +
            '  "registrationFee": <number in dollars>\n' +
            "}",
        },
      ],
      model: "llama-3.3-70b-versatile",
      temperature: 0.2,
      max_tokens: 256,
    });

    const content = response.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error("No response from LLM");

    const jsonStr = cleanJsonResponse(content);
    const data = JSON.parse(jsonStr);

    return {
      state: data.state || "Unknown",
      city: data.city || null,
      county: data.county || null,
      cityTaxRate: data.cityTaxRate || 0,
      countyTaxRate: data.countyTaxRate || 0,
      stateTaxRate: data.stateTaxRate || 0.05,
      combinedTaxRate:
        data.combinedTaxRate ||
        data.cityTaxRate + data.countyTaxRate + data.stateTaxRate ||
        0.07,
      registrationFee: data.registrationFee || 400,
    };
  } catch (error) {
    console.error("Error fetching tax from LLM:", error);
    return {
      state: "Unknown",
      city: null,
      county: null,
      cityTaxRate: 0,
      countyTaxRate: 0,
      stateTaxRate: 0.07,
      combinedTaxRate: 0.07,
      registrationFee: 400,
    };
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const zipCode = searchParams.get("zipCode");

    if (!zipCode || !/^\d{5}$/.test(zipCode)) {
      return NextResponse.json(
        { success: false, error: "Valid 5-digit zip code required" },
        { status: 400 },
      );
    }

    // 1. Check if tax data exists in database
    let taxData = await prisma.zipCodeTax.findUnique({
      where: { zipCode },
    });

    // 2. If not found, fetch from LLM and save
    if (!taxData) {
      console.log(`Tax data not found for ${zipCode}, fetching from LLM...`);

      const llmTaxData = await fetchTaxFromLLM(zipCode);

      // Save to database
      taxData = await prisma.zipCodeTax.create({
        data: {
          zipCode,
          ...llmTaxData,
        },
      });

      console.log(`Saved tax data for ${zipCode} to database`);
    } else {
      console.log(`Found existing tax data for ${zipCode} in database`);
    }

    return NextResponse.json({
      success: true,
      data: {
        zipCode: taxData.zipCode,
        state: taxData.state,
        city: taxData.city,
        county: taxData.county,
        cityTaxRate: taxData.cityTaxRate,
        countyTaxRate: taxData.countyTaxRate,
        stateTaxRate: taxData.stateTaxRate,
        combinedTaxRate: taxData.combinedTaxRate,
        registrationFee: taxData.registrationFee,
      },
    });
  } catch (error) {
    console.error("Error in tax lookup:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch tax data",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
