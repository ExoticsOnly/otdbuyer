// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
import * as fs from "fs";
import * as path from "path";
import { parse } from "csv-parse/sync";

const prisma = new PrismaClient();

const colorToHex: Record<string, string> = {
  Black: "#000000",
  White: "#FFFFFF",
  Silver: "#C0C0C0",
  Gray: "#808080",
  Grey: "#808080",
  Red: "#DC143C",
  Blue: "#0074D9",
  Beige: "#F5F5DC",
  Tan: "#D2B48C",
  Gold: "#FFD700",
  Brown: "#8B4513",
};

const normalizeBodyType = (bodyType: string): string => {
  const lower = bodyType?.toLowerCase() || "";
  if (lower.includes("sedan") || lower.includes("saloon")) return "sedan";
  if (lower.includes("suv") || lower.includes("sport utility")) return "suv";
  if (lower.includes("truck") || lower.includes("pickup")) return "truck";
  if (lower.includes("van") || lower.includes("minivan")) return "van";
  if (lower.includes("coupe")) return "coupe";
  if (lower.includes("4x4")) return "suv";
  if (lower.includes("hatchback")) return "hatchback";
  if (lower.includes("convertible")) return "convertible";
  return "sedan";
};

// Categorize features based on description
function categorizeFeatures(description: string, year: number) {
  const desc = description?.toLowerCase() || "";

  const exteriorFeatures: string[] = [];
  const interiorFeatures: string[] = [];
  const technologyFeatures: string[] = [];
  const safetyFeatures: string[] = [];
  const otherFeatures: string[] = [];

  // Exterior Features
  if (desc.includes("keyless")) exteriorFeatures.push("keyless_entry");
  if (desc.includes("premium wheels") || desc.includes("alloy wheels"))
    exteriorFeatures.push("premium_wheels");
  if (desc.includes("roof rack")) exteriorFeatures.push("roof_rack");
  if (desc.includes("trailer hitch") || desc.includes("towing"))
    exteriorFeatures.push("trailer_hitch");
  if (desc.includes("dual rear wheels"))
    exteriorFeatures.push("dual_rear_wheels");

  // Interior Features
  if (desc.includes("heated seat")) interiorFeatures.push("heated_seats");
  if (desc.includes("cooled seat") || desc.includes("ventilated seat"))
    interiorFeatures.push("cooled_seats");
  if (desc.includes("leather")) interiorFeatures.push("leather_seats");
  if (desc.includes("power seat")) interiorFeatures.push("power_seats");
  if (desc.includes("memory seat")) interiorFeatures.push("memory_seats");
  if (desc.includes("sunroof") || desc.includes("moonroof"))
    interiorFeatures.push("sunroof");
  if (desc.includes("3rd row") || desc.includes("third row"))
    interiorFeatures.push("3rd_row_seats");
  if (desc.includes("rear entertainment"))
    interiorFeatures.push("rear_entertainment");

  // Technology Features
  if (desc.includes("bluetooth")) technologyFeatures.push("bluetooth");
  if (desc.includes("apple carplay") || desc.includes("carplay"))
    technologyFeatures.push("apple_carplay");
  if (desc.includes("android auto")) technologyFeatures.push("android_auto");
  if (desc.includes("navigation") || desc.includes("gps"))
    technologyFeatures.push("navigation");
  if (desc.includes("cruise control") && !desc.includes("adaptive"))
    technologyFeatures.push("cruise_control");
  if (desc.includes("adaptive cruise"))
    technologyFeatures.push("adaptive_cruise_control");
  if (desc.includes("remote start"))
    technologyFeatures.push("remote_engine_start");
  if (desc.includes("premium audio") || desc.includes("sound system"))
    technologyFeatures.push("premium_audio");
  if (desc.includes("wifi") || desc.includes("hotspot"))
    technologyFeatures.push("wifi_hotspot");
  if (desc.includes("keyless start")) technologyFeatures.push("keyless_start");
  if (desc.includes("dvd")) technologyFeatures.push("dvd_player");
  if (desc.includes("portable audio"))
    technologyFeatures.push("portable_audio_connection");

  // Safety Features
  if (desc.includes("blind spot")) safetyFeatures.push("blind_spot_monitor");
  if (
    desc.includes("lane departure") ||
    desc.includes("lane assist") ||
    desc.includes("lane keeping")
  )
    safetyFeatures.push("lane_departure_warning");
  if (desc.includes("parking") || desc.includes("park assist"))
    safetyFeatures.push("automatic_parking");
  if (desc.includes("backup camera") || desc.includes("rear camera"))
    safetyFeatures.push("backup_camera");
  if (desc.includes("collision") || desc.includes("pre-collision"))
    safetyFeatures.push("collision_warning");
  if (desc.includes("brake assist")) safetyFeatures.push("brake_assist");
  if (desc.includes("stability control"))
    safetyFeatures.push("stability_control");
  if (desc.includes("traction control"))
    safetyFeatures.push("traction_control");

  // Other Features
  if (desc.includes("disability") || desc.includes("wheelchair"))
    otherFeatures.push("disability_equipped");

  // Add defaults for newer cars
  if (year >= 2017) {
    if (!technologyFeatures.includes("bluetooth"))
      technologyFeatures.push("bluetooth");
    if (!technologyFeatures.includes("cruise_control"))
      technologyFeatures.push("cruise_control");
  }

  return {
    exteriorFeatures,
    interiorFeatures,
    technologyFeatures,
    safetyFeatures,
    otherFeatures,
  };
}

