import { NextRequest, NextResponse } from "next/server";
import sgMail from "@sendgrid/mail";

// Configure SendGrid with API key
console.log("SendGrid API Key:", process.env.SENDGRID_API_KEY);
sgMail.setApiKey(process.env.SENDGRID_API_KEY!);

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

    // Email configuration for SendGrid
    const msg = {
      to: email,
      from: "noreply@outthedoor.ai", // Must be verified in SendGrid
      subject: "Email Code from OutTheDoor",
      text: body.replace(/<br\/>/g, "\n").replace(/<\/?b>/g, ""),
      html: `<p>${body.replace(/\n/g, "<br/>")}</p>`,
    };

    // Send email using SendGrid
    try {
      await sgMail.send(msg);
    } catch (err: any) {
      console.error("Email sending error:", err);
      return NextResponse.json(
        { message: "Failed to send email", error: err.message },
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
