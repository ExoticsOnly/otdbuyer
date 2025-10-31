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

    if (!checkRole(context, [ROLES.ADMIN, ROLES.MANAGER])) {
      return NextResponse.json(
        { message: "Unauthorized - missing permissions" },
        { status: 401 }
      );
    }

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
        thumbnailS3: true,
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

    if (!checkRole(context, [ROLES.ADMIN, ROLES.MANAGER])) {
      return NextResponse.json(
        { message: "Unauthorized - missing permissions" },
        { status: 401 }
      );
    }

    const carListingData = await req.json();

    if (!carListingData) {
      return NextResponse.json(
        { message: "Missing required data for CarListing" },
        { status: 400 }
      );
    }

    const { id, ...updateData } = carListingData;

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
        year: true,
        vin: true,
      },
    });

    return NextResponse.json(updatedCarListing);
  } catch (err) {
    console.error(err);
    return NextResponse.json({ message: err }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const context = getAuthContext(req);

    if (!checkRole(context, [ROLES.ADMIN, ROLES.MANAGER])) {
      return NextResponse.json(
        { message: "Unauthorized - missing permissions" },
        { status: 401 }
      );
    }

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
