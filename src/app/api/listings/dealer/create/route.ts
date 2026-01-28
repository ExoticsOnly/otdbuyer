// app/api/listings/dealer/create/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";
import { uploadMultiplePhotos } from "@/lib/s3-helpers";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { formData: vehicleData } = await req.json();

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      include: { Company: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.companyId) {
      return NextResponse.json(
        { error: "User is not associated with a dealer company" },
        { status: 403 },
      );
    }

    // Extract safety features from VIN decoded data
    const safetyFeatures: string[] = [];
    if (vehicleData.vinDecodedRaw && Array.isArray(vehicleData.vinDecodedRaw)) {
      const isOn = (key: string) => {
        const v = vehicleData.vinDecodedRaw.find(
          (r: any) => r.Variable === key,
        )?.Value;
        return v === "Standard" || v === "Optional";
      };

      if (isOn("Anti-lock Braking System (ABS)")) safetyFeatures.push("ABS");
      if (isOn("Electronic Stability Control (ESC)"))
        safetyFeatures.push("ESC");
      if (isOn("Traction Control")) safetyFeatures.push("Traction Control");
      if (isOn("Forward Collision Warning (FCW)")) safetyFeatures.push("FCW");
      if (isOn("Crash Imminent Braking (CIB)")) safetyFeatures.push("CIB");
      if (isOn("Dynamic Brake Support (DBS)")) safetyFeatures.push("DBS");
      if (isOn("Pedestrian Automatic Emergency Braking (PAEB)"))
        safetyFeatures.push("PAEB");
      if (isOn("Blind Spot Warning (BSW)")) safetyFeatures.push("Blind Spot");
      if (isOn("Lane Departure Warning (LDW)")) safetyFeatures.push("LDW");
      if (isOn("Lane Keeping Assistance (LKA)")) safetyFeatures.push("LKA");
      if (isOn("Backup Camera")) safetyFeatures.push("Backup Camera");
      if (isOn("Daytime Running Light (DRL)")) safetyFeatures.push("DRL");
      if (isOn("Adaptive Driving Beam (ADB)")) safetyFeatures.push("ADB");
      if (isOn("Semiautomatic Headlamp Beam Switching"))
        safetyFeatures.push("Auto High-Beam");
    }

    // ✅ NEW: mpg + condition parsing (no enum import)
    const mpgRaw =
      vehicleData.mpg !== undefined && vehicleData.mpg !== null
        ? String(vehicleData.mpg).trim()
        : "";
    const mpg = mpgRaw ? Number(mpgRaw) : null;

    const normalizedCondition =
      typeof vehicleData.condition === "string"
        ? (() => {
            const c = vehicleData.condition.trim().toLowerCase();
            if (c === "new") return "New";
            if (c === "used") return "Used";
            return null;
          })()
        : null;

    // ✅ Parse pricing data
    const listingPrice = vehicleData.listingPrice
      ? parseFloat(vehicleData.listingPrice)
      : null;

    const otdPrice = vehicleData.otdPrice
      ? parseFloat(vehicleData.otdPrice)
      : null;

    // ✅ Calculate taxes and registration fees
    let taxes: number | null = null;
    let registrationFees: number | null = null;

    if (listingPrice && otdPrice) {
      const salesTaxRate = vehicleData.salesTaxRate || vehicleData.taxes || 0;
      const regFee =
        vehicleData.registrationFee || vehicleData.registrationFees || 0;

      if (salesTaxRate > 1) {
        taxes = Math.round(salesTaxRate);
      } else {
        taxes = Math.round(listingPrice * salesTaxRate);
      }

      registrationFees = Math.round(regFee);

      console.log("Calculated dealer taxes and fees:", {
        listingPrice,
        salesTaxRateInput: vehicleData.salesTaxRate,
        taxesInput: vehicleData.taxes,
        registrationFeeInput: vehicleData.registrationFee,
        registrationFeesInput: vehicleData.registrationFees,
        dealerFeesInput: vehicleData.dealerFees,
        calculatedTaxes: taxes,
        calculatedRegistrationFees: registrationFees,
        otdPrice,
      });
    }

    // Create listing for dealer (no payment required)
    const listing = await prisma.carListing.create({
      data: {
        companyId: user.companyId,

        vin: vehicleData.vin,
        year: vehicleData.year ? parseInt(vehicleData.year) : null,
        make: vehicleData.make,
        model: vehicleData.model,
        trim: vehicleData.trim,
        style: vehicleData.style,
        bodyType: vehicleData.style,
        engine: vehicleData.engine,
        transmission: vehicleData.transmission,
        driveType: vehicleData.driveType,
        mileage: vehicleData.mileage ? parseInt(vehicleData.mileage) : null,

        mpg: Number.isFinite(mpg) ? mpg : null,
        condition: normalizedCondition as any, // avoids importing the enum; DB will still enforce allowed values

        cylinders: vehicleData.engine?.match(/(\d+)-Cylinder/)?.[1] || null,

        licensePlate: vehicleData.licensePlate,

        exteriorColor: vehicleData.exteriorColor,
        interiorColor: vehicleData.interiorColor,

        exteriorFeatures: vehicleData.packageOptions || [],

        safetyFeatures: safetyFeatures,

        titleType: vehicleData.titleType,
        ownershipType: vehicleData.ownershipType,
        hasAccident: vehicleData.hasAccident || false,

        numberOfKeys: vehicleData.numberOfKeys
          ? parseInt(vehicleData.numberOfKeys)
          : null,
        tiresCondition: vehicleData.tiresLastReplaced,

        sellerType: "dealer",

        status: "published",
        paymentStatus: "completed",

        fuelType:
          vehicleData.vinDecodedRaw?.find(
            (r: any) => r.Variable === "Fuel Type - Primary",
          )?.Value || null,

        seats: vehicleData.doors ? parseInt(vehicleData.doors) : null,

        listingPrice: listingPrice,
        otdPrice: otdPrice,

        taxes: taxes,
        registrationFees: registrationFees,

        // daysListed: 0,
        inquiries: 0,
        images: [],
      },
    });

    console.log("Dealer listing created:", {
      listingId: listing.id,
      companyId: listing.companyId,
      status: listing.status,
      listingPrice: listing.listingPrice,
      otdPrice: listing.otdPrice,
      taxes: listing.taxes,
      registrationFees: listing.registrationFees,
    });

    // Upload photos to S3
    let photoUrls: string[] = [];

    if (vehicleData.photos && vehicleData.photos.length > 0) {
      try {
        console.log(
          `Converting ${vehicleData.photos.length} base64 images to Files...`,
        );

        const photoFiles: File[] = vehicleData.photos
          .map((base64String: string, index: number) => {
            try {
              return base64ToFile(base64String, `photo-${index + 1}.jpg`);
            } catch (error) {
              console.error(`Error converting photo ${index}:`, error);
              return null;
            }
          })
          .filter(Boolean) as File[];

        console.log(`Successfully converted ${photoFiles.length} images`);

        if (photoFiles.length > 0) {
          console.log("Uploading photos to S3...");
          const uploadedUrls = await uploadMultiplePhotos(
            photoFiles,
            user.id.toString(),
            listing.id.toString(),
          );
          photoUrls = uploadedUrls;
          console.log("Photos uploaded successfully:", photoUrls);

          await prisma.carListing.update({
            where: { id: listing.id },
            data: { images: photoUrls, thumbnail: photoUrls[0] },
          });
          console.log("Listing updated with photo URLs");
        }
      } catch (uploadError) {
        console.error("Error uploading photos:", uploadError);
      }
    }

    return NextResponse.json({
      success: true,
      listingId: listing.id,
      photoUrls: photoUrls,
      listingPrice: listing.listingPrice,
      otdPrice: listing.otdPrice,
      taxes: taxes,
      registrationFees: registrationFees,
      message: "Dealer listing created successfully",
    });
  } catch (err) {
    console.error("Error creating dealer listing:", err);
    return NextResponse.json(
      {
        error: "Failed to create dealer listing",
        details: err instanceof Error ? err.message : String(err),
      },
      { status: 500 },
    );
  }
}

function base64ToFile(base64String: string, filename: string): File {
  const arr = base64String.split(",");
  const mime = arr[0].match(/:(.*?);/)?.[1] || "image/jpeg";
  const bstr = atob(arr[arr.length - 1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);

  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }

  return new File([u8arr], filename, { type: mime });
}
