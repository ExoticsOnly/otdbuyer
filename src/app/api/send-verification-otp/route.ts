import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";
import { prisma } from "@/libs/prismaDb";
import nodemailer from "nodemailer";

// Configure Nodemailer transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_SERVER,
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: process.env.SMTP_PORT === "465",
  auth: {
    user: process.env.SMTP_LOGIN,
    pass: process.env.SMTP_PASSWORD,
  },
});

export async function POST(req: NextRequest) {
  try {
    // Get session to verify user is authenticated
    const session = await getServerSession(authOptions);

    if (!session?.user?.id) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Fetch user details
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
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    if (!user.email) {
      return NextResponse.json(
        { message: "No email address found for this user" },
        { status: 400 }
      );
    }

    if (user.status === "active") {
      return NextResponse.json(
        { message: "Email already verified" },
        { status: 400 }
      );
    }

    // Generate 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes expiry

    // Store OTP in database
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: otp,
        passwordResetTokenExp: expiresAt,
      },
    });

    // Prepare email content
    const companyName = user.Company?.name || "OutTheDoor";
    
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Email Verification Code</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .container {
              background-color: #f9f9f9;
              border-radius: 10px;
              padding: 30px;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .header {
              background-color: #008CFF;
              color: white;
              padding: 20px;
              border-radius: 8px 8px 0 0;
              text-align: center;
            }
            .content {
              background-color: white;
              padding: 30px;
              border-radius: 0 0 8px 8px;
            }
            .code-box {
              background-color: #f5f5f5;
              border: 2px dashed #008CFF;
              padding: 20px;
              margin: 30px 0;
              text-align: center;
              border-radius: 8px;
            }
            .code {
              font-size: 36px;
              font-weight: bold;
              color: #008CFF;
              letter-spacing: 8px;
              font-family: monospace;
            }
            .warning {
              background-color: #fff3cd;
              border-left: 4px solid #ffc107;
              padding: 12px;
              margin: 20px 0;
              font-size: 14px;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #ddd;
              color: #666;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">Email Verification Code</h1>
            </div>
            <div class="content">
              <h2>Hi ${user.name || 'there'},</h2>
              <p>You requested an email verification code for your ${companyName} account.</p>
              
              <p>Use the verification code below to verify your email address:</p>
              
              <div class="code-box">
                <div class="code">${otp}</div>
              </div>

              <p>Enter this code in the verification page to activate your account.</p>

              <div class="warning">
                <strong>⏰ Important:</strong> This verification code will expire in 15 minutes.
              </div>

              <p>If you didn't request this code, please ignore this email or contact your administrator.</p>

              <p>Best regards,<br>${companyName} Team</p>
            </div>
            <div class="footer">
              <p>This is an automated email. Please do not reply to this message.</p>
              <p>&copy; ${new Date().getFullYear()} ${companyName}. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const textContent = `
Email Verification Code

Hi ${user.name || 'there'},

You requested an email verification code for your ${companyName} account.

Your verification code is: ${otp}

Enter this code in the verification page to activate your account.

⏰ Important: This verification code will expire in 15 minutes.

If you didn't request this code, please ignore this email or contact your administrator.

Best regards,
${companyName} Team
    `;

    // Send email
    await transporter.sendMail({
      from: `Out The Door <noreply@leadcentral.io>`,
      to: user.email,
      subject: `Email Verification Code - ${companyName}`,
      text: textContent,
      html: htmlContent,
    });

    return NextResponse.json({
      success: true,
      message: "Verification code sent successfully",
      expiresIn: "15 minutes",
    });

  } catch (error) {
    console.error("Error sending verification OTP:", error);
    return NextResponse.json(
      { message: error instanceof Error ? error.message : "Failed to send verification code" },
      { status: 500 }
    );
  }
}
