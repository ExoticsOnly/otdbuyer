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

    if (user.role === "DEALER" || user.role === "dealer" || user.role === "SALESPERSON" || user.role === "salesperson") {
      if (!user.companyId) {
        return { success: false, error: "Dealer must be associated with a company" };
      }

      await prisma.company.update({
        where: { id: user.companyId },
        data: { facebookPageId },
      });
    } else {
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

    const facebookPageId = (user.role === "DEALER" || user.role === "dealer" || user.role === "SALESPERSON" || user.role === "salesperson")
      ? user.Company?.facebookPageId
      : user.facebookPageId;

    return { success: true, facebookPageId };
  } catch (error) {
    console.error("Error fetching Facebook Page ID:", error);
    return { success: false, error: "Failed to fetch Facebook Page ID", facebookPageId: null };
  }
}

// ✅ Add WhatsApp Business Number functions
export async function updateWhatsappBusinessNumber(whatsappBusinessNumber: string) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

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

    // Remove any non-numeric characters from the phone number
    const cleanedNumber = whatsappBusinessNumber.replace(/\D/g, '');

    if (user.role === "DEALER" || user.role === "dealer" || user.role === "SALESPERSON" || user.role === "salesperson") {
      if (!user.companyId) {
        return { success: false, error: "Dealer must be associated with a company" };
      }

      await prisma.company.update({
        where: { id: user.companyId },
        data: { whatsappBusinessNumber: cleanedNumber },
      });
    } else {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { whatsappBusinessNumber: cleanedNumber },
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating WhatsApp Business Number:", error);
    return { success: false, error: "Failed to update WhatsApp Business Number" };
  }
}

export async function getWhatsappBusinessNumber() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized", whatsappBusinessNumber: null };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { 
        id: true, 
        role: true, 
        companyId: true,
        whatsappBusinessNumber: true,
        Company: {
          select: {
            whatsappBusinessNumber: true,
          },
        },
      },
    });

    if (!user) {
      return { success: false, error: "User not found", whatsappBusinessNumber: null };
    }

    const whatsappBusinessNumber = (user.role === "DEALER" || user.role === "dealer" || user.role === "SALESPERSON" || user.role === "salesperson")
      ? user.Company?.whatsappBusinessNumber
      : user.whatsappBusinessNumber;

    return { success: true, whatsappBusinessNumber };
  } catch (error) {
    console.error("Error fetching WhatsApp Business Number:", error);
    return { success: false, error: "Failed to fetch WhatsApp Business Number", whatsappBusinessNumber: null };
  }
}
