import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

// Configure Nodemailer transporter with SMTP credentials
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
    const { name, email, password, role, companyName } = await req.json();

    if (!name || !email || !password || !role) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const loginUrl = `${process.env.NEXTAUTH_URL}/sign-in`;

    // Email HTML template
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Team Invitation</title>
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
            .credentials {
              background-color: #f5f5f5;
              border-left: 4px solid #008CFF;
              padding: 15px;
              margin: 20px 0;
            }
            .credentials p {
              margin: 8px 0;
            }
            .credential-label {
              font-weight: bold;
              color: #555;
            }
            .credential-value {
              color: #008CFF;
              font-family: monospace;
              font-size: 16px;
            }
            .button {
              display: inline-block;
              background-color: #008CFF;
              color: white !important;
              padding: 12px 30px;
              text-decoration: none;
              border-radius: 5px;
              margin: 20px 0;
              font-weight: bold;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #ddd;
              color: #666;
              font-size: 14px;
            }
            .warning {
              background-color: #fff3cd;
              border-left: 4px solid #ffc107;
              padding: 12px;
              margin: 20px 0;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1 style="margin: 0;">Welcome to OutTheDoor</h1>
            </div>
            <div class="content">
              <h2>Hi ${name},</h2>
              <p>You've been invited to join <strong>${companyName}</strong> as a <strong>${role}</strong>.</p>
              
              <p>Your account has been created with the following credentials:</p>
              
              <div class="credentials">
                <p>
                  <span class="credential-label">Email:</span><br>
                  <span class="credential-value">${email}</span>
                </p>
                <p>
                  <span class="credential-label">Temporary Password:</span><br>
                  <span class="credential-value">${password}</span>
                </p>
                <p>
                  <span class="credential-label">Role:</span><br>
                  <span class="credential-value">${role}</span>
                </p>
              </div>

              <div class="warning">
                <strong>⚠️ Security Reminder:</strong> Please change your password after your first login for security purposes.
              </div>

              <div style="text-align: center;">
                <a href="${loginUrl}" class="button">Login to Your Account</a>
              </div>

              <p>If you have any questions or need assistance, please contact your team administrator.</p>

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

    // Plain text version
    const textContent = `
Welcome to ${companyName}!

Hi ${name},

You've been invited to join ${companyName} as a ${role}.

Your account credentials:
Email: ${email}
Temporary Password: ${password}
Role: ${role}

Login here: ${loginUrl}

⚠️ Security Reminder: Please change your password after your first login.

If you have any questions, please contact your team administrator.

Best regards,
${companyName} Team
    `;

    // Send email
    await transporter.sendMail({
      from: '"OutTheDoor" <noreply@leadcentral.io>', // sender address
      to: email,
      subject: `Welcome to ${companyName} - Your Account Details`,
      text: textContent,
      html: htmlContent,
    });

    return NextResponse.json(
      { success: true, message: "Invitation email sent successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error sending invitation email:", error);
    return NextResponse.json(
      { error: "Failed to send invitation email" },
      { status: 500 }
    );
  }
}
