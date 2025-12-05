import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { uploadToS3 } from "@/lib/s3";
import { getAuthContext } from "@/lib/auth";
import jwt from "jsonwebtoken";

const SECRET = process.env.SECRET || "your-secret-key";

export async function GET(req: NextRequest) {
  try {
    const context = await getAuthContext(req);

    const company = await prisma.company.findUnique({
      where: { id: context.companyId },
    });

    return NextResponse.json(company);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: err instanceof Error ? err.message : err },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const context = await getAuthContext(req);
    console.log("Context:", context);

    // Verify user exists before proceeding
    const existingUser = await prisma.user.findUnique({
      where: { email: context.email },
    });

    if (!existingUser) {
      return NextResponse.json(
        { message: "User not found. Please sign up first." },
        { status: 404 }
      );
    }

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json();

      const company = await prisma.company.create({
        data: {
          name: body.name,
          phone: body.phone,
          email: body.email,
          street: body.street,
          state: body.state,
          zipcode: parseInt(body.zipcode) || 0,
          license: body.license,
          fees: parseFloat(body.fees) || 0,
          type: body.type,
          brands: body.brands,
        },
      });

      const user = await prisma.user.update({
        where: { email: context.email },
        data: { companyId: company.id, status: "Email Verified" },
      });

      const token = jwt.sign(
        {
          companyId: company.id,
          email: user.email,
          id: user.id,
          role: user.role,
        },
        SECRET,
        { expiresIn: "24h" }
      );

      const response = NextResponse.json(company);
      response.cookies.set("otdjwt", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        maxAge: 86400000,
      });

      return response;
    }

    // Handle multipart form data with file upload
    const formData = await req.formData();
    const file = formData.get("file") as File;

    const fields: any = {
      name: formData.get("name") as string,
      phone: formData.get("phone") as string,
      email: formData.get("email") as string,
      street: formData.get("street") as string,
      state: formData.get("state") as string,
      zipcode: parseInt(formData.get("zipcode") as string) || 0,
      license: formData.get("license") as string,
      fees: parseFloat(formData.get("fees") as string) || 0,
      type: formData.get("type") as string,
      brands: JSON.parse((formData.get("brands") as string) || "[]"),
    };

    const company = await prisma.company.create({
      data: fields,
    });

    if (file) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const fileExtension = file.name.split(".").pop();

      const uploadParams = {
        Body: buffer,
        Bucket: "uploads-otd",
        ContentType: file.type,
        Key: `${company.id}/license.${fileExtension}`,
      };

      const uploadResponse = await uploadToS3(uploadParams);

      await prisma.company.update({
        where: { id: company.id },
        data: { licenseS3: uploadResponse.Location },
      });
    }

    const user = await prisma.user.update({
      where: { email: context.email },
      data: { companyId: company.id, status: "Email Verified" },
    });

    const token = jwt.sign(
      {
        companyId: company.id,
        email: user.email,
        id: user.id,
        role: user.role,
      },
      SECRET,
      { expiresIn: "24h" }
    );

    const response = NextResponse.json(company);
    response.cookies.set("otdjwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 86400000,
    });

    return response;
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: err instanceof Error ? err.message : err },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const context = await getAuthContext(req);
    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json();

      const company = await prisma.company.update({
        where: { id: context.companyId },
        data: body,
      });

      return NextResponse.json(company);
    }

    // Handle multipart form data
    const formData = await req.formData();
    const file = formData.get("file") as File;

    const updateData: any = {};
    formData.forEach((value, key) => {
      if (key !== "file") {
        updateData[key] = value;
      }
    });

    if (file) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const fileExtension = file.name.split(".").pop();

      const uploadParams = {
        Body: buffer,
        Bucket: "uploads-otd",
        ContentType: file.type,
        Key: `${context.companyId}/license.${fileExtension}`,
      };

      const uploadResponse = await uploadToS3(uploadParams);
      updateData.licenseS3 = uploadResponse.Location;
    }

    const company = await prisma.company.update({
      where: { id: context.companyId },
      data: updateData,
    });

    return NextResponse.json(company);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: err instanceof Error ? err.message : err },
      { status: 500 }
    );
  }
}
