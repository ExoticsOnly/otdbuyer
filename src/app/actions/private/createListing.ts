// app/actions/createListing.ts
"use server";

import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";
import { uploadMultiplePhotos } from "@/lib/s3-helpers";

export async function createListingAction(formData: FormData) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return { error: "Unauthorized" };
    }

    // Extract form fields
    const formDataJson = formData.get("formData") as string;

    if (!formDataJson) {
      return { error: "Missing form data" };
    }

    const vehicleData = JSON.parse(formDataJson);
    const stripeSessionId = formData.get("stripeSessionId") as string;

    // Get user from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return { error: "User not found" };
    }

    // Extract safety features from vehicleData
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

    // Create listing first (without images)
    const listing = await prisma.carListing.create({
      data: {
        user: { connect: { id: user.id } },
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
        cylinders: vehicleData.engine?.match(/(\d+)-Cylinder/)?.[1] || null,
        exteriorColor: vehicleData.exteriorColor,
        interiorColor: vehicleData.interiorColor,
        zipcode: vehicleData.zipCode,
        licensePlate: vehicleData.licensePlate,
        titleType: vehicleData.titleType,
        ownershipType: vehicleData.ownershipType,
        hasAccident: vehicleData.hasAccident || false,
        numberOfKeys: vehicleData.numberOfKeys
          ? parseInt(vehicleData.numberOfKeys)
          : null,
        tiresCondition: vehicleData.tiresLastReplaced,
        contactName: vehicleData.contactName,
        contactPhone: vehicleData.contactPhone,
        contactEmail: vehicleData.contactEmail || session.user.email,
        safetyFeatures: safetyFeatures,
        exteriorFeatures: vehicleData.packageOptions || [],
        sellerType: user.companyId ? "dealer" : "private",
        status: "published",
        listingPrice: vehicleData.listingPrice
          ? parseFloat(vehicleData.listingPrice)
          : null,
        otdPrice: vehicleData.otdPrice
          ? parseFloat(vehicleData.otdPrice)
          : null,
        fuelType:
          vehicleData.vinDecodedRaw?.find(
            (r: any) => r.Variable === "Fuel Type - Primary",
          )?.Value || null,
        seats: vehicleData.doors ? parseInt(vehicleData.doors) : null,
        // daysListed: 0,
        inquiries: 0,
        images: [],
      },
    });

    console.log("Listing created, now processing photos...");

    // Now upload photos to S3 if they exist
    let photoUrls: string[] = [];

    // Get all files from formData
    const photoFiles: File[] = [];
    let index = 0;
    while (true) {
      const file = formData.get(`photo_${index}`) as File | null;
      if (!file || file.size === 0) break;
      console.log(`Found photo_${index}:`, file.name, file.size, "bytes");
      photoFiles.push(file);
      index++;
    }

    console.log(`Total photos found: ${photoFiles.length}`);

    if (photoFiles.length > 0) {
      try {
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
      } catch (uploadError) {
        console.error("Error uploading photos:", uploadError);
      }
    }

    return {
      success: true,
      listingId: listing.id,
      photoUrls: photoUrls,
      message: "Listing created successfully",
    };
  } catch (err) {
    console.error("Error creating listing:", err);
    return {
      error: "Failed to create listing",
      details: err instanceof Error ? err.message : String(err),
    };
  }
}
