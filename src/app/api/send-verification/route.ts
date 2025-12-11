import { NextRequest, NextResponse } from "next/server";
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

export async function POST(req: NextRequest) {
  try {
    const { name, email, verificationCode, companyName } = await req.json();

    if (!name || !email || !verificationCode) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Verify Your Email</title>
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
              <h1 style="margin: 0;">Verify Your Email Address</h1>
            </div>
            <div class="content">
              <h2>Hi ${name},</h2>
              <p>Thank you for joining <strong>${companyName}</strong>!</p>
              
              <p>To complete your registration and activate your account, please use the verification code below:</p>
              
              <div class="code-box">
                <div class="code">${verificationCode}</div>
              </div>

              <p>Enter this code in the verification page to activate your account.</p>

              <div class="warning">
                <strong>⏰ Important:</strong> This verification code will expire in 24 hours.
              </div>

              <p>If you didn't request this verification, please ignore this email or contact your administrator.</p>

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
Verify Your Email Address

Hi ${name},

Thank you for joining ${companyName}!

Your verification code is: ${verificationCode}

Enter this code in the verification page to activate your account.

⏰ Important: This verification code will expire in 24 hours.

If you didn't request this verification, please ignore this email or contact your administrator.

Best regards,
${companyName} Team
    `;

    await transporter.sendMail({
      from: `"${companyName}" <${process.env.SMTP_LOGIN}>`,
      to: email,
      subject: `Verify Your Email - ${companyName}`,
      text: textContent,
      html: htmlContent,
    });

    return NextResponse.json(
      { success: true, message: "Verification email sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error sending verification email:", error);
    return NextResponse.json(
      { error: "Failed to send verification email" },
      { status: 500 }
    );
  }
}
