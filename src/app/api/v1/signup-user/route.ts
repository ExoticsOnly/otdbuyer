import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const SECRET = process.env.SECRET || "your-secret-key";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { message: "Bad request - email and password required" },
        { status: 400 }
      );
    }

    // TODO: Add domain check for security
    // Example: const allowedDomains = ['company.com', 'trusted.com'];
    // const emailDomain = email.split('@')[1];
    // if (!allowedDomains.includes(emailDomain)) {
    //   return NextResponse.json({ message: 'Unauthorized domain' }, { status: 403 });
    // }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Upsert user (create if doesn't exist, update if exists)
    const user = await prisma.user.upsert({
      where: {
        email,
      },
      create: {
        email,
        password: hashedPassword,
        // role: "DEALER",
      },
      update: {
        password: hashedPassword,
        // role: "DEALER",
      },
    });

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: "DEALER",
      },
      SECRET,
      { expiresIn: "24h" }
    );

    // Create response with user data
    const response = NextResponse.json({
      id: user.id,
      email: user.email,
      // role: user.role,
      status: user.status,
    });

    // Set HTTP-only cookie
    response.cookies.set("otdjwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // Only HTTPS in production
      sameSite: "lax",
      maxAge: 86400000, // 24 hours in milliseconds
      path: "/",
    });

    return response;
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json(
      { message: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
