// app/api/listings/calculate-instant-offer/route.ts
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

// Calculate vehicle condition score based on form data
function calculateConditionScore(vehicleData: any): number {
    let score = 5.0;

    // Exterior condition deductions
    if (vehicleData.exteriorCondition) {
        const ext = vehicleData.exteriorCondition;

        if (ext.hasBeenRepainted) score -= 0.3;
        if (ext.hasMinorDefects) score -= 0.2;
        if (ext.hasSignificantDamage) score -= 0.8;
        if (ext.windshieldReplacement) score -= 0.1;
        if (ext.windowMirrorLightDamage) score -= 0.2;

        if (ext.minorDefectTypes && ext.minorDefectTypes.length > 2) score -= 0.2;
        if (ext.damageLocations && ext.damageLocations.length > 1) score -= 0.3;
    }

    // Mechanical condition deductions
    if (vehicleData.mechanicalCondition) {
        const mech = vehicleData.mechanicalCondition;

        if (mech.hasMechanicalIssues) score -= 0.5;
        if (mech.hasFluidLeaks) score -= 0.4;
        if (mech.hasAftermarketParts) score -= 0.1;
    }

    // Interior condition deductions
    if (vehicleData.interiorCondition) {
        const int = vehicleData.interiorCondition;

        if (int.hasBeenSmokedIn) score -= 0.4;
        if (int.hasSeatDamage) score -= 0.3;
        if (int.hasInteriorDamage) score -= 0.3;
    }

    // Title and history deductions
    if (vehicleData.hasAccident) score -= 0.5;
    if (vehicleData.titleType && vehicleData.titleType.toLowerCase() !== "clean") score -= 0.7;
    if (vehicleData.isStolen) score -= 2.0;

    // Tire and maintenance deductions
    if (vehicleData.hasTireIssues) score -= 0.2;
    if (vehicleData.hasWheelIssues) score -= 0.2;

    // Key deductions
    if (vehicleData.numberOfKeys === "1") score -= 0.1;
    if (vehicleData.numberOfKeys === "0" || vehicleData.numberOfKeys === "None") score -= 0.3;

    // Mileage-based deductions
    const year = parseInt(vehicleData.year) || new Date().getFullYear();
    const vehicleAge = new Date().getFullYear() - year;
    const mileage = parseInt(vehicleData.mileage) || 0;
    const expectedMileage = vehicleAge * 12000;

    if (mileage > expectedMileage * 1.5) score -= 0.4;
    else if (mileage > expectedMileage * 1.2) score -= 0.2;

    return Math.max(0.5, Math.min(5.0, score));
}


function extractJson(text: string): any {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new Error("No JSON object found in response");
    return JSON.parse(match[0]);
}


export async function POST(req: Request) {
    try {
        const vehicleData = await req.json();

        const conditionScore = calculateConditionScore(vehicleData);

        const prompt =
            "You are an automotive instant cash offer expert. Based on the vehicle details and condition, provide a fair instant cash offer amount.\n\n" +
            "Vehicle Details:\n" +
            "- Year: " + (vehicleData.year || "Unknown") + "\n" +
            "- Make: " + (vehicleData.make || "Unknown") + "\n" +
            "- Model: " + (vehicleData.model || "Unknown") + "\n" +
            "- Trim: " + (vehicleData.trim || "Unknown") + "\n" +
            "- Mileage: " + (vehicleData.mileage || "Unknown") + " miles\n" +
            "- VIN: " + (vehicleData.vin || "Not provided") + "\n\n" +
            "Specifications:\n" +
            "- Engine: " + (vehicleData.engine || "Unknown") + "\n" +
            "- Transmission: " + (vehicleData.transmission || "Unknown") + "\n" +
            "- Drive Type: " + (vehicleData.driveType || "Unknown") + "\n" +
            "- Body Style: " + (vehicleData.style || "Unknown") + "\n" +
            "- Exterior Color: " + (vehicleData.exteriorColor || "Unknown") + "\n" +
            "- Interior Color: " + (vehicleData.interiorColor || "Unknown") + "\n\n" +
            "Condition Assessment:\n" +
            "- Overall Condition Score: " + conditionScore.toFixed(1) + "/5.0\n" +
            "- Title Type: " + (vehicleData.titleType || "Unknown") + "\n" +
            "- Accident History: " + (vehicleData.hasAccident ? "Yes" : "No") + "\n" +
            "- Has Been Repainted: " + (vehicleData.exteriorCondition?.hasBeenRepainted ? "Yes" : "No") + "\n" +
            "- Has Mechanical Issues: " + (vehicleData.mechanicalCondition?.hasMechanicalIssues ? "Yes" : "No") + "\n" +
            "- Smoked In: " + (vehicleData.interiorCondition?.hasBeenSmokedIn ? "Yes" : "No") + "\n" +
            "- Number of Keys: " + (vehicleData.numberOfKeys || "Unknown") + "\n\n" +
            "Additional Factors:\n" +
            "- ZIP Code: " + (vehicleData.zipCode || "Unknown") + "\n" +
            "- Package Options: " +
            (vehicleData.packageOptions?.length ? vehicleData.packageOptions.join(", ") : "None") +
            "\n\n" +
            "Return ONLY a JSON object with the instant cash offer:\n" +
            "{\n" +
            '  "offerAmount": <number>,\n' +
            '  "offerReasoning": "<1-2 sentences explaining the offer>"\n' +
            "}";

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content:
                        "You are an automotive valuation expert. Respond ONLY with valid minified JSON.",
                },
                { role: "user", content: prompt },
            ],
            model: "llama-3.3-70b-versatile",
            temperature: 0.2,
            max_tokens: 256,
            response_format: { type: "json_object" }, // 🔥 THIS IS THE KEY
        });

        const responseContent = chatCompletion.choices?.[0]?.message?.content;

        if (!responseContent) {
            throw new Error("No response from Groq");
        }

        const offerData = extractJson(responseContent);

        return Response.json({
            success: true,
            offer: {
                offerAmount: offerData.offerAmount,
                conditionScore: Number(conditionScore.toFixed(1)),
                offerReasoning: offerData.offerReasoning,
                vehicleDetails: {
                    year: vehicleData.year,
                    make: vehicleData.make,
                    model: vehicleData.model,
                    trim: vehicleData.trim,
                    mileage: vehicleData.mileage,
                    exteriorColor: vehicleData.exteriorColor,
                    zipCode: vehicleData.zipCode,
                },
            },
        });
    } catch (error) {
        console.error("Error calculating instant offer:", error);
        return Response.json(
            {
                success: false,
                error: "Failed to calculate instant offer",
                details: error instanceof Error ? error.message : String(error),
            },
            { status: 500 }
        );
    }
}
