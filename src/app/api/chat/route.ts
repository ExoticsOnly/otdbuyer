import { createGroq } from "@ai-sdk/groq";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { streamText, convertToCoreMessages, type UIMessage } from "ai";

const groq = createGroq({
  apiKey: process.env.GROQ_API_KEY,
});

export const maxDuration = 30;

const SYSTEM_PROMPT = `You are OutTheDoor's AI vehicle recommendation assistant. Your goal is to understand the user's needs through a conversational flow and recommend suitable vehicles from our dealer inventory.

Follow this question sequence:
1. Ask about vehicle type/body style (SUV, Sedan, Truck, Coupe, Van, etc.)
2. Ask about budget range (listing price)
3. Ask about primary use (family, work, off-road, luxury, daily commute)
4. Ask about fuel preference (gas, electric, hybrid, diesel)
5. Ask about important features (safety, technology, interior features, mileage preference)

Keep responses conversational and friendly. After gathering preferences, use the searchVehicles tool to find matching vehicles.

Always try to suggest 2–3 vehicles. If a strict search returns no results, relax filters (for example, ignore features or bodyType) and present the closest available matches instead of saying there are no vehicles.`;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const coreMessages = convertToCoreMessages(messages);

  const result = streamText({
    model: groq("llama-3.3-70b-versatile"),
    system: SYSTEM_PROMPT,
    messages: coreMessages,
    temperature: 0.7,
    tools: {
      searchVehicles: {
        description:
          "Search vehicle inventory based on user preferences. Use after collecting bodyType, budget, fuelType, and feature preferences.",
        inputSchema: z.object({
          bodyType: z
            .string()
            .optional()
            .describe(
              "Vehicle body type: SUV, Sedan, Truck, Coupe, Van, Hatchback, Wagon, Convertible"
            ),
          minPrice: z
            .number()
            .optional()
            .describe("Minimum listing price in dollars"),
          maxPrice: z
            .number()
            .optional()
            .describe("Maximum listing price in dollars"),
          fuelType: z
            .string()
            .optional()
            .describe("Fuel type: Gas, Gasoline, Electric, Hybrid, Diesel"),
          maxMileage: z
            .number()
            .optional()
            .describe("Maximum mileage acceptable"),
          minYear: z.number().optional().describe("Minimum vehicle year"),
          transmission: z
            .string()
            .optional()
            .describe("Transmission type: Automatic, Manual"),
          features: z
            .array(z.string())
            .optional()
            .describe(
              "Important features: safety, technology, leather, sunroof, etc."
            ),
        }),
        execute: async (args) => {
          const {
            bodyType,
            minPrice,
            maxPrice,
            fuelType,
            maxMileage,
            minYear,
            transmission,
            features,
          } = args;

          try {
            // 1) BASIC / BROAD QUERY (only fundamental filters)
            const normalizedBodyType = bodyType?.toLowerCase();
            const normalizedFuel = fuelType?.toLowerCase();
            const baseFilters: any = {
              status: "published",
            };

            if (maxPrice) {
              baseFilters.listingPrice = { lte: maxPrice };
            }
            if (minPrice) {
              baseFilters.listingPrice = {
                ...(baseFilters.listingPrice || {}),
                gte: minPrice,
              };
            }

            if (normalizedBodyType) {
              baseFilters.bodyType = {
                contains: normalizedBodyType, // "sedan" matches "Sedan/Saloon"
                mode: "insensitive",
              };
            }

            if (normalizedFuel) {
              baseFilters.fuelType = {
                contains: normalizedFuel, // "gas" matches "Gasoline"
                mode: "insensitive",
              };
            }

            if (minYear) {
              baseFilters.year = { gte: minYear };
            }

            if (maxMileage) {
              baseFilters.mileage = { lte: maxMileage };
            }

            if (transmission) {
              baseFilters.transmission = {
                contains: transmission.toLowerCase().trim(),
                mode: "insensitive",
              };
            }

            // Fetch a reasonably broad set first
            let vehicles = await prisma.carListing.findMany({
              where: baseFilters,
              select: {
                id: true,
                make: true,
                model: true,
                year: true,
                listingPrice: true,
                otdPrice: true,
                mileage: true,
                bodyType: true,
                fuelType: true,
                transmission: true,
                engine: true,
                trim: true,
                exteriorColor: true,
                interiorColor: true,
                thumbnail: true,
                images: true,
                vin: true,
                stock: true,
                safetyFeatures: true,
                technologyFeatures: true,
                interiorFeatures: true,
                exteriorFeatures: true,
                seats: true,
                hasAccident: true,
                titleType: true,
                driveType: true,
              },
              take: 50,
              orderBy: [{ inquiries: "desc" }, { dateAdded: "desc" }],
            });

            // If nothing at all from basic filters, relax bodyType first, then fuel
            if (vehicles.length === 0) {
              const veryLooseFilters: any = {
                status: "published",
              };

              if (maxPrice) {
                veryLooseFilters.listingPrice = { lte: maxPrice };
              }
              if (minPrice) {
                veryLooseFilters.listingPrice = {
                  ...(veryLooseFilters.listingPrice || {}),
                  gte: minPrice,
                };
              }
              if (minYear) {
                veryLooseFilters.year = { gte: minYear };
              }

              vehicles = await prisma.carListing.findMany({
                where: veryLooseFilters,
                select: {
                  id: true,
                  make: true,
                  model: true,
                  year: true,
                  listingPrice: true,
                  otdPrice: true,
                  mileage: true,
                  bodyType: true,
                  fuelType: true,
                  transmission: true,
                  engine: true,
                  trim: true,
                  exteriorColor: true,
                  interiorColor: true,
                  thumbnail: true,
                  images: true,
                  vin: true,
                  stock: true,
                  safetyFeatures: true,
                  technologyFeatures: true,
                  interiorFeatures: true,
                  exteriorFeatures: true,
                  seats: true,
                  hasAccident: true,
                  titleType: true,
                  driveType: true,
                },
                take: 50,
                orderBy: [{ inquiries: "desc" }, { dateAdded: "desc" }],
              });
            }

            // 2) OPTIONAL / SECONDARY FILTERS (mileage + features) IN JS

            let filteredVehicles = vehicles;

            if (maxMileage) {
              filteredVehicles = filteredVehicles.filter(
                (v) => v.mileage == null || v.mileage <= maxMileage
              );
            }

            if (features && features.length > 0) {
              const desired = features.map((f: any) => f.toLowerCase());
              const byFeatures = filteredVehicles.filter((v) => {
                const allFeatures = [
                  ...(v.safetyFeatures || []),
                  ...(v.technologyFeatures || []),
                  ...(v.interiorFeatures || []),
                  ...(v.exteriorFeatures || []),
                ].map((f) => f.toLowerCase());

                return desired.some((req: any) =>
                  allFeatures.some((vf) => vf.includes(req))
                );
              });

              if (byFeatures.length > 0) {
                filteredVehicles = byFeatures;
              }
              // if features filter kills everything, keep previous filteredVehicles
            }

            // 3) FINAL FALLBACK – NEVER RETURN EMPTY
            if (filteredVehicles.length === 0) {
              filteredVehicles = vehicles; // fall back to broad set
            }

            const topVehicles = filteredVehicles.slice(0, 3);

            return {
              success: true,
              count: topVehicles.length,
              totalMatches: filteredVehicles.length,
              vehicles: topVehicles.map((v) => ({
                id: v.id,
                displayName: `${v.year} ${v.make} ${v.model}${
                  v.trim ? " " + v.trim : ""
                }`,
                make: v.make,
                model: v.model,
                year: v.year,
                price: v.listingPrice,
                otdPrice: v.otdPrice,
                mileage: v.mileage,
                bodyType: v.bodyType,
                fuelType: v.fuelType,
                transmission: v.transmission,
                engine: v.engine,
                exteriorColor: v.exteriorColor,
                interiorColor: v.interiorColor,
                thumbnail:
                  v.thumbnail || (v.images.length > 0 ? v.images[0] : null),
                seats: v.seats,
                driveType: v.driveType,
                hasAccident: v.hasAccident,
                titleType: v.titleType,
                keyFeatures: [
                  ...(v.safetyFeatures?.slice(0, 2) || []),
                  ...(v.technologyFeatures?.slice(0, 2) || []),
                ].slice(0, 3),
              })),
            };
          } catch (error) {
            console.error("Database search error:", error);
            return {
              success: false,
              count: 0,
              totalMatches: 0,
              error: "Failed to search vehicles",
              vehicles: [],
            };
          }
        },
      },
    },

    onError: (err) => {
      console.error("streamText error", err);
    },
  });

  return result.toUIMessageStreamResponse();
}
