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

// ✅ Server action for adding team member
export async function addTeamMember(data: AddTeamMemberData) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        Company: true,
      },
    });

    if (!currentUser) {
      return { success: false, error: "User not found" };
    }

    if (
      currentUser.role !== "DEALER" &&
      currentUser.role !== "dealer" &&
      currentUser.role !== "SALESPERSON" &&
      currentUser.role !== "salesperson"
    ) {
      return {
        success: false,
        error: "Only dealers and salespersons can add team members",
      };
    }

    if (!currentUser.companyId) {
      return {
        success: false,
        error: "No company associated with your account",
      };
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (existingUser) {
      return { success: false, error: "Email already registered" };
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    const newUser = await prisma.user.create({
      data: {
        name: data.name,
        email: data.email,
        password: hashedPassword,
        role: data.role,
        companyId: currentUser.companyId,
        status: "Email Verification Pending",
        address: currentUser.address,
        phone: currentUser.Company?.phone || currentUser.phone,
        facebookPageId:
          currentUser.facebookPageId || currentUser.Company?.facebookPageId,
        whatsappBusinessNumber:
          currentUser.whatsappBusinessNumber ||
          currentUser.Company?.whatsappBusinessNumber,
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
    const response = await fetch(
      `${process.env.NEXTAUTH_URL}/api/send-invitation`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      }
    );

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

// ✅ Server action for getting users
export async function getUsers({
  page,
  search,
  searchKeys,
  sortBy,
}: {
  page?: number;
  search?: string;
  searchKeys?: string[];
  sortBy?: any;
}) {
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
        keysToSearch = searchKeys.filter((k) => typeof k === "string");

        if (keysToSearch.length === 0) {
          keysToSearch = ["name", "email", "role"];
        }
      }

      // ✅ Build OR conditions for search (just like Listings)
      const searchConditions = keysToSearch.map((key) => ({
        [key]: { contains: search, mode: "insensitive" as const },
      }));

      // ✅ Add OR to the filter (this works with companyId at the same level)
      queryFilters.OR = searchConditions;
    }

    // ✅ Parse sortBy if provided
    let orderBy: any = { createdAt: "desc" }; // default
    if (sortBy) {
      try {
        const parsedSortBy =
          typeof sortBy === "string" ? JSON.parse(sortBy) : sortBy;
        if (parsedSortBy && typeof parsedSortBy === "object") {
          orderBy = parsedSortBy;
        }
      } catch (e) {
        console.error("Invalid sortBy JSON:", e);
      }
    }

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
}

// ✅ Server action for updating user
export async function updateUser(formData: {
  id: string;
  name: string;
  email: string;
  role: string;
  status?: string;
}) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    // Get the current user making the request
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        companyId: true,
        role: true,
      },
    });

    if (!currentUser?.companyId) {
      return { success: false, error: "No company found" };
    }

    // Get the user being updated
    const userToUpdate = await prisma.user.findUnique({
      where: { id: formData.id },
      select: {
        companyId: true,
        email: true,
      },
    });

    // Verify the user belongs to the same company
    if (userToUpdate?.companyId !== currentUser.companyId) {
      return {
        success: false,
        error: "You can only update users in your company",
      };
    }

    // Check if email is being changed and if it's already in use
    if (formData.email !== userToUpdate.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email: formData.email },
      });

      if (existingUser && existingUser.id !== formData.id) {
        return { success: false, error: "Email already in use" };
      }
    }

    // Update the user
    const updatedUser = await prisma.user.update({
      where: { id: formData.id },
      data: {
        name: formData.name,
        email: formData.email,
        role: formData.role,
        status: formData.status,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        companyId: true,
        createdAt: true,
      },
    });

    // If email changed, send verification email
    if (formData.email !== userToUpdate.email) {
      await sendInvitationEmail({
        name: formData.name,
        email: formData.email,
        password: "", // Password won't be sent in update
        role: formData.role,
        companyName: "Your Company",
      });
    }

    return { success: true, data: updatedUser };
  } catch (error) {
    console.error("Error updating user:", error);
    return { success: false, error: "Failed to update user" };
  }
}

export async function deleteUser(id: string) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    // Get the current user making the request
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        companyId: true,
        role: true,
      },
    });

    if (!currentUser?.companyId) {
      return { success: false, error: "No company found" };
    }

    // Get the user being deleted
    const userToDelete = await prisma.user.findUnique({
      where: { id },
      select: {
        companyId: true,
        name: true,
        email: true,
        _count: {
          select: {
            dealerLeads: true,  // Fixed: use dealerLeads instead of leads
          },
        },
      },
    });

    if (!userToDelete) {
      return { success: false, error: "User not found" };
    }

    // Verify the user belongs to the same company
    if (userToDelete.companyId !== currentUser.companyId) {
      return {
        success: false,
        error: "You can only delete users in your company",
      };
    }

    // Prevent self-deletion
    if (id === session.user.id) {
      return { success: false, error: "You cannot delete your own account" };
    }

    // Use a transaction to ensure both operations succeed or fail together
    await prisma.$transaction(async (tx) => {
      // Step 1: Unassign all leads from this user (set userId to null)
      const unassignedLeads = await tx.leads.updateMany({
        where: {
          userId: id,  // This targets the dealerLeads relation
        },
        data: {
          userId: null,
          status: "NEW", // Optional: update status to indicate unassigned
        },
      });

      console.log(`Unassigned ${unassignedLeads.count} leads from user ${userToDelete.email}`);

      // Step 2: Delete the user
      await tx.user.delete({
        where: { id },
      });
    });

    return {
      success: true,
      message: `User removed successfully. ${userToDelete._count.dealerLeads} lead(s) have been unassigned.`,
      unassignedLeadsCount: userToDelete._count.dealerLeads,  // Fixed: use dealerLeads
    };
  } catch (error) {
    console.error("Error deleting user:", error);
    return { success: false, error: "Failed to delete user" };
  }
}


// ✅ Server action for resending invite
export async function resendInvite(email: string) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    // Get the current user making the request
    const currentUser = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        companyId: true,
        Company: true,
      },
    });

    if (!currentUser?.companyId) {
      return { success: false, error: "No company found" };
    }

    // Get the user to send invite to
    const userToInvite = await prisma.user.findUnique({
      where: { email },
      select: {
        companyId: true,
        name: true,
        email: true,
        role: true,
      },
    });

    if (!userToInvite) {
      return { success: false, error: "User not found" };
    }

    // Verify the user belongs to the same company
    if (userToInvite.companyId !== currentUser.companyId) {
      return {
        success: false,
        error: "You can only send invites to users in your company",
      };
    }

    // Generate a temporary password for the resend
    const temporaryPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).slice(-8).toUpperCase();

    // Update the user's password with the new temporary one
    const hashedPassword = await bcrypt.hash(temporaryPassword, 10);
    await prisma.user.update({
      where: { email },
      data: {
        password: hashedPassword,
        status: "Email Verification Pending",
      },
    });

    // Send invitation email with the new temporary password
    const response = await fetch(
      `${process.env.NEXTAUTH_URL}/api/send-invitation`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: userToInvite.name || "",
          email: userToInvite.email || "",
          password: temporaryPassword,
          role: userToInvite.role || "",
          companyName: currentUser.Company?.name || "Your Company",
        }),
      }
    );

    const result = await response.json();

    if (response.ok) {
      return { success: true, message: "Invitation email sent successfully" };
    } else {
      return { success: false, error: result.error || "Failed to send invitation email" };
    }
  } catch (error) {
    console.error("Error resending invite:", error);
    return { success: false, error: "Failed to resend invite" };
  }
}
