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
        status: "Email Verification Pending",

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




export const getUsers = async ({
  page,
  search,
  searchKeys,
  sortBy,
}: {
  page?: number;
  search?: string;
  searchKeys?: string[];
  sortBy?: any;
}) => {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      throw new Error("Unauthorized");
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        companyId: true,
        role: true,
      },
    });

    if (!user?.companyId) {
      throw new Error("No company found");
    }

    const currentPage = page || 1;
    const pageSize = 10;

    // ✅ Build query filters exactly like Listings API
    let queryFilters: any = {
      companyId: user.companyId,
    };

    // ✅ Add search filters separately (not nested in AND)
    if (search && search.trim().length > 0) {
      let keysToSearch = ["name", "email", "role"]; // Default keys

      if (searchKeys && Array.isArray(searchKeys) && searchKeys.length > 0) {
        keysToSearch = searchKeys.filter(k => typeof k === 'string');
        
        if (keysToSearch.length === 0) {
          keysToSearch = ["name", "email", "role"];
        }
      }

      // ✅ Build OR conditions for search (just like Listings)
      const searchConditions = keysToSearch.map((key) => ({
        [key]: { contains: search, mode: "insensitive" as const }
      }));

      // ✅ Add OR to the filter (this works with companyId at the same level)
      queryFilters.OR = searchConditions;
    }

    // ✅ Parse sortBy if provided
    let orderBy: any = { createdAt: "desc" }; // default
    if (sortBy) {
      try {
        const parsedSortBy = typeof sortBy === "string" ? JSON.parse(sortBy) : sortBy;
        if (parsedSortBy && typeof parsedSortBy === "object") {
          orderBy = parsedSortBy;
        }
      } catch (e) {
        console.error("Invalid sortBy JSON:", e);
      }
    }

    console.log("Query filters:", JSON.stringify(queryFilters, null, 2));

    const [users, totalCount] = await prisma.$transaction([
      prisma.user.findMany({
        where: queryFilters,
        orderBy,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          companyId: true,
          createdAt: true,
        },
        skip: (currentPage - 1) * pageSize,
        take: pageSize,
      }),
      prisma.user.count({ where: queryFilters }),
    ]);

    console.log("Found users:", users.length);
    console.log("Total count:", totalCount);

    const totalPages = Math.ceil(totalCount / pageSize);

    return {
      currentPage,
      data: users,
      pageSize,
      totalCount,
      totalPages,
    };
  } catch (error) {
    console.error("Error fetching users:", error);
    throw error;
  }
};