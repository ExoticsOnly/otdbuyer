import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

// Configure Nodemailer transporter with SMTP credentials
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_SERVER, // e.g., "smtp.gmail.com"
  port: parseInt(process.env.SMTP_PORT || "587"), // e.g., 587 or 465
  secure: process.env.SMTP_PORT === "465", // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_LOGIN, // your SMTP username/email
    pass: process.env.SMTP_PASSWORD, // your SMTP password
  },
});

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { message: "Missing email or password" },
        { status: 400 }
      );
    }

    // Generate 6-digit verification code
    const tempPassword = Math.floor(100000 + Math.random() * 900000);

    const body = `This is the email code to OutTheDoor, a dealer management platform.


Your email code is: ${tempPassword}


`;

    // Email details for Nodemailer
    const mailOptions = {
      from: '"OutTheDoor" <noreply@leadcentral.io>', // sender address
      to: email, // recipient email address
      subject: "Email Code from OutTheDoor",
      text: body.replace(/<br\/>/g, "\n").replace(/<\/?b>/g, ""), // plain text version
      html: `<p>${body.replace(/\n/g, "<br/>")}</p>`, // HTML version
    };

    // Send the email using Nodemailer
    try {
      await transporter.sendMail(mailOptions);
    } catch (err) {
      console.error("Email sending error:", err);
      return NextResponse.json(
        { message: "Failed to send email" },
        { status: 500 }
      );
    }

    return NextResponse.json({ code: tempPassword });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { message: err instanceof Error ? err.message : "Internal server error" },
      { status: 500 }
    );
  }
}
