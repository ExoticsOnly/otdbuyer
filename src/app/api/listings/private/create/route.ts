// app/api/listings/private/create/route.ts
import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/libs/auth";
import { uploadMultiplePhotos } from "@/lib/s3-helpers";
import { stripe } from "@/lib/stripe";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { formData: vehicleData, stripeSessionId } = await req.json();

    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Retrieve Stripe checkout session and subscription details
    let subscriptionId: string | null = null;
    let subscriptionStatus: string | null = null;
    let subscriptionEndsAt: Date | null = null;
    let stripePriceId: string | null = null;
    let paymentStatus: string = "pending";

    if (stripeSessionId) {
      try {
        const checkoutSession =
          await stripe.checkout.sessions.retrieve(stripeSessionId);

        if (checkoutSession.subscription) {
          const subscription = await stripe.subscriptions.retrieve(
            checkoutSession.subscription as string,
          );

          subscriptionId = subscription.id;
          subscriptionStatus = subscription.status;

          const periodEnd = (subscription as any).current_period_end;
          if (periodEnd && typeof periodEnd === "number") {
            subscriptionEndsAt = new Date(periodEnd * 1000);
            console.log("Subscription ends at:", subscriptionEndsAt);
          } else {
            console.warn("Invalid current_period_end:", periodEnd);
          }

          const items = (subscription as any).items;
          if (items?.data?.[0]?.price?.id) {
            stripePriceId = items.data[0].price.id;
          }

          if (
            subscription.status === "active" ||
            subscription.status === "trialing"
          ) {
            paymentStatus = "completed";
          } else if (subscription.status === "past_due") {
            paymentStatus = "failed";
          }
        }

        console.log("Payment details retrieved from Stripe:", {
          subscriptionId,
          subscriptionStatus,
          subscriptionEndsAt,
          stripePriceId,
          paymentStatus,
        });
      } catch (stripeError) {
        console.error("Error retrieving Stripe session:", stripeError);
        // Continue without payment details if Stripe call fails
      }
    }

    // Extract safety features
    const safetyFeatures: string[] = [];
    if (vehicleData.vinDecodedRaw && Array.isArray(vehicleData.vinDecodedRaw)) {
      const isOn = (key: string) => {
        const v = vehicleData.vinDecodedRaw.find(
          (r: any) => r.Variable === key,
        )?.Value;
        return v === "Standard" || v === "Optional";
      };

      if (isOn("Anti-lock Braking System (ABS)")) safetyFeatures.push("ABS");
      if (isOn("Electronic Stability Control (ESC)"))
        safetyFeatures.push("ESC");
      if (isOn("Traction Control")) safetyFeatures.push("Traction Control");
      if (isOn("Forward Collision Warning (FCW)")) safetyFeatures.push("FCW");
      if (isOn("Crash Imminent Braking (CIB)")) safetyFeatures.push("CIB");
      if (isOn("Dynamic Brake Support (DBS)")) safetyFeatures.push("DBS");
      if (isOn("Pedestrian Automatic Emergency Braking (PAEB)"))
        safetyFeatures.push("PAEB");
      if (isOn("Blind Spot Warning (BSW)")) safetyFeatures.push("Blind Spot");
      if (isOn("Lane Departure Warning (LDW)")) safetyFeatures.push("LDW");
      if (isOn("Lane Keeping Assistance (LKA)")) safetyFeatures.push("LKA");
      if (isOn("Backup Camera")) safetyFeatures.push("Backup Camera");
      if (isOn("Daytime Running Light (DRL)")) safetyFeatures.push("DRL");
      if (isOn("Adaptive Driving Beam (ADB)")) safetyFeatures.push("ADB");
      if (isOn("Semiautomatic Headlamp Beam Switching"))
        safetyFeatures.push("Auto High-Beam");
    }

    // ✅ NEW: mpg + condition parsing (no enum import)
    const mpgRaw =
      vehicleData.mpg !== undefined && vehicleData.mpg !== null
        ? String(vehicleData.mpg).trim()
        : "";
    const mpg = mpgRaw ? Number(mpgRaw) : null;

    const normalizedCondition =
      typeof vehicleData.condition === "string"
        ? (() => {
            const c = vehicleData.condition.trim().toLowerCase();
            if (c === "new") return "New";
            if (c === "used") return "Used";
            return null;
          })()
        : null;

    // Parse pricing data
    const finalOtdPrice = vehicleData.otdPrice
      ? parseFloat(vehicleData.otdPrice)
      : null;

    const listingPrice = vehicleData.listingPrice
      ? parseFloat(vehicleData.listingPrice)
      : null;

    // Calculate taxes and registration fees
    let taxes: number | null = null;
    let registrationFees: number | null = null;

    if (finalOtdPrice && listingPrice) {
      const salesTaxRate = vehicleData.taxes || 0.0;
      const regFee = vehicleData.registrationFees || 0;

      taxes = Math.round(listingPrice * salesTaxRate);
      registrationFees = regFee;

      console.log("Calculated taxes and fees:", {
        listingPrice,
        salesTaxRate,
        taxes,
        registrationFees,
        otdPrice: finalOtdPrice,
      });
    }

    console.log("Normalized condition:", normalizedCondition);
    console.log("Parsed MPG:", mpg);

    // Create listing with payment details
    const listing = await prisma.carListing.create({
      data: {
        user: { connect: { id: user.id } },

        vin: vehicleData.vin,
        year: vehicleData.year ? parseInt(vehicleData.year) : null,
        make: vehicleData.make,
        model: vehicleData.model,
        trim: vehicleData.trim,
        style: vehicleData.style,
        bodyType: vehicleData.style,
        engine: vehicleData.engine,
        transmission: vehicleData.transmission,
        driveType: vehicleData.driveType,
        mileage: vehicleData.mileage ? parseInt(vehicleData.mileage) : null,

        // ✅ NEW: store mpg + condition
        mpg: Number.isFinite(mpg) ? mpg : null,
        condition: normalizedCondition as any,

        cylinders: vehicleData.engine?.match(/(\d+)-Cylinder/)?.[1] || null,

        exteriorColor: vehicleData.exteriorColor,
        interiorColor: vehicleData.interorColor,

        zipcode: vehicleData.zipCode,
        licensePlate: vehicleData.licensePlate,

        titleType: vehicleData.titleType,
        ownershipType: vehicleData.ownershipType,
        hasAccident: vehicleData.hasAccident || false,

        numberOfKeys: vehicleData.numberOfKeys
          ? parseInt(vehicleData.numberOfKeys)
          : null,
        tiresCondition: vehicleData.tiresLastReplaced,

        contactName: vehicleData.contactName,
        contactPhone: vehicleData.contactPhone,
        contactEmail: vehicleData.contactEmail || session.user.email,

        safetyFeatures: safetyFeatures,
        exteriorFeatures: vehicleData.packageOptions || [],

        sellerType: user.companyId ? "dealer" : "private",

        // Payment and subscription details
        stripeSessionId: stripeSessionId || null,
        stripePriceId: stripePriceId,
        paymentStatus: paymentStatus,
        subscriptionId: subscriptionId,
        subscriptionStatus: subscriptionStatus,
        subscriptionEndsAt: subscriptionEndsAt,

        status:
          paymentStatus === "completed" ||
          subscriptionStatus === "active" ||
          subscriptionStatus === "trialing"
            ? "published"
            : "pending",

        listingPrice: listingPrice,
        otdPrice: finalOtdPrice,

        // Save taxes and registration fees
        taxes: taxes,
        registrationFees: registrationFees,

        fuelType:
          vehicleData.vinDecodedRaw?.find(
            (r: any) => r.Variable === "Fuel Type - Primary",
          )?.Value || null,

        seats: vehicleData.doors ? parseInt(vehicleData.doors) : null,

        // daysListed: 0,
        inquiries: 0,
        images: [],
      },
    });

    console.log("Listing created with payment details:", {
      listingId: listing.id,
      stripeSessionId: listing.stripeSessionId,
      subscriptionId: listing.subscriptionId,
      paymentStatus: listing.paymentStatus,
      status: listing.status,
      taxes: listing.taxes,
      registrationFees: listing.registrationFees,
    });

    // Upload photos to S3
    let photoUrls: string[] = [];

    if (vehicleData.photos && vehicleData.photos.length > 0) {
      try {
        console.log(
          `Converting ${vehicleData.photos.length} base64 images to Files...`,
        );

        const photoFiles: File[] = vehicleData.photos
          .map((base64String: string, index: number) => {
            try {
              return base64ToFile(base64String, `photo-${index + 1}.jpg`);
            } catch (error) {
              console.error(`Error converting photo ${index}:`, error);
              return null;
            }
          })
          .filter(Boolean) as File[];

        console.log(`Successfully converted ${photoFiles.length} images`);

        if (photoFiles.length > 0) {
          console.log("Uploading photos to S3...");
          const uploadedUrls = await uploadMultiplePhotos(
            photoFiles,
            user.id.toString(),
            listing.id.toString(),
          );
          photoUrls = uploadedUrls;
          console.log("Photos uploaded successfully:", photoUrls);

          await prisma.carListing.update({
            where: { id: listing.id },
            data: { images: photoUrls, thumbnail: photoUrls[0] },
          });
          console.log("Listing updated with photo URLs");
        }
      } catch (uploadError) {
        console.error("Error uploading photos:", uploadError);
      }
    }

    return NextResponse.json({
      success: true,
      listingId: listing.id,
      photoUrls: photoUrls,
      predictedPrice: finalOtdPrice,
      taxes: taxes,
      registrationFees: registrationFees,
      paymentDetails: {
        stripeSessionId: listing.stripeSessionId,
        subscriptionId: listing.subscriptionId,
        subscriptionStatus: listing.subscriptionStatus,
        paymentStatus: listing.paymentStatus,
      },
      message: "Listing created successfully",
    });
  } catch (err) {
    console.error("Error creating listing:", err);
    return NextResponse.json(
      {
        error: "Failed to create listing",
        details: err instanceof Error ? err.message : String(err),
      },
      { status: 500 },
    );
  }
}

function base64ToFile(base64String: string, filename: string): File {
  const arr = base64String.split(",");
  const mime = arr[0].match(/:(.*?);/)?.[1] || "image/jpeg";
  const bstr = atob(arr[arr.length - 1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);

  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }

  return new File([u8arr], filename, { type: mime });
}
