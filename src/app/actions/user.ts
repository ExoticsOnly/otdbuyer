"use server";
import { prisma } from "@/libs/prismaDb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";

export async function updateFacebookPageId(facebookPageId: string) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    // ✅ Fetch user to check role and companyId
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { 
        id: true, 
        role: true, 
        companyId: true 
      },
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    // ✅ If DEALER role, update Company table, otherwise update User table
    if (user.role === "DEALER" || user.role === "dealer") {
      if (!user.companyId) {
        return { success: false, error: "Dealer must be associated with a company" };
      }

      // Update Company's Facebook Page ID
      await prisma.company.update({
        where: { id: user.companyId },
        data: { facebookPageId },
      });
    } else {
      // Update User's Facebook Page ID
      await prisma.user.update({
        where: { id: session.user.id },
        data: { facebookPageId },
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating Facebook Page ID:", error);
    return { success: false, error: "Failed to update Facebook Page ID" };
  }
}

// ✅ Add function to get current Facebook Page ID
export async function getFacebookPageId() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized", facebookPageId: null };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { 
        id: true, 
        role: true, 
        companyId: true,
        facebookPageId: true,
        Company: {
          select: {
            facebookPageId: true,
          },
        },
      },
    });

    if (!user) {
      return { success: false, error: "User not found", facebookPageId: null };
    }

    // Return Facebook Page ID based on role
    const facebookPageId = (user.role === "DEALER" || user.role === "dealer")
      ? user.Company?.facebookPageId
      : user.facebookPageId;

    return { success: true, facebookPageId };
  } catch (error) {
    console.error("Error fetching Facebook Page ID:", error);
    return { success: false, error: "Failed to fetch Facebook Page ID", facebookPageId: null };
  }
}
