import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import { prisma } from "@/lib/prisma";

const SECRET = process.env.SECRET || "your-secret-key";

export async function POST(req: NextRequest) {
  try {
    const { email, role } = await req.json();

    // Validate input
    if (!email || !role) {
      return NextResponse.json(
        { message: "Bad request - email and role required" },
        { status: 400 }
      );
    }

    // Validate role enum (adjust based on your Prisma schema)
    const validRoles = ["USER", "ADMIN", "DEALER", "SALESPERSON"];
    if (!validRoles.includes(role.toUpperCase())) {
      return NextResponse.json(
        { message: `Invalid role. Must be one of: ${validRoles.join(", ")}` },
        { status: 400 }
      );
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (!existingUser) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    // Update user role
    const updatedUser = await prisma.user.update({
      where: { email },
      data: { role: role.toUpperCase() },
    });

    // Generate new JWT token with updated role
    const token = jwt.sign(
      {
        id: updatedUser.id,
        email: updatedUser.email,
        role: updatedUser.role,
      },
      SECRET,
      { expiresIn: "24h" }
    );

    // Create response with updated user data
    const response = NextResponse.json({
      id: updatedUser.id,
      email: updatedUser.email,
      role: updatedUser.role,
      status: updatedUser.status,
      message: "Role updated successfully",
    });

    // Update HTTP-only cookie with new token
    response.cookies.set("otdjwt", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 86400000, // 24 hours
      path: "/",
    });

    return response;
  } catch (err) {
    console.error("Update role error:", err);
    return NextResponse.json(
      { message: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
