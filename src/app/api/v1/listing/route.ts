import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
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
        { status: 400 }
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
    const context = getAuthContext(req);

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
      fields.thumbnailS3 = uploadResponse.Location;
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
    const context = getAuthContext(req);

    // Check if user is authenticated
    // if (!context || !context.userId) {
    //   return NextResponse.json(
    //     { message: "Unauthorized - not authenticated" },
    //     { status: 401 }
    //   );
    // }

    const contentType = req.headers.get("content-type") || "";
    let carListingData: any;
    let thumbnailFile: File | null = null;

    // Handle FormData (with or without file)
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();

      // Extract the file if present
      thumbnailFile = formData.get("thumbnail") as File | null;

      // Parse all other fields
      carListingData = {
        id: formData.get("id")
          ? parseInt(formData.get("id") as string)
          : undefined,
        listingPrice: formData.get("listingPrice")
          ? parseInt(formData.get("listingPrice") as string)
          : undefined,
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

      // Remove undefined values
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
      carListingData = await req.json();
    }

    if (!carListingData || !carListingData.id) {
      return NextResponse.json(
        { message: "Missing required data for CarListing (id is required)" },
        { status: 400 }
      );
    }

    // Verify the listing exists and belongs to the user's company
    const existingListing = await prisma.carListing.findUnique({
      where: { id: parseInt(carListingData.id) },
      select: { companyId: true },
    });

    if (!existingListing) {
      return NextResponse.json(
        { message: "Listing not found" },
        { status: 404 }
      );
    }

    // Check if user has permission to edit this listing
    if (existingListing.companyId !== context.companyId) {
      return NextResponse.json(
        { message: "Unauthorized - cannot edit listings from other companies" },
        { status: 403 }
      );
    }

    const { id, ...updateData } = carListingData;

    // Handle file upload if present
    if (thumbnailFile && thumbnailFile.size > 0) {
      try {
        const buffer = Buffer.from(await thumbnailFile.arrayBuffer());
        const fileExtension = thumbnailFile.name.split(".").pop();

        const uploadParams = {
          Body: buffer,
          Bucket: "uploads-otd",
          ContentType: thumbnailFile.type,
          Key: `${context.companyId}/${uuid4()}.${fileExtension}`,
        };

        const uploadResponse = await uploadToS3(uploadParams);
        updateData.thumbnail = uploadResponse.Location;
      } catch (uploadError) {
        console.error("Error uploading file to S3:", uploadError);
        return NextResponse.json(
          { message: "Failed to upload thumbnail" },
          { status: 500 }
        );
      }
    }

    // Update the listing
    const updatedCarListing = await prisma.carListing.update({
      where: { id: parseInt(id) },
      data: updateData,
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
        thumbnail: true,
        vin: true,
        year: true,
      },
    });

    return NextResponse.json({ data: updatedCarListing }, { status: 200 });
  } catch (err) {
    console.error("Error updating listing:", err);

    // Return detailed error in development
    if (process.env.NODE_ENV === "development") {
      return NextResponse.json(
        {
          message: err instanceof Error ? err.message : "Internal server error",
          error: err,
          stack: err instanceof Error ? err.stack : undefined,
        },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}


export async function DELETE(req: NextRequest) {
  try {
    const context = getAuthContext(req);

    // if (!checkRole(context, [ROLES.ADMIN, ROLES.MANAGER])) {
    //   return NextResponse.json(
    //     { message: "Unauthorized - missing permissions" },
    //     { status: 401 }
    //   );
    // }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { message: "Missing ID query param." },
        { status: 400 }
      );
    }

    const carListing = await prisma.carListing.findUnique({
      where: { id: parseInt(id) },
    });

    if (!carListing) {
      return NextResponse.json(
        { message: "Car listing not found." },
        { status: 404 }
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
