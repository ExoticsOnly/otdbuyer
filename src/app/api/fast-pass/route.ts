import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { uploadToS3 } from "@/lib/s3";
import { getAuthContext } from "@/lib/auth";

const BUCKET_NAME = process.env.S3_BUCKET_NAME ?? "";

export async function POST(request: NextRequest) {
  try {
    const authContext = await getAuthContext(request);
    const formData = await request.formData();

    const listingId = formData.get("listingId");
    if (!listingId) {
      return NextResponse.json(
        { error: "listingId is required" },
        { status: 400 }
      );
    }

    // FastPass core fields
    const yourName = String(formData.get("yourName") || "");
    const yourEmail = String(formData.get("yourEmail") || "");
    const yourPhone = String(formData.get("yourPhone") || "");
    const yourAddress = String(formData.get("yourAddress") || "");

    const hopeToPurchase = String(formData.get("hopeToPurchase") || "no");
    const selectedDate = String(formData.get("selectedDate") || "");
    const selectedTime = String(formData.get("selectedTime") || "");
    const paymentMethod = String(formData.get("paymentMethod") || "cash");
    const hasPreapprovedCheck = String(
      formData.get("hasPreapprovedCheck") || "no"
    );
    const hasCosigner = String(formData.get("hasCosigner") || "no");
    const cosignerName = String(formData.get("cosignerName") || "");
    const cosignerEmail = String(formData.get("cosignerEmail") || "");
    const cosignerPhone = String(formData.get("cosignerPhone") || "");
    const cosignerAddress = String(formData.get("cosignerAddress") || "");
    const hasExistingInsurance = String(
      formData.get("hasExistingInsurance") || "no"
    );

    const note = String(formData.get("note") || "");

    // Files
    const licenseFile = formData.get("licenseFile") as File | null;
    const cosignerIdFile = formData.get("cosignerIdFile") as File | null;
    const insuranceCardFile = formData.get("insuranceCardFile") as File | null;

    // Get listing and owner
    const listing = await prisma.carListing.findUnique({
      where: { id: Number(listingId) },
      select: {
        id: true,
        companyId: true,
        userId: true,
        year: true,
        make: true,
        model: true,
      },
    });

    if (!listing) {
      return NextResponse.json({ error: "Listing not found" }, { status: 404 });
    }

    if (!listing.companyId && !listing.userId) {
      return NextResponse.json(
        { error: "Listing must have either companyId or userId" },
        { status: 400 }
      );
    }

    // Find or create buyer user account
    let buyerUser = null;
    if (yourEmail) {
      buyerUser = await prisma.user.upsert({
        where: { email: yourEmail },
        update: {
          name: yourName,
          phone: yourPhone || undefined,
        },
        create: {
          email: yourEmail,
          name: yourName,
          phone: yourPhone || null,
          role: "USER",
        },
      });
    }

    // ---- S3 uploads ----
    let licenseUrl: string | null = null;
    let cosignerLicenseUrl: string | null = null;
    let insuranceCardUrl: string | null = null;

    const buildKey = (
      kind: "users" | "companies",
      ownerId: string | number,
      licenseType: string,
      file: File
    ) => {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      if (kind === "users") {
        return `users/${ownerId}/listings/${listing.id}/enquiries/ids/${licenseType}.${ext}`;
      }
      return `companies/${ownerId}/listings/${listing.id}/enquiries/ids/${licenseType}.${ext}`;
    };

    const ownerKind = listing.userId ? "users" : "companies";
    const ownerId = listing.userId ?? listing.companyId!;

    // Buyer ID
    if (licenseFile) {
      const licenseArrayBuffer = await licenseFile.arrayBuffer();
      const licenseBuffer = Buffer.from(licenseArrayBuffer);

      const key = buildKey(ownerKind, ownerId, "driver_license", licenseFile);
      const uploadRes = await uploadToS3({
        Bucket: BUCKET_NAME,
        Key: key,
        Body: licenseBuffer,
        ContentType: licenseFile.type || "application/octet-stream",
      });
      licenseUrl = uploadRes.Location;
    }

    // Cosigner ID
    if (cosignerIdFile) {
      const cosArrayBuffer = await cosignerIdFile.arrayBuffer();
      const cosBuffer = Buffer.from(cosArrayBuffer);

      const key = buildKey(
        ownerKind,
        ownerId,
        "cosigner_license",
        cosignerIdFile
      );
      const uploadRes = await uploadToS3({
        Bucket: BUCKET_NAME,
        Key: key,
        Body: cosBuffer,
        ContentType: cosignerIdFile.type || "application/octet-stream",
      });
      cosignerLicenseUrl = uploadRes.Location;
    }

    // Insurance card
    if (insuranceCardFile) {
      const insArrayBuffer = await insuranceCardFile.arrayBuffer();
      const insBuffer = Buffer.from(insArrayBuffer);

      const key = buildKey(
        ownerKind,
        ownerId,
        "insurance_card",
        insuranceCardFile
      );
      const uploadRes = await uploadToS3({
        Bucket: BUCKET_NAME,
        Key: key,
        Body: insBuffer,
        ContentType: insuranceCardFile.type || "application/octet-stream",
      });
      insuranceCardUrl = uploadRes.Location;
    }

    let appointmentDateTime: Date | null = null;

    if (selectedDate && selectedTime) {
      const isoString = `${selectedDate}T${selectedTime}:00`;
      const parsed = new Date(isoString);
      appointmentDateTime = isNaN(parsed.getTime()) ? null : parsed;
    }

    const result = await prisma.$transaction(async (tx) => {
      const lead = await tx.leads.create({
        data: {
          type: "FAST_PASS",
          name: yourName,
          email: yourEmail,
          phone: yourPhone,
          note: note || null,

          year: listing.year ?? null,
          make: listing.make ?? null,
          model: listing.model ?? null,

          status: "NEW",
          priority: null,
          followupMethod: null,
          followupDate: null,

          listingId: listing.id,
          companyId: listing.companyId ?? null,
          userId: listing.userId ?? null,
          
          buyerUserId: buyerUser?.id ?? null,
        },
      });

      const fastPass = await tx.fastPassLead.create({
        data: {
          leadId: lead.id,
          address: yourAddress,
          license: licenseUrl || "",

          appointmentDateTime: appointmentDateTime ?? new Date(),

          hopeToPurchase: hopeToPurchase === "yes",
          cashOrCheck: paymentMethod === "cash",
          havePreapprovedCheck: hasPreapprovedCheck === "yes",

          coSigners: hasCosigner === "yes",
          cosignerName: cosignerName || null,
          cosignerEmail: cosignerEmail || null,
          cosignerPhone: cosignerPhone || null,
          cosignerAddress: cosignerAddress || null,
          cosignerLicense: cosignerLicenseUrl || null,

          addingToInsurance: hasExistingInsurance === "yes",
          insuranceCardPicture: insuranceCardUrl || null,
        },
      });

      return { lead, fastPass };
    });

    return NextResponse.json(
      { success: true, leadId: result.lead.id, fastPassId: result.fastPass.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating fast pass lead:", error);
    return NextResponse.json(
      { error: "Failed to create fast pass lead" },
      { status: 500 }
    );
  }
}
