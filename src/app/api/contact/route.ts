// app/api/contact/route.ts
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

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, interest, budget, message } = body;

    // Validate required fields
    if (!name || !email || !interest || !budget || !message) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    // Email to support team
    const supportEmailHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #008CFF 0%, #0077DD 100%);
              color: white;
              padding: 30px;
              border-radius: 10px 10px 0 0;
              text-align: center;
            }
            .content {
              background: #ffffff;
              border: 1px solid #e5e7eb;
              border-top: none;
              padding: 30px;
              border-radius: 0 0 10px 10px;
            }
            .field {
              margin-bottom: 20px;
              padding: 15px;
              background: #f9fafb;
              border-radius: 8px;
              border-left: 4px solid #008CFF;
            }
            .field-label {
              font-weight: 600;
              color: #111827;
              font-size: 14px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin-bottom: 8px;
            }
            .field-value {
              color: #374151;
              font-size: 16px;
              word-wrap: break-word;
            }
            .message-box {
              background: #f3f4f6;
              padding: 20px;
              border-radius: 8px;
              margin-top: 20px;
              white-space: pre-wrap;
              border: 1px solid #e5e7eb;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              padding-top: 20px;
              border-top: 1px solid #e5e7eb;
              color: #6b7280;
              font-size: 14px;
            }
            .badge {
              display: inline-block;
              padding: 4px 12px;
              background: #008CFF;
              color: white;
              border-radius: 20px;
              font-size: 12px;
              font-weight: 600;
              margin-top: 5px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="margin: 0; font-size: 28px;">New Contact Form Submission</h1>
            <p style="margin: 10px 0 0 0; opacity: 0.9;">OutTheDoor Contact Us</p>
          </div>
          
          <div class="content">
            <div class="field">
              <div class="field-label">Name</div>
              <div class="field-value">${name}</div>
            </div>

            <div class="field">
              <div class="field-label">Email</div>
              <div class="field-value">
                <a href="mailto:${email}" style="color: #008CFF; text-decoration: none;">${email}</a>
              </div>
            </div>

            <div class="field">
              <div class="field-label">Interest</div>
              <div class="field-value">
                ${interest}
                <span class="badge">${interest}</span>
              </div>
            </div>

            <div class="field">
              <div class="field-label">Budget</div>
              <div class="field-value">${budget}</div>
            </div>

            <div class="field">
              <div class="field-label">Message</div>
              <div class="message-box">${message}</div>
            </div>

            <div style="margin-top: 30px; padding: 20px; background: #eff6ff; border-radius: 8px; border: 1px solid #bfdbfe;">
              <p style="margin: 0; color: #1e40af; font-size: 14px;">
                <strong>Submitted:</strong> ${new Date().toLocaleString('en-US', { 
                  dateStyle: 'full', 
                  timeStyle: 'short' 
                })}
              </p>
            </div>
          </div>

          <div class="footer">
            <p>This email was sent from the OutTheDoor contact form.</p>
            <p style="margin-top: 10px;">
              <a href="mailto:${email}" style="color: #008CFF; text-decoration: none;">Reply to ${name}</a>
            </p>
          </div>
        </body>
      </html>
    `;

    // Confirmation email to user
    const userEmailHTML = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .header {
              background: linear-gradient(135deg, #008CFF 0%, #0077DD 100%);
              color: white;
              padding: 40px;
              border-radius: 10px;
              text-align: center;
            }
            .content {
              padding: 30px 0;
            }
            .card {
              background: #ffffff;
              border: 1px solid #e5e7eb;
              padding: 30px;
              border-radius: 10px;
              margin: 20px 0;
            }
            .button {
              display: inline-block;
              padding: 14px 28px;
              background: #008CFF;
              color: white !important;
              text-decoration: none;
              border-radius: 8px;
              font-weight: 600;
              margin-top: 20px;
            }
            .footer {
              text-align: center;
              margin-top: 30px;
              color: #6b7280;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1 style="margin: 0; font-size: 32px;">👋 Thanks for reaching out!</h1>
            <p style="margin: 15px 0 0 0; font-size: 18px; opacity: 0.9;">We've received your message</p>
          </div>
          
          <div class="content">
            <p style="font-size: 16px; color: #374151;">Hi ${name},</p>
            
            <div class="card">
              <p style="margin-top: 0; font-size: 16px; color: #374151;">
                Thank you for contacting <strong>OutTheDoor</strong>! We've received your inquiry about 
                <strong>${interest}</strong> and our team will review your message shortly.
              </p>
              
              <p style="font-size: 16px; color: #374151;">
                We typically respond within <strong>24-48 hours</strong> during business days. 
                One of our team members will reach out to you at <strong>${email}</strong>.
              </p>

              <div style="background: #f9fafb; padding: 20px; border-radius: 8px; border-left: 4px solid #008CFF; margin: 20px 0;">
                <p style="margin: 0; color: #6b7280; font-size: 14px;"><strong>Your Message:</strong></p>
                <p style="margin: 10px 0 0 0; color: #374151; white-space: pre-wrap;">${message}</p>
              </div>
            </div>

            <p style="font-size: 16px; color: #374151;">
              In the meantime, feel free to explore our website:
            </p>

            <div style="text-align: center; margin: 30px 0;">
              <a href="${process.env.NEXT_PUBLIC_BASE_URL || 'https://outthedoor.ai'}/find-your-car" 
                 class="button">
                Browse Available Cars 🚗
              </a>
            </div>
          </div>

          <div class="footer">
            <p style="margin: 0;">Questions? Contact us at <a href="mailto:support@outthedoor.ai" style="color: #008CFF;">support@outthedoor.ai</a></p>
            <p style="margin: 10px 0 0 0;">© ${new Date().getFullYear()} OutTheDoor. All rights reserved.</p>
          </div>
        </body>
      </html>
    `;

    // Send email to support team
    await transporter.sendMail({
      from: `"OutTheDoor Contact Form" <${process.env.SMTP_LOGIN}>`,
      to: "support@outthedoor.ai",
      subject: `New Contact: ${interest} - ${name}`,
      html: supportEmailHTML,
      replyTo: email,
    });

    // Send confirmation email to user
    await transporter.sendMail({
      from: `"OutTheDoor" <${process.env.SMTP_LOGIN}>`,
      to: email,
      subject: "We've received your message - OutTheDoor",
      html: userEmailHTML,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Thank you for contacting us! We'll get back to you soon.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Contact form error:", error);
    return NextResponse.json(
      { error: "Failed to send message. Please try again." },
      { status: 500 }
    );
  }
}
