import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { uploadToS3 } from "@/lib/s3";
import { getAuthContext, checkRole, ROLES } from "@/lib/auth";
import { v4 as uuid4 } from "uuid";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { message: "Missing ID from query string" },
        { status: 400 },
      );
    }

    const carListingWithDetail = await prisma.carListing.findUnique({
      where: { id: parseInt(id) },
      include: { carDetails: true },
    });

    return NextResponse.json(carListingWithDetail);
  } catch (err) {
    return NextResponse.json({ message: err }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const context = await getAuthContext(req);

    // if (!checkRole(context, [ROLES.ADMIN, ROLES.MANAGER])) {
    //   return NextResponse.json(
    //     { message: "Unauthorized - missing permissions" },
    //     { status: 401 }
    //   );
    // }

    const formData = await req.formData();
    const file = formData.get("file") as File;

    const fields: any = {
      listingPrice: parseInt(formData.get("listingPrice") as string) || 0,
      mileage: parseInt(formData.get("mileage") as string) || 0,
      otdPrice: parseInt(formData.get("otdPrice") as string) || 0,
      stock: parseInt(formData.get("stock") as string) || 0,
      year: parseInt(formData.get("year") as string) || 0,
      make: formData.get("make") as string,
      model: formData.get("model") as string,
      vin: formData.get("vin") as string,
      status: formData.get("status") as string,
    };

    if (file) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const fileExtension = file.name.split(".").pop();

      const uploadParams = {
        Body: buffer,
        Bucket: "uploads-otd",
        ContentType: file.type,
        Key: `${context.companyId}/${uuid4()}.${fileExtension}`,
      };

      const uploadResponse = await uploadToS3(uploadParams);
      fields.thumbnail = uploadResponse.Location;
    }

    const newCarListing = await prisma.carListing.create({
      data: {
        ...fields,
        companyId: context.companyId,
      },
      select: {
        id: true,
        dateAdded: true,
        inquiries: true,
        listingPrice: true,
        make: true,
        mileage: true,
        model: true,
        otdPrice: true,
        status: true,
        stock: true,
        year: true,
        vin: true,
      },
    });

    return NextResponse.json(newCarListing, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: err }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const context = await getAuthContext(req);

    const contentType = req.headers.get("content-type") || "";
    let carListingData: any;
    let uploadedFile: File | null = null;

    // Handle FormData (with or without file)
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      uploadedFile = formData.get("thumbnail") as File | null;

      // Parse all other fields
      carListingData = {
        id: formData.get("id")
          ? parseInt(formData.get("id") as string)
          : undefined,
        listingPrice: formData.get("listingPrice")
          ? parseInt(formData.get("listingPrice") as string)
          : undefined,
        mpg: formData.get("mpg")
          ? parseFloat(formData.get("mpg") as string)
          : undefined,

        condition: (formData.get("condition") as string) || undefined,

        mileage: formData.get("mileage")
          ? parseInt(formData.get("mileage") as string)
          : undefined,
        otdPrice: formData.get("otdPrice")
          ? parseInt(formData.get("otdPrice") as string)
          : undefined,
        stock: formData.get("stock")
          ? parseInt(formData.get("stock") as string)
          : undefined,
        year: formData.get("year")
          ? parseInt(formData.get("year") as string)
          : undefined,
        make: (formData.get("make") as string) || undefined,
        model: (formData.get("model") as string) || undefined,
        vin: (formData.get("vin") as string) || undefined,
        status: (formData.get("status") as string) || undefined,
      };

      Object.keys(carListingData).forEach((key) => {
        if (
          carListingData[key] === undefined ||
          carListingData[key] === null ||
          carListingData[key] === "undefined"
        ) {
          delete carListingData[key];
        }
      });
    } else {
      // Handle regular JSON
      const rawData = await req.json();

      // Convert string numbers to actual numbers for JSON requests
      carListingData = {
        ...rawData,
        id: rawData.id ? parseInt(rawData.id) : undefined,
        mpg:
          rawData.mpg !== undefined &&
          rawData.mpg !== null &&
          rawData.mpg !== ""
            ? parseFloat(String(rawData.mpg))
            : undefined,

        condition: rawData.condition || undefined,

        listingPrice: rawData.listingPrice
          ? parseFloat(rawData.listingPrice)
          : undefined,
        mileage: rawData.mileage ? parseInt(rawData.mileage) : undefined,
        otdPrice: rawData.otdPrice ? parseFloat(rawData.otdPrice) : undefined,
        stock: rawData.stock ? parseInt(rawData.stock) : undefined,
        year: rawData.year ? parseInt(rawData.year) : undefined,
        seats: rawData.seats ? parseInt(rawData.seats) : undefined,
        numberOfKeys: rawData.numberOfKeys
          ? parseInt(rawData.numberOfKeys)
          : undefined,
        taxes: rawData.taxes ? parseFloat(rawData.taxes) : undefined,
        registrationFees: rawData.registrationFees
          ? parseFloat(rawData.registrationFees)
          : undefined,
        distanceMeter: rawData.distanceMeter
          ? parseFloat(rawData.distanceMeter)
          : undefined,
      };
    }

    if (!carListingData || !carListingData.id) {
      return NextResponse.json(
        { message: "Missing required data for CarListing (id is required)" },
        { status: 400 },
      );
    }

    // Verify the listing exists
    const existingListing = await prisma.carListing.findUnique({
      where: { id: parseInt(carListingData.id) },
      select: { companyId: true },
    });

    if (!existingListing) {
      return NextResponse.json(
        { message: "Listing not found" },
        { status: 404 },
      );
    }

    // ✅ Remove fields that shouldn't be updated directly
    const {
      id,
      features,
      userId,
      thumbnailS3,
      thumbnailFile,
      dateAdded,
      daysListed,
      Company, // ✅ Remove Company relation
      user, // ✅ Remove user relation
      carDetails, // ✅ Remove carDetails relation
      Leads, // ✅ Remove Leads relation
      stripeSessionId, // ✅ IMPORTANT: Don't update this
      stripePriceId, // ✅ IMPORTANT: Don't update this
      subscriptionId, // ✅ IMPORTANT: Don't update this
      subscriptionStatus, // ✅ IMPORTANT: Don't update this
      subscriptionEndsAt, // ✅ IMPORTANT: Don't update this
      paymentStatus, // ✅ Only update if explicitly changed
      ...updateData
    } = carListingData;

    // Clean empty strings and convert them to null for nullable fields
    const cleanedData: any = {};

    Object.entries(updateData).forEach(([key, value]) => {
      // Skip undefined values
      if (value === undefined || value === "undefined") {
        return;
      }

      // Convert empty strings to null for nullable fields
      if (value === "" || value === null) {
        // Fields that should remain as empty strings
        const stringFields = [
          "make",
          "model",
          "vin",
          "status",
          "bodyType",
          "fuelType",
          "transmission",
          "driveType",
          "cylinders",
          "sellerType",
          "contactName",
          "contactPhone",
          "contactEmail",
          "trim",
          "style",
          "engine",
          "licensePlate",
          "zipcode",
          "exteriorColor",
          "interiorColor",
          "titleType",
          "ownershipType",
          "tiresCondition",
        ];

        // Fields that should be null
        const nullableFields = [
          "thumbnail",
          "numberOfKeys",
          "taxes",
          "registrationFees",
        ];

        if (stringFields.includes(key)) {
          cleanedData[key] = value === null ? "" : value;
        } else if (nullableFields.includes(key)) {
          cleanedData[key] = null;
        }
      } else {
        cleanedData[key] = value;
      }
    });

    if (Object.keys(cleanedData).length === 0) {
      return NextResponse.json(
        { message: "No valid fields to update" },
        { status: 400 },
      );
    }

    console.log("Data to update:", cleanedData);
    console.log("ID:", parseInt(id));

    // Handle file upload if present
    if (uploadedFile && uploadedFile.size > 0) {
      try {
        const buffer = Buffer.from(await uploadedFile.arrayBuffer());
        const fileExtension = uploadedFile.name.split(".").pop();

        const uploadParams = {
          Body: buffer,
          Bucket: "uploads-otd",
          ContentType: uploadedFile.type,
          Key: `${context.companyId}/${uuid4()}.${fileExtension}`,
        };

        const uploadResponse = await uploadToS3(uploadParams);
        cleanedData.thumbnail = uploadResponse.Location;
      } catch (uploadError) {
        console.error("Error uploading file to S3:", uploadError);
        return NextResponse.json(
          { message: "Failed to upload thumbnail" },
          { status: 500 },
        );
      }
    }

    // ✅ Normalize condition to match Prisma enum values exactly ("New" | "Used")
    if (typeof cleanedData.condition === "string") {
      const c = cleanedData.condition.trim().toLowerCase();
      if (c === "new") cleanedData.condition = "New";
      else if (c === "used") cleanedData.condition = "Used";
      else delete cleanedData.condition; // invalid value -> don't update
    }

    // ✅ Ensure mpg is a number (or remove if invalid)
    if (cleanedData.mpg !== undefined && cleanedData.mpg !== null) {
      const n = Number(cleanedData.mpg);
      if (Number.isFinite(n)) cleanedData.mpg = n;
      else delete cleanedData.mpg;
    }

    // Update the listing
    const updatedCarListing = await prisma.carListing.update({
      where: { id: parseInt(id) },
      data: cleanedData,
      select: {
        id: true,
        mpg: true,
        condition: true,
        dateAdded: true,
        inquiries: true,
        listingPrice: true,
        make: true,
        mileage: true,
        model: true,
        otdPrice: true,
        status: true,
        stock: true,
        thumbnail: true,
        vin: true,
        year: true,
        bodyType: true,
        fuelType: true,
        transmission: true,
        driveType: true,
        cylinders: true,
        seats: true,
        engine: true,
        style: true,
        exteriorColor: true,
        interiorColor: true,
        zipcode: true,
        distanceMeter: true,
        sellerType: true,
        exteriorFeatures: true,
        interiorFeatures: true,
        technologyFeatures: true,
        safetyFeatures: true,
        otherFeatures: true,
        images: true,
        contactName: true,
        contactPhone: true,
        contactEmail: true,
        titleType: true,
        ownershipType: true,
        hasAccident: true,
        numberOfKeys: true,
        tiresCondition: true,
        taxes: true,
        registrationFees: true,
        userId: true,
        companyId: true,
        daysListed: true,
        trim: true,
        licensePlate: true,
      },
    });

    const transformedListing = {
      ...updatedCarListing,
      features: [
        ...updatedCarListing.exteriorFeatures,
        ...updatedCarListing.interiorFeatures,
        ...updatedCarListing.technologyFeatures,
        ...updatedCarListing.safetyFeatures,
        ...updatedCarListing.otherFeatures,
      ],
    };

    return NextResponse.json({ data: transformedListing }, { status: 200 });
  } catch (err) {
    console.error("Error updating listing:", err);

    if (process.env.NODE_ENV === "development") {
      return NextResponse.json(
        {
          message: err instanceof Error ? err.message : "Internal server error",
          error: err,
          stack: err instanceof Error ? err.stack : undefined,
        },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const context = getAuthContext(req);

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { message: "Missing ID query param." },
        { status: 400 },
      );
    }

    const carListing = await prisma.carListing.findUnique({
      where: { id: parseInt(id) },
    });

    if (!carListing) {
      return NextResponse.json(
        { message: "Car listing not found." },
        { status: 404 },
      );
    }

    await prisma.carListing.delete({
      where: { id: parseInt(id) },
    });

    return NextResponse.json({ message: "Listing successfully deleted." });
  } catch (err) {
    return NextResponse.json({ message: err }, { status: 500 });
  }
}
