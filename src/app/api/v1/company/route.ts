import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { uploadToS3 } from "@/lib/s3";
import { getAuthContext } from "@/lib/auth";
import jwt from "jsonwebtoken";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";

const SECRET = process.env.SECRET || "your-secret-key";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { message: "Unauthorized. Please sign in." },
        { status: 401 },
      );
    }

    const userEmail = session.user.email;

    const existingUser = await prisma.user.findUnique({
      where: { email: userEmail },
    });

    if (!existingUser) {
      return NextResponse.json(
        { message: "User not found. Please sign up first." },
        { status: 404 },
      );
    }

    // ✅ If company already exists, return it with 200
    if (existingUser.companyId) {
      const existingCompany = await prisma.company.findUnique({
        where: { id: existingUser.companyId },
      });

      // edge case: user has companyId but company row missing
      if (!existingCompany) {
        return NextResponse.json(
          { message: "Company not found for this user." },
          { status: 404 },
        );
      }

      return NextResponse.json(
        {
          success: true,
          company: existingCompany,
          message: "Company already exists.",
        },
        { status: 200 },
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
          brands: body.brands || [],
        },
      });

      await prisma.user.update({
        where: { email: userEmail },
        data: { companyId: company.id, status: "Email Verified" },
      });

      return NextResponse.json(
        { success: true, company, message: "Company created successfully" },
        { status: 201 }, // (optional) keep as 200 if you prefer
      );
    }

    // multipart branch unchanged...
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

    const company = await prisma.company.create({ data: fields });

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

    await prisma.user.update({
      where: { email: userEmail },
      data: { companyId: company.id, status: "Email Verified" },
    });

    return NextResponse.json(
      { success: true, company, message: "Company created successfully" },
      { status: 201 },
    );
  } catch (err) {
    console.error("Company creation error:", err);
    return NextResponse.json(
      { message: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 },
    );
  }
}

export async function GET(req: NextRequest) {
  try {
    const context = await getAuthContext(req);

    if (!context.companyId) {
      return NextResponse.json(
        { message: "No company associated with this user" },
        { status: 404 },
      );
    }

    const company = await prisma.company.findUnique({
      where: { id: context.companyId },
    });

    return NextResponse.json(company);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: err instanceof Error ? err.message : err },
      { status: 500 },
    );
  }
}

// app/api/company/route.ts
export async function PUT(req: NextRequest) {
  try {
    const context = await getAuthContext(req);

    if (!context.companyId) {
      return NextResponse.json(
        { message: "No company associated with this user" },
        { status: 404 },
      );
    }

    const contentType = req.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      const body = await req.json();

      // Separate user-specific fields from company fields
      const { dealerCenterId, dealerWebsiteUrl, marketCheckDealerId, ...companyData } = body;

      // Update company data
      const company = await prisma.company.update({
        where: { id: context.companyId },
        data: {
          ...companyData,
          dealerWebsiteUrl, // Save website URL to company
          marketCheckDealerId, // Save MarketCheck dealer ID
        },
      });

      // Update user data if dealerCenterId is provided
      if (dealerCenterId !== undefined && context.id) {
        await prisma.user.update({
          where: { id: context.id },
          data: { dealerCenterId },
        });
      }

      return NextResponse.json(company);
    }

    // Handle multipart form data (existing code)
    const formData = await req.formData();
    const file = formData.get("file") as File;
    const dealerCenterId = formData.get("dealerCenterId") as string | null;
    const dealerWebsiteUrl = formData.get("dealerWebsiteUrl") as string | null;
    const marketCheckDealerId = formData.get("marketCheckDealerId") as string | null;

    const updateData: any = {};
    formData.forEach((value, key) => {
      if (key !== "file" && key !== "dealerCenterId" && key !== "marketCheckDealerId") {
        updateData[key] = value;
      }
    });

    if (dealerWebsiteUrl) {
      updateData.dealerWebsiteUrl = dealerWebsiteUrl;
    }

    if (marketCheckDealerId) {
      updateData.marketCheckDealerId = marketCheckDealerId;
    }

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

    if (dealerCenterId && context.id) {
      await prisma.user.update({
        where: { id: context.id },
        data: { dealerCenterId },
      });
    }

    return NextResponse.json(company);
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: err instanceof Error ? err.message : err },
      { status: 500 },
    );
  }
}