function parseImages(imagesString: string): string[] {
  try {
    if (!imagesString || imagesString.trim() === "") {
      return [
        "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&h=600&fit=crop",
      ];
    }

    const cleaned = imagesString.replace(/[{}]/g, "").trim();
    const urls = cleaned
      .split(",")
      .map((url) => url.trim())
      .filter((url) => url.length > 0);

    return urls.length > 0
      ? urls
      : [
          "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&h=600&fit=crop",
        ];
  } catch {
    return [
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&h=600&fit=crop",
    ];
  }
}

function calculateOTDPrice(listingPrice: number): number {
  const taxRate = 0.085;
  const dealerMarkup = listingPrice * 0.05;
  const fees = 550;
  return Math.floor(listingPrice * (1 + taxRate) + dealerMarkup + fees);
}

async function main() {
  console.log("Start seeding from CSV...");

  const csvPath = path.join(process.cwd(), "export.csv");
  const csvContent = fs.readFileSync(csvPath, "utf-8");

  const records: any = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
  });

  console.log(`Found ${records.length} records in CSV`);

  let company = await prisma.company.findFirst();

  if (!company) {
    company = await prisma.company.create({
      data: {
        name: "Premium Auto Sales",
        email: "sales@premiumauto.com",
        type: "dealership",
        phone: "555-0123",
        zipcode: 90210,
      },
    });
  }

  await prisma.carListing.deleteMany({});

  const zipcodes = [
    "90210",
    "10001",
    "60601",
    "94102",
    "75201",
    "33101",
    "98101",
    "02101",
    "80202",
  ];

  let count = 0;
  for (const record of records) {
    try {
      const listingPrice = parseFloat(record.price) || 5000;
      const otdPrice = calculateOTDPrice(listingPrice);
      const mileage = parseInt(record.mileage) || 50000;
      const year = parseInt(record.year) || 2015;
      const cylinders = record.cylinder || "4";

      const bodyType = normalizeBodyType(record.bodyType || record.vehicleType);
      let seats = 5;
      if (bodyType === "van") seats = 8;
      else if (bodyType === "suv") seats = 7;
      else if (bodyType === "truck") seats = 6;
      else if (bodyType === "coupe") seats = 4;

      // Categorize features from description
      const features = categorizeFeatures(record.description || "", year);
      const images = parseImages(record.images);

      const randomZipcode =
        zipcodes[Math.floor(Math.random() * zipcodes.length)];
      const distanceMeter = Math.floor(Math.random() * 400) + 10;

      await prisma.carListing.create({
        data: {
          make: record.make || "Unknown",
          model: record.model || "Unknown",
          trim: record.trim || "Base",
          year,
          mileage,
          vin: record.vinNumber,
          listingPrice,
          otdPrice,
          images,
          bodyType,
          fuelType: record.fuelType || "Gasoline",
          transmission: record.transmission || "Automatic",
          driveType: record.driveTrain || "FWD",
          cylinders: cylinders.toString(),
          seats,
          exteriorColor: colorToHex[record.externalColor] || "#000000",
          interiorColor: colorToHex[record.interiorColor] || "#000000",
          zipcode: randomZipcode,
          distanceMeter,
          sellerType: Math.random() > 0.5 ? "dealer" : "private",
          // Categorized features
          exteriorFeatures: features.exteriorFeatures,
          interiorFeatures: features.interiorFeatures,
          technologyFeatures: features.technologyFeatures,
          safetyFeatures: features.safetyFeatures,
          otherFeatures: features.otherFeatures,
          status: "published",
          companyId: company.id,
          stock: parseInt(record.id) || count + 1,
        },
      });

      count++;
      if (count % 10 === 0) {
        console.log(`Processed ${count} listings...`);
      }
    } catch (error) {
      console.error(`Error processing record: ${record.vinNumber}`, error);
    }
  }

  console.log(`Seeding finished. Created ${count} listings from CSV data.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
