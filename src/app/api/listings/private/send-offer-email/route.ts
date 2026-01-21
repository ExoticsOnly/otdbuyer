// app/api/listings/private/send-offer-email/route.ts
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { getAuthContext } from "@/lib/auth";
import { prisma } from "@/libs/prismaDb";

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
    // Get authenticated user context
    const authContext = await getAuthContext(req);

    const body = await req.json();
    const { email: providedEmail, name, vehicle, offer, formData } = body;

    // Use authenticated user's email, fallback to provided email
    const recipientEmail = authContext.email || providedEmail;
    const recipientName = authContext.name || name || "there";

    // Validate email
    if (!recipientEmail) {
      return NextResponse.json(
        {
          success: false,
          message: "Email is required. Please sign in or provide your email.",
        },
        { status: 400 },
      );
    }

    // Validate required fields
    if (!vehicle || !offer) {
      return NextResponse.json(
        { success: false, message: "Vehicle and offer details are required" },
        { status: 400 },
      );
    }

    // Format currency
    const formatCurrency = (amount: number) =>
      new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(amount);

    // ✅ NEW: mpg + condition parsing (no enum import)
    const mpgRawCandidate =
      formData?.mpg ?? vehicle?.mpg ?? vehicle?.MPG ?? offer?.mpg ?? null;
    const mpgRaw =
      mpgRawCandidate !== undefined && mpgRawCandidate !== null
        ? String(mpgRawCandidate).trim()
        : "";
    const mpg = mpgRaw ? Number(mpgRaw) : null;

    const conditionCandidate =
      formData?.condition ?? vehicle?.condition ?? null;
    const normalizedCondition =
      typeof conditionCandidate === "string"
        ? (() => {
            const c = conditionCandidate.trim().toLowerCase();
            if (c === "new") return "New";
            if (c === "used") return "Used";
            return null;
          })()
        : null;

    // Save instant offer listing to database
    const listing = await prisma.carListing.create({
      data: {
        // Vehicle Basic Info
        year: vehicle.year ? parseInt(vehicle.year) : null,
        make: vehicle.make || null,
        model: vehicle.model || null,
        trim: vehicle.trim || null,
        vin: vehicle.vin || null,

        // Pricing (use offer amount as listing price)
        listingPrice: offer.offerAmount || 0,
        otdPrice: offer.offerAmount || 0,

        // Vehicle Details
        engine: vehicle.engine || null,
        transmission: vehicle.transmission || null,
        driveType: vehicle.driveType || null,
        style: vehicle.style || null,
        mileage: vehicle.mileage ? parseInt(vehicle.mileage) : null,

        mpg: Number.isFinite(mpg) ? mpg : null,
        condition: normalizedCondition as any,

        // Colors
        exteriorColor: vehicle.exteriorColor || null,
        interiorColor: vehicle.interiorColor || null,

        // Location
        zipcode: formData?.zipCode || vehicle.zipCode || null,

        // Title & Condition
        titleType: formData?.titleType || null,
        hasAccident: formData?.hasAccident || false,

        // Keys & Tires
        numberOfKeys: formData?.numberOfKeys
          ? parseInt(formData.numberOfKeys)
          : null,
        tiresCondition: formData?.hasTireIssues ? "worn" : "good",

        // Contact Info
        contactName: recipientName || formData?.contactName || null,
        contactEmail: recipientEmail || null,
        contactPhone: formData?.contactPhone || null,

        // Seller Type
        sellerType: "private", // Instant offers are from private sellers

        // Status
        status: "pending", // Instant offers start as pending (awaiting inspection)

        // INSTANT OFFER FLAG
        isInstantOffer: true,

        // Payment status
        paymentStatus: "completed", // No payment needed for instant offers

        // User association (if authenticated)
        userId: authContext.id || null,

        // Images (if available)
        images: formData?.images || [],
        thumbnail: formData?.thumbnail || null,

        // Features (if available)
        exteriorFeatures: formData?.exteriorFeatures || [],
        interiorFeatures: formData?.interiorFeatures || [],
        technologyFeatures: formData?.technologyFeatures || [],
        safetyFeatures: formData?.safetyFeatures || [],
        otherFeatures: formData?.packageOptions || [],
      },
    });

    // Prepare email content
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Your Vehicle Offer Has Been Accepted</title>
          <style>
            body {
              font-family: 'Satoshi Variable', Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
              background-color: #f7f8fa;
            }
            .container {
              background-color: #ffffff;
              border-radius: 12px;
              overflow: hidden;
              box-shadow: 0 2px 8px rgba(0,0,0,0.1);
            }
            .header {
              background: linear-gradient(135deg, #008CFF 0%, #0A84FF 100%);
              color: white;
              padding: 30px 20px;
              text-align: center;
            }
            .header h1 {
              margin: 0;
              font-size: 24px;
              font-weight: bold;
            }
            .content {
              padding: 30px 20px;
            }
            .offer-box {
              background: linear-gradient(135deg, #F2F9FF 0%, #E8F4FF 100%);
              border-left: 4px solid #008CFF;
              padding: 20px;
              margin: 20px 0;
              border-radius: 8px;
            }
            .offer-amount {
              font-size: 32px;
              font-weight: bold;
              color: #008CFF;
              margin: 10px 0;
            }
            .reference-number {
              background-color: #f9fafb;
              border: 2px dashed #008CFF;
              padding: 15px;
              margin: 20px 0;
              text-align: center;
              border-radius: 8px;
            }
            .reference-number strong {
              color: #008CFF;
              font-size: 18px;
            }
            .vehicle-details {
              background-color: #f9fafb;
              border: 1px solid #e2e2e2;
              border-radius: 8px;
              padding: 20px;
              margin: 20px 0;
            }
            .detail-row {
              display: flex;
              justify-content: space-between;
              padding: 8px 0;
              border-bottom: 1px solid #e2e2e2;
            }
            .detail-row:last-child {
              border-bottom: none;
            }
            .detail-label {
              font-weight: 600;
              color: #424242;
            }
            .detail-value {
              color: #737373;
              text-align: right;
            }
            .info-box {
              background-color: #fff3cd;
              border-left: 4px solid #ffc107;
              padding: 15px;
              margin: 20px 0;
              border-radius: 4px;
            }
            .info-box ul {
              margin: 10px 0;
              padding-left: 20px;
            }
            .info-box li {
              margin: 5px 0;
            }
            .footer {
              text-align: center;
              padding: 20px;
              color: #666;
              font-size: 14px;
              border-top: 1px solid #e2e2e2;
            }
            @media only screen and (max-width: 600px) {
              .detail-row {
                flex-direction: column;
              }
              .detail-value {
                text-align: left;
                margin-top: 5px;
              }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎉 Congratulations!</h1>
              <p style="margin: 10px 0 0 0; font-size: 16px;">Your Instant Cash Offer Has Been Accepted</p>
            </div>

            <div class="content">
              <p>Hi ${recipientName},</p>

              <p>Great news! You've accepted our instant cash offer for your vehicle. Here are the details:</p>

              <div class="reference-number">
                <p style="margin: 0 0 5px 0; color: #424242;">Reference Number</p>
                <strong>OTD-${listing.id.toString().padStart(6, "0")}</strong>
              </div>

              <div class="offer-box">
                <div style="font-size: 14px; color: #424242; margin-bottom: 5px;">Your Instant Cash Offer</div>
                <div class="offer-amount">${formatCurrency(offer.offerAmount)}</div>
                <div style="font-size: 14px; color: #737373; margin-top: 10px;">
                  ${offer.offerReasoning || "Based on your vehicle's condition, market trends, and regional pricing."}
                </div>
              </div>

              <div class="vehicle-details">
                <h3 style="margin-top: 0; color: #424242;">Vehicle Details</h3>

                <div class="detail-row">
                  <span class="detail-label">Vehicle:</span>
                  <span class="detail-value">${vehicle.year} ${vehicle.make} ${vehicle.model}</span>
                </div>

                ${
                  vehicle.trim
                    ? `
                <div class="detail-row">
                  <span class="detail-label">Trim:</span>
                  <span class="detail-value">${vehicle.trim}</span>
                </div>
                `
                    : ""
                }

                ${
                  vehicle.vin
                    ? `
                <div class="detail-row">
                  <span class="detail-label">VIN:</span>
                  <span class="detail-value">${vehicle.vin}</span>
                </div>
                `
                    : ""
                }

                ${
                  vehicle.mileage
                    ? `
                <div class="detail-row">
                  <span class="detail-label">Mileage:</span>
                  <span class="detail-value">${Number(vehicle.mileage).toLocaleString()} miles</span>
                </div>
                `
                    : ""
                }

                ${
                  Number.isFinite(mpg)
                    ? `
                <div class="detail-row">
                  <span class="detail-label">MPG:</span>
                  <span class="detail-value">${mpg}</span>
                </div>
                `
                    : ""
                }

                ${
                  normalizedCondition
                    ? `
                <div class="detail-row">
                  <span class="detail-label">Condition:</span>
                  <span class="detail-value">${normalizedCondition}</span>
                </div>
                `
                    : ""
                }

                ${
                  vehicle.exteriorColor
                    ? `
                <div class="detail-row">
                  <span class="detail-label">Exterior Color:</span>
                  <span class="detail-value">${vehicle.exteriorColor}</span>
                </div>
                `
                    : ""
                }

                ${
                  vehicle.engine
                    ? `
                <div class="detail-row">
                  <span class="detail-label">Engine:</span>
                  <span class="detail-value">${vehicle.engine}</span>
                </div>
                `
                    : ""
                }

                ${
                  vehicle.transmission
                    ? `
                <div class="detail-row">
                  <span class="detail-label">Transmission:</span>
                  <span class="detail-value">${vehicle.transmission}</span>
                </div>
                `
                    : ""
                }

                ${
                  offer.conditionScore
                    ? `
                <div class="detail-row">
                  <span class="detail-label">Condition Score:</span>
                  <span class="detail-value">${offer.conditionScore.toFixed(1)}/5.0 (${
                    offer.conditionScore >= 4.5
                      ? "Excellent"
                      : offer.conditionScore >= 3.5
                        ? "Good"
                        : offer.conditionScore >= 2.5
                          ? "Fair"
                          : "Poor"
                  })</span>
                </div>
                `
                    : ""
                }
              </div>

              <div class="info-box">
                <strong>⏰ Next Steps:</strong>
                <ul>
                  <li>Our team will contact you within 24 hours to schedule a vehicle inspection</li>
                  <li>The inspection confirms the vehicle's condition matches your description</li>
                  <li>Once verified, we'll finalize the paperwork and arrange payment</li>
                  <li>Keep your reference number handy: <strong>OTD-${listing.id.toString().padStart(6, "0")}</strong></li>
                </ul>
              </div>

              <div class="info-box" style="background-color: #e8f4ff; border-left-color: #008CFF;">
                <strong>📋 Offer Validity:</strong>
                <p style="margin: 10px 0 0 0;">This offer is valid for 7 days or until you drive an additional 200 miles, whichever comes first.</p>
              </div>

              <p>If you have any questions or need to make changes, please don't hesitate to contact us.</p>

              <p style="margin-top: 30px;">
                Best regards,<br>
                <strong>OutTheDoor Team</strong>
              </p>
            </div>

            <div class="footer">
              <p>This is an automated confirmation email.</p>
              <p>Reference: OTD-${listing.id.toString().padStart(6, "0")}</p>
              <p>&copy; ${new Date().getFullYear()} OutTheDoor. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `;

    const textContent = `
Congratulations! Your Instant Cash Offer Has Been Accepted

Hi ${recipientName},

Great news! You've accepted our instant cash offer for your vehicle.

REFERENCE NUMBER: OTD-${listing.id.toString().padStart(6, "0")}

YOUR INSTANT CASH OFFER: ${formatCurrency(offer.offerAmount)}

${offer.offerReasoning || "Based on your vehicle's condition, market trends, and regional pricing."}

VEHICLE DETAILS:
- Vehicle: ${vehicle.year} ${vehicle.make} ${vehicle.model}
${vehicle.trim ? `- Trim: ${vehicle.trim}` : ""}
${vehicle.vin ? `- VIN: ${vehicle.vin}` : ""}
${vehicle.mileage ? `- Mileage: ${Number(vehicle.mileage).toLocaleString()} miles` : ""}
${Number.isFinite(mpg) ? `- MPG: ${mpg}` : ""}
${normalizedCondition ? `- Condition: ${normalizedCondition}` : ""}
${vehicle.exteriorColor ? `- Exterior Color: ${vehicle.exteriorColor}` : ""}
${vehicle.engine ? `- Engine: ${vehicle.engine}` : ""}
${vehicle.transmission ? `- Transmission: ${vehicle.transmission}` : ""}
${offer.conditionScore ? `- Condition Score: ${offer.conditionScore.toFixed(1)}/5.0` : ""}

NEXT STEPS:
- Our team will contact you within 24 hours to schedule a vehicle inspection
- The inspection confirms the vehicle's condition matches your description
- Once verified, we'll finalize the paperwork and arrange payment
- Keep your reference number handy: OTD-${listing.id.toString().padStart(6, "0")}

OFFER VALIDITY:
This offer is valid for 7 days or until you drive an additional 200 miles, whichever comes first.

If you have any questions or need to make changes, please don't hesitate to contact us.

Best regards,
OutTheDoor Team

---
Reference: OTD-${listing.id.toString().padStart(6, "0")}
This is an automated confirmation email.
© ${new Date().getFullYear()} OutTheDoor. All rights reserved.
    `;

    // Send email
    console.log("Sending offer email to:", recipientEmail);

    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM
        ? `OutTheDoor <${process.env.SMTP_FROM}>`
        : `OutTheDoor <${process.env.SMTP_LOGIN}>`, // important fallback
      to: recipientEmail,
      subject: `Your Instant Cash Offer: ${formatCurrency(offer.offerAmount)} for ${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      text: textContent,
      html: htmlContent,
    });

    console.log("Nodemailer result:", {
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
      response: info.response,
    });

    return NextResponse.json({
      success: true,
      message: "Offer confirmation email sent successfully",
      sentTo: recipientEmail,
      listingId: listing.id,
      referenceNumber: `OTD-${listing.id.toString().padStart(6, "0")}`,
    });
  } catch (error) {
    console.error("Error sending offer email:", error);
    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Failed to send email",
      },
      { status: 500 },
    );
  }
}
