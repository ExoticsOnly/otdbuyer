"use server";

import { prisma } from "@/libs/prismaDb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";
import bcrypt from "bcryptjs";

interface AddTeamMemberData {
  name: string;
  email: string;
  role: string;
  password: string;
}

export async function addTeamMember(data: AddTeamMemberData) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    // Get the current dealer's information
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        Company: true,
      },
    });

    if (!currentUser) {
      return { success: false, error: "User not found" };
    }

    // Check if user is a dealer or salesperson with a company
    if ((currentUser.role !== "DEALER" && currentUser.role !== "dealer") && (currentUser.role !== "SALESPERSON" && currentUser.role !== "salesperson")) {
      return { success: false, error: "Only dealers and salespersons can add team members" };
    }

    if (!currentUser.companyId) {
      return { success: false, error: "No company associated with your account" };
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      return { success: false, error: "Email already registered" };
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    // Create new team member with same company details
    const newUser = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role,
        companyId: currentUser.companyId,
        status: "Pending", // Set to pending until they verify email
        
        // Copy relevant fields from dealer
        address: currentUser.address,
        phone: currentUser.Company?.phone || currentUser.phone,
        facebookPageId: currentUser.facebookPageId || currentUser.Company?.facebookPageId,
        whatsappBusinessNumber: currentUser.whatsappBusinessNumber || currentUser.Company?.whatsappBusinessNumber,
      },
    });

    // Send invitation email
    const emailResult = await sendInvitationEmail({
      name: data.name,
      email: data.email,
      password: data.password,
      role: data.role,
      companyName: currentUser.Company?.name || "Your Company",
    });

    if (!emailResult.success) {
      console.error("Failed to send invitation email:", emailResult.error);
      // Don't fail the entire operation if email fails
    }

    return {
      success: true,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        status: newUser.status,
      },
    };
  } catch (error) {
    console.error("Error adding team member:", error);
    return { success: false, error: "Failed to add team member" };
  }
}

async function sendInvitationEmail(data: {
  name: string;
  email: string;
  password: string;
  role: string;
  companyName: string;
}) {
  try {
    const response = await fetch(`${process.env.NEXTAUTH_URL}/api/send-invitation`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (response.ok) {
      return { success: true };
    } else {
      return { success: false, error: result.error };
    }
  } catch (error) {
    console.error("Error sending invitation email:", error);
    return { success: false, error: "Failed to send invitation email" };
  }
}

// Keep your existing getUsers function
export async function getUsers({
  page = 1,
  search = "",
  searchKeys = [],
  sortBy = {},
}: {
  page?: number;
  search?: string;
  searchKeys?: string[];
  sortBy?: Record<string, string>;
}) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return {
        data: [],
        currentPage: 1,
        totalPages: 0,
        totalCount: 0,
      };
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { companyId: true, role: true },
    });

    if (!currentUser?.companyId) {
      return {
        data: [],
        currentPage: 1,
        totalPages: 0,
        totalCount: 0,
      };
    }

    const pageSize = 10;
    const skip = (page - 1) * pageSize;

    // Build where clause
    const where: any = {
      companyId: currentUser.companyId,
    };

    // Add search if provided
    if (search && searchKeys.length > 0) {
      where.OR = searchKeys.map((key) => ({
        [key]: {
          contains: search,
          mode: "insensitive",
        },
      }));
    }

    const [users, totalCount] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: "desc" },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
        },
      }),
      prisma.user.count({ where }),
    ]);

    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      data: users,
      currentPage: page,
      totalPages,
      totalCount,
    };
  } catch (error) {
    console.error("Error fetching users:", error);
    return {
      data: [],
      currentPage: 1,
      totalPages: 0,
      totalCount: 0,
    };
  }
}
