// app/api/listings/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { uploadToS3 } from "@/lib/s3";
import { getAuthContext } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const context = getAuthContext(req);
    const formData = await req.formData();

    // Extract all form fields
    const vin = formData.get("vin") as string;
    const zipCode = formData.get("zipCode") as string;
    const year = formData.get("year") as string;
    const make = formData.get("make") as string;
    const model = formData.get("model") as string;
    const trim = formData.get("trim") as string;
    const style = formData.get("style") as string;
    const engine = formData.get("engine") as string;
    const transmission = formData.get("transmission") as string;
    const driveType = formData.get("driveType") as string;
    const doors = formData.get("doors") as string;
    const mileage = formData.get("mileage") as string;
    const exteriorColor = formData.get("exteriorColor") as string;
    const licensePlate = formData.get("licensePlate") as string;
    const plantCity = formData.get("plantCity") as string;
    const plantCountry = formData.get("plantCountry") as string;
    const steering = formData.get("steering") as string;

    // Get all photo files from formData
    const photoFiles: File[] = [];
    formData.forEach((value, key) => {
      if (key.startsWith("photo") && value instanceof File) {
        photoFiles.push(value);
      }
    });

    // Create the listing first to get the listing ID
    const listing = await prisma.carListing.create({
      data: {
        userId: context.id,
        companyId: context.companyId,
        vin,
        zipCode,
        year,
        make,
        model,
        trim,
        style,
        engine,
        transmission,
        driveType,
        doors,
        mileage,
        exteriorColor,
        licensePlate,
        plantCity,
        plantCountry,
        steering,
        photos: [], // Will be updated after S3 upload
      },
    });

    // Upload photos to S3
    const photoUrls: string[] = [];

    if (photoFiles.length > 0) {
      for (let i = 0; i < photoFiles.length; i++) {
        const file = photoFiles[i];
        const buffer = Buffer.from(await file.arrayBuffer());
        const fileExtension = file.name.split(".").pop() || "jpg";

        const uploadParams = {
          Body: buffer,
          Bucket: "uploads-otd",
          ContentType: file.type || "image/jpeg",
          Key: `users/${context.id}/listings/${listing.id}/images/${i}.${fileExtension}`,
        };

        const uploadResponse = await uploadToS3(uploadParams);
        photoUrls.push(uploadResponse.Location);
      }

      // Update listing with S3 photo URLs
      await prisma.carListing.update({
        where: { id: listing.id },
        data: { images: photoUrls },
      });
    }

    // Fetch updated listing
    const updatedListing = await prisma.carListing.findUnique({
      where: { id: listing.id },
    });

    return NextResponse.json(updatedListing);
  } catch (err) {
    console.error("Error creating listing:", err);
    return NextResponse.json(
      {
        message:
          err instanceof Error ? err.message : "Failed to create listing",
      },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const context = getAuthContext(req);
    const { searchParams } = new URL(req.url);
    const listingId = searchParams.get("id");

    if (listingId) {
      const listing = await prisma.carListing.findUnique({
        where: { id: Number(listingId) },
      });
      return NextResponse.json(listing);
    }


    // Get all listings for the user's company
    const listings = await prisma.carListing.findMany({
      where: { companyId: context.companyId },
    });

    return NextResponse.json(listings);
  } catch (err) {
    console.error("Error fetching listings:", err);
    return NextResponse.json(
      {
        message:
          err instanceof Error ? err.message : "Failed to fetch listings",
      },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const context = getAuthContext(req);
    const { searchParams } = new URL(req.url);
    const listingId = searchParams.get("id");

    if (!listingId) {
      return NextResponse.json(
        { message: "Listing ID is required" },
        { status: 400 }
      );
    }

    const formData = await req.formData();

    // Build update data object
    const updateData: any = {};
    const fieldKeys = [
      "vin",
      "zipCode",
      "year",
      "make",
      "model",
      "trim",
      "style",
      "engine",
      "transmission",
      "driveType",
      "doors",
      "mileage",
      "exteriorColor",
      "licensePlate",
      "plantCity",
      "plantCountry",
      "steering",
    ];

    fieldKeys.forEach((key) => {
      const value = formData.get(key);
      if (value !== null) {
        updateData[key] = value as string;
      }
    });

    // Handle new photo uploads
    const photoFiles: File[] = [];
    formData.forEach((value, key) => {
      if (key.startsWith("photo") && value instanceof File) {
        photoFiles.push(value);
      }
    });

    if (photoFiles.length > 0) {
      const photoUrls: string[] = [];

      for (let i = 0; i < photoFiles.length; i++) {
        const file = photoFiles[i];
        const buffer = Buffer.from(await file.arrayBuffer());
        const fileExtension = file.name.split(".").pop() || "jpg";
        const timestamp = Date.now();

        const uploadParams = {
          Body: buffer,
          Bucket: "uploads-otd",
          ContentType: file.type || "image/jpeg",
          Key: `users/${context.id}/listings/${listingId}/images/${timestamp}_${i}.${fileExtension}`,
        };

        const uploadResponse = await uploadToS3(uploadParams);
        photoUrls.push(uploadResponse.Location);
      }

      // Get existing photos and append new ones
      const existingListing = await prisma.carListing.findUnique({
        where: { id: listingId },
      });

      updateData.photos = [...(existingListing?.photos || []), ...photoUrls];
    }

    const listing = await prisma.carListing.update({
      where: { id: listingId },
      data: updateData,
    });

    return NextResponse.json(listing);
  } catch (err) {
    console.error("Error updating listing:", err);
    return NextResponse.json(
      {
        message:
          err instanceof Error ? err.message : "Failed to update listing",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const context = getAuthContext(req);
    const { searchParams } = new URL(req.url);
    const listingId = searchParams.get("id");

    if (!listingId) {
      return NextResponse.json(
        { message: "Listing ID is required" },
        { status: 400 }
      );
    }

    await prisma.carListing.delete({
      where: {
        id: listingId,
        userId: context.id, // Ensure user owns the listing
      },
    });

    return NextResponse.json({ message: "Listing deleted successfully" });
  } catch (err) {
    console.error("Error deleting listing:", err);
    return NextResponse.json(
      {
        message:
          err instanceof Error ? err.message : "Failed to delete listing",
      },
      { status: 500 }
    );
  }
}
