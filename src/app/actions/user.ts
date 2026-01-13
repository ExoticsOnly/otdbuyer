"use server";
import { prisma } from "@/libs/prismaDb";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";

import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_SERVER,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_PORT === "465",
  auth: {
    user: process.env.SMTP_LOGIN,
    pass: process.env.SMTP_PASSWORD,
  },
});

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


// Add this function to your @/app/actions/user.ts file
export async function updateTextNumber(textNumber: string) {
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
    const cleanedNumber = textNumber.replace(/\D/g, '');

    if (user.role === "DEALER" || user.role === "dealer" || user.role === "SALESPERSON" || user.role === "salesperson") {
      if (!user.companyId) {
        return { success: false, error: "Dealer must be associated with a company" };
      }

      await prisma.company.update({
        where: { id: user.companyId },
        data: { phone: cleanedNumber },
      });
    } else {
      await prisma.user.update({
        where: { id: session.user.id },
        data: { phone: cleanedNumber },
      });
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating text number:", error);
    return { success: false, error: "Failed to update text number" };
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

export async function updateDealerCenterId(dealerCenterId: string) {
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
        role: true, 
        companyId: true,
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

    // Always store at User level
    await prisma.user.update({
      where: { id: session.user.id },
      data: { dealerCenterId },
    });

    // Send notification email to Farid
    try {
      const userName = user.name || "Unknown User";
      const userEmail = user.email || "No email";
      const companyName = user.Company?.name || "No company";

      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #4F46E5; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
            .content { background-color: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
            .info-box { background-color: white; border-left: 4px solid #4F46E5; padding: 15px; margin: 20px 0; border-radius: 4px; }
            .credentials { background-color: #1f2937; color: #10b981; padding: 15px; border-radius: 4px; font-family: monospace; margin: 15px 0; }
            .label { font-weight: bold; color: #4F46E5; }
            .value { color: #1f2937; }
            .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>New DealerCenter ID Added</h1>
            </div>
            <div class="content">
              <p>Hello Team DealerCenter,</p>
              
              <p>A dealer has just added their DealerCenter ID to the platform. Please set up their inventory sync.</p>
              
              <div class="info-box">
                <h3 style="margin-top: 0; color: #4F46E5;">Dealer Information</h3>
                <p><span class="label">User Name:</span> <span class="value">${userName}</span></p>
                <p><span class="label">User Email:</span> <span class="value">${userEmail}</span></p>
                <p><span class="label">Company:</span> <span class="value">${companyName}</span></p>
                <p><span class="label">DealerCenter ID (DCID):</span> <span class="value" style="font-size: 18px; font-weight: bold;">${dealerCenterId}</span></p>
              </div>

              <h3 style="color: #4F46E5;">FTP Server Credentials</h3>
              <div class="credentials">
                <p style="margin: 5px 0;"><strong>Host:</strong> s-7b5658db2f78452e9.server.transfer.us-east-1.amazonaws.com</p>
                <p style="margin: 5px 0;"><strong>Port:</strong> 21</p>
                <p style="margin: 5px 0;"><strong>Username:</strong> dealercenter</p>
                <p style="margin: 5px 0;"><strong>Password:</strong> dealercenterXoutthedoor</p>
              </div>

              <div class="info-box" style="border-left-color: #f59e0b; background-color: #fffbeb;">
                <p style="margin: 0;"><strong>⚠️ Action Required:</strong></p>
                <p style="margin: 5px 0 0 0;">Please configure the FTP server to sync inventory for DCID: <strong>${dealerCenterId}</strong></p>
              </div>

              <p style="margin-top: 30px;">The Lambda function will automatically process their inventory once the CSV file is uploaded to the FTP server.</p>
              
              <div class="footer">
                <p>This is an automated notification from OutTheDoor</p>
                <p>© ${new Date().getFullYear()} OutTheDoor. All rights reserved.</p>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      const textContent = `
New DealerCenter ID Added

Dealer Information:
- User Name: ${userName}
- User Email: ${userEmail}
- Company: ${companyName}
- DealerCenter ID (DCID): ${dealerCenterId}

FTP Server Credentials:
Host: s-7b5658db2f78452e9.server.transfer.us-east-1.amazonaws.com
Port: 21
Username: dealercenter
Password: dealercenterXoutthedoor

Action Required:
Please configure the FTP server to sync inventory for DCID: ${dealerCenterId}

The Lambda function will automatically process their inventory once the CSV file is uploaded.

---
This is an automated notification from OutTheDoor
      `;

      await transporter.sendMail({
        from: `OutTheDoor <noreply@outthedoor.ai>`,
        to: "farid@onelabventures.com",
        subject: `New DealerCenter ID Added: ${dealerCenterId}`,
        text: textContent,
        html: htmlContent,
      });

      console.log(`Notification email sent for DCID: ${dealerCenterId}`);
    } catch (emailError) {
      console.error("Error sending notification email:", emailError);
      // Don't fail the whole operation if email fails
    }

    return { success: true };
  } catch (error) {
    console.error("Error updating DealerCenter ID:", error);
    return { success: false, error: "Failed to update DealerCenter ID" };
  }
}

export async function getDealerCenterId() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return { success: false, error: "Unauthorized", dealerCenterId: null };
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { 
        id: true, 
        dealerCenterId: true,
      },
    });

    if (!user) {
      return { success: false, error: "User not found", dealerCenterId: null };
    }

    return { success: true, dealerCenterId: user.dealerCenterId };
  } catch (error) {
    console.error("Error fetching DealerCenter ID:", error);
    return { success: false, error: "Failed to fetch DealerCenter ID", dealerCenterId: null };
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