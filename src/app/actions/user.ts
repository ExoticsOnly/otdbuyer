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


export async function resendVerificationEmail() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        status: true,
        Company: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    if (user.status === "active") {
      return { success: false, error: "Email already verified" };
    }

    if (!user.email) {
      return { success: false, error: "No email address found" };
    }

    // Generate 6-digit verification code
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours

    // Store verification code in user record
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: verificationCode, // Reusing this field for verification
        passwordResetTokenExp: expiresAt,
      },
    });

    // Send verification email
    const emailResult = await fetch(`${process.env.NEXTAUTH_URL}/api/send-verification`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: user.name,
        email: user.email,
        verificationCode,
        companyName: user.Company?.name || "Your Company",
      }),
    });

    if (!emailResult.ok) {
      return { success: false, error: "Failed to send verification email" };
    }

    return { success: true };
  } catch (error) {
    console.error("Error resending verification email:", error);
    return { success: false, error: "Failed to resend verification email" };
  }
}

// ✅ Verify email with code
export async function verifyEmail(code: string) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized" };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        passwordResetToken: true,
        passwordResetTokenExp: true,
        status: true,
      },
    });

    if (!user) {
      return { success: false, error: "User not found" };
    }

    if (user.status === "active") {
      return { success: false, error: "Email already verified" };
    }

    // Check if code matches and hasn't expired
    if (user.passwordResetToken !== code) {
      return { success: false, error: "Invalid verification code" };
    }

    if (!user.passwordResetTokenExp || user.passwordResetTokenExp < new Date()) {
      return { success: false, error: "Verification code has expired" };
    }

    // Update user status and clear verification code
    await prisma.user.update({
      where: { id: user.id },
      data: {
        status: "active",
        emailVerified: new Date(),
        passwordResetToken: null,
        passwordResetTokenExp: null,
      },
    });

    return { success: true };
  } catch (error) {
    console.error("Error verifying email:", error);
    return { success: false, error: "Failed to verify email" };
  }
}