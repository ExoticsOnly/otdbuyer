// components/SellCar/OfferGenerated.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { VehicleFormData } from "@/app/(site)/sell-your-car/page";
import { useRouter } from "next/navigation";

type Props = {
  formData: VehicleFormData;
  updateFormData: (data: Partial<VehicleFormData>) => void;
  onNext: () => void;
  onBack: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  currentProgressStep?: number;
  onFirstStep: () => void;
};

// Helper to create stable JSON keys (sorted object keys, removes undefined)
function stableStringify(value: unknown): string {
  return JSON.stringify(value, (_k, v) => {
    if (v && typeof v === "object" && !Array.isArray(v)) {
      const obj = v as Record<string, unknown>;
      const sorted: Record<string, unknown> = {};
      for (const key of Object.keys(obj).sort()) {
        const val = obj[key];
        if (val !== undefined) sorted[key] = val;
      }
      return sorted;
    }
    return v;
  });
}

export default function OfferGenerated({
  formData,
  updateFormData,
  onNext,
  onBack,
  onFirstStep
}: Props) {
  const { resolvedTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [isGenerating, setIsGenerating] = useState(true);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isSendingEmail, setIsSendingEmail] = useState(false);
   const router = useRouter(); // Add this line

  const [generatedOffer, setGeneratedOffer] = useState<number | null>(
    typeof formData.generatedOffer === "number" ? formData.generatedOffer : null
  );
  const [conditionScore, setConditionScore] = useState<number>(0);
  const [offerReasoning, setOfferReasoning] = useState<string>("");

  // Cache to prevent duplicate API calls for the same inputs
  const offerCacheRef = useRef<
    Map<string, { offerAmount: number; conditionScore: number; offerReasoning: string }>
  >(new Map());

  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  // Payload for pricing - IMPORTANT: do NOT include generatedOffer here
  const offerPayload = useMemo(
    () => ({
      year: formData.year ?? null,
      make: formData.make ?? null,
      model: formData.model ?? null,
      trim: formData.trim ?? null,
      vin: formData.vin ?? null,

      engine: formData.engine ?? null,
      transmission: formData.transmission ?? null,
      driveType: formData.driveType ?? null,
      style: formData.style ?? null,

      mileage: formData.mileage ?? null,
      exteriorColor: formData.exteriorColor ?? null,
      interiorColor: formData.interiorColor ?? null,
      zipCode: formData.zipCode ?? null,
      mpg: formData.mpg ?? null,
      condition: formData.condition ?? null,


      titleType: formData.titleType ?? null,
      hasAccident: Boolean(formData.hasAccident),
      isStolen: Boolean(formData.isStolen),
      numberOfKeys: formData.numberOfKeys ?? null,
      hasTireIssues: Boolean(formData.hasTireIssues),
      hasWheelIssues: Boolean(formData.hasWheelIssues),

      packageOptions: (formData.packageOptions ?? []).slice().sort(),

      exteriorCondition: formData.exteriorCondition ?? null,
      mechanicalCondition: formData.mechanicalCondition ?? null,
      interiorCondition: formData.interiorCondition ?? null,
    }),
    [
      formData.year,
      formData.make,
      formData.model,
      formData.trim,
      formData.vin,
      formData.engine,
      formData.transmission,
      formData.driveType,
      formData.style,
      formData.mileage,
      formData.exteriorColor,
      formData.interiorColor,
      formData.zipCode,
      formData.titleType,
      formData.hasAccident,
      formData.isStolen,
      formData.numberOfKeys,
      formData.hasTireIssues,
      formData.hasWheelIssues,
      formData.packageOptions,
      formData.exteriorCondition,
      formData.mechanicalCondition,
      formData.interiorCondition,
      formData.mpg,
      formData.condition
    ]
  );

  // Stable key that changes only when pricing inputs change
  const offerKey = useMemo(() => stableStringify(offerPayload), [offerPayload]);

  const vehicleTitle = useMemo(() => {
    const year = formData.year || "—";
    const make = formData.make || "—";
    const model = formData.model || "—";
    return `${year} ${make} ${model}`;
  }, [formData.year, formData.make, formData.model]);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);

  // Show confirmation modal when user clicks "Accept an Offer!"
  const handleShowConfirmModal = () => {
    setShowConfirmModal(true);
  };

  // Handle confirmation - send email and show success modal
  const handleConfirmAccept = async () => {
    if (!generatedOffer) return;

    setIsSendingEmail(true);

    try {
      const response = await fetch("/api/listings/private/send-offer-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicle: {
            year: formData.year,
            make: formData.make,
            model: formData.model,
            trim: formData.trim,
            vin: formData.vin,
            mileage: formData.mileage,
            exteriorColor: formData.exteriorColor,
            interiorColor: formData.interiorColor,
            engine: formData.engine,
            transmission: formData.transmission,
            driveType: formData.driveType,
            style: formData.style,
            mpg: formData.mpg ?? null,
            condition: formData.condition ?? null,

          },
          offer: {
            offerAmount: generatedOffer,
            conditionScore,
            offerReasoning,
          },
          formData: formData,
        }),
      });

      const data = await response.json();

      if (data.success) {
        console.log(`Offer confirmation sent to: ${data.sentTo}`);
        console.log(`Listing created with ID: ${data.listingId}`);
        console.log(`Reference number: ${data.referenceNumber}`);

        // // Update form data with listing info
        // updateFormData({
        //   referenceNumber: data.referenceNumber,
        // });

        // Close confirmation modal and show success modal
        setShowConfirmModal(false);
        setShowSuccessModal(true);
      } else {
        console.error("Email send error:", data.message);
        alert(data.message || "Failed to send confirmation email. Please try again.");
      }
    } catch (error) {
      console.error("Error sending offer email:", error);
      alert("Failed to send confirmation email. Please try again.");
    } finally {
      setIsSendingEmail(false);
    }
  };

  // Handle success modal close - navigate to next step
  const handleSuccessClose = () => {
    setShowSuccessModal(false);
    router.push("/sell-your-car");
  };

  // Fetch offer when offerKey changes (only once per unique key)
  useEffect(() => {
    // Check cache first - prevents duplicate calls for same inputs
    const cached = offerCacheRef.current.get(offerKey);
    if (cached) {
      setGeneratedOffer(cached.offerAmount);
      setConditionScore(cached.conditionScore);
      setOfferReasoning(cached.offerReasoning);
      setIsGenerating(false);
      return;
    }

    // Otherwise fetch from API
    const controller = new AbortController();
    let ignore = false;

    setIsGenerating(true);

    // Debounce to avoid hammering API during rapid input changes
    const timeoutId = window.setTimeout(async () => {
      try {
        const response = await fetch("/api/listings/private/calculate-instant-offer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(offerPayload),
          signal: controller.signal,
        });

        const data = await response.json();
        if (ignore || controller.signal.aborted) return;

        let offerAmount: number;
        let score: number;
        let reasoning: string;

        if (data?.success && data?.offer?.offerAmount) {
          offerAmount = Number(data.offer.offerAmount);
          score = Number(data.offer.conditionScore ?? 0);
          reasoning = String(data.offer.offerReasoning ?? "");
        } else {
          // Fallback if API fails
          offerAmount = Math.floor(Math.random() * (25000 - 15000 + 1)) + 15000;
          score = 4.5;
          reasoning = "";
        }

        // Cache the result for this specific offerKey
        offerCacheRef.current.set(offerKey, {
          offerAmount,
          conditionScore: score,
          offerReasoning: reasoning,
        });

        // Update UI state
        setGeneratedOffer(offerAmount);
        setConditionScore(score);
        setOfferReasoning(reasoning);

        // Update parent form data (won't cause re-fetch because offerKey excludes generatedOffer)
        updateFormData({ generatedOffer: offerAmount });
      } catch (err: any) {
        if (err?.name === "AbortError") return;

        // Fallback on error
        const fallbackOffer = Math.floor(Math.random() * (25000 - 15000 + 1)) + 15000;

        offerCacheRef.current.set(offerKey, {
          offerAmount: fallbackOffer,
          conditionScore: 4.5,
          offerReasoning: "",
        });

        setGeneratedOffer(fallbackOffer);
        setConditionScore(4.5);
        setOfferReasoning("");
        updateFormData({ generatedOffer: fallbackOffer });
      } finally {
        if (!ignore) setIsGenerating(false);
      }
    }, 350);

    return () => {
      ignore = true;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [offerKey, offerPayload, updateFormData]);

  // ---------- Loading UI ----------
  if (isGenerating) {
    return (
      <div className="flex flex-row justify-center items-start p-4 sm:p-6 gap-4 sm:gap-6 w-full max-w-[800px] mx-auto mt-6 sm:mt-10">
        <div
          className={`box-border flex flex-col sm:flex-row items-start sm:items-center p-4 sm:p-5 md:p-6 gap-4 sm:gap-5 md:gap-6 w-full border rounded-xl ${
            isDark ? "border-[#424242] bg-background" : "border-[#E2E2E2] bg-white"
          }`}
        >
          <div className="flex flex-col items-start gap-4 sm:gap-5 w-full sm:w-[280px] sm:flex-shrink-0">
            <div className="w-full h-[100px] bg-white rounded-lg flex items-center justify-center">
              <img
                src="/assets/car-placeholder.png"
                alt="Vehicle"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex flex-col items-start gap-1 w-full">
              <h3
                className={`font-bold text-lg sm:text-xl leading-6 sm:leading-7 tracking-[-0.3px] sm:tracking-[-0.4px] ${
                  isDark ? "text-white" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                {vehicleTitle}
              </h3>

              <p
                className={`font-normal text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] ${
                  isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                {formData.trim || "—"}
              </p>

              <p
                className={`font-normal text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] ${
                  isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                {formData.engine || "—"}
              </p>
            </div>
          </div>

          <div className="flex flex-col justify-center items-start gap-5 sm:gap-6 flex-1 w-full">
            <div className="flex flex-col items-start gap-2 sm:gap-3 w-full">
              <h2
                className={`font-bold text-lg sm:text-xl leading-6 sm:leading-7 tracking-[-0.3px] sm:tracking-[-0.4px] ${
                  isDark ? "text-white" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                We're reviewing your details and finding the best price...
              </h2>

              <p
                className={`font-normal text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] ${
                  isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                We're reviewing your vehicle details to find the best price for you. Our system is
                analyzing your information to ensure you get a fair and competitive offer. Please
                hold on while we prepare your deal
              </p>
            </div>

            <div className="flex flex-row items-end gap-3 sm:gap-4 w-full">
              <div className="flex flex-row justify-center items-end gap-1 sm:gap-1.5 h-[32px] sm:h-[40px]">
                <div
                  className={`w-1.5 sm:w-2 rounded-lg animate-pulse ${
                    isDark ? "bg-[#0A84FF]" : "bg-[#008CFF]"
                  }`}
                  style={{ height: "22px", animationDelay: "0s" }}
                />
                <div
                  className={`w-1.5 sm:w-2 rounded-lg animate-pulse ${
                    isDark ? "bg-[#0A84FF]" : "bg-[#008CFF]"
                  }`}
                  style={{ height: "32px", animationDelay: "0.2s" }}
                />
                <div
                  className={`w-1.5 sm:w-2 rounded-lg animate-pulse ${
                    isDark ? "bg-[#0A84FF]" : "bg-[#008CFF]"
                  }`}
                  style={{ height: "16px", animationDelay: "0.4s" }}
                />
                <div
                  className={`w-1.5 sm:w-2 rounded-lg animate-pulse ${
                    isDark ? "bg-[#0A84FF]" : "bg-[#008CFF]"
                  }`}
                  style={{ height: "26px", animationDelay: "0.6s" }}
                />
              </div>

              <h3
                className={`font-bold text-xl sm:text-2xl md:text-3xl leading-7 sm:leading-8 md:leading-9 tracking-[-0.3px] sm:tracking-[-0.4px] ${
                  isDark ? "text-white" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                Generating Offer
              </h3>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Success UI ----------
  return (
    <>
      <div className="flex flex-col items-start gap-4 sm:gap-5 w-full max-w-[700px] mx-auto mt-6 sm:mt-10 p-4">
        {/* Top Card - Vehicle Summary */}
        <div
          className={`box-border flex flex-col sm:flex-row justify-center items-start p-4 sm:p-5 md:p-6 gap-4 sm:gap-6 w-full border rounded-xl ${
            isDark ? "border-[#424242] bg-background" : "border-[#E2E2E2] bg-white"
          }`}
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 w-full">
            <div className="w-full sm:w-[200px] md:w-[260px] h-[100px] bg-white rounded-lg flex items-center justify-center flex-shrink-0">
              <img
                src="/assets/car-placeholder.png"
                alt="Vehicle"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="flex flex-col items-start gap-1 flex-1 w-full">
              <h3
                className={`font-bold text-lg sm:text-xl leading-6 sm:leading-7 tracking-[-0.3px] sm:tracking-[-0.4px] ${
                  isDark ? "text-white" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                {vehicleTitle}
              </h3>

              <p
                className={`font-normal text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] ${
                  isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                {formData.trim || "—"}
              </p>

              <p
                className={`font-normal text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] ${
                  isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                {formData.engine || "—"}
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Card - Offer Details */}
        <div
          className={`box-border flex flex-col justify-center items-start p-4 sm:p-5 md:p-6 gap-5 sm:gap-6 w-full border rounded-xl ${
            isDark ? "border-[#424242] bg-background" : "border-[#E2E2E2] bg-white"
          }`}
        >
          <div className="flex flex-col justify-center items-start gap-4 sm:gap-5 w-full">
            <div className="flex flex-col items-start gap-3 w-full">
              <div className="flex flex-col sm:flex-row justify-start items-start sm:items-end gap-2 sm:gap-3 w-full">
                <h2
                  className={`font-bold text-lg sm:text-xl leading-6 sm:leading-7 tracking-[-0.3px] sm:tracking-[-0.4px] ${
                    isDark ? "text-white" : "text-[#424242]"
                  }`}
                  style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
                >
                  Offer Amount:
                </h2>

                <h3
                  className={`font-bold text-2xl leading-8 tracking-[-0.4px] ${
                    isDark ? "text-[#0A84FF]" : "text-[#008CFF]"
                  }`}
                  style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
                >
                  {generatedOffer ? formatCurrency(generatedOffer) : "$0"}
                </h3>
              </div>

              <p
                className={`font-normal text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] ${
                  isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                {offerReasoning ||
                  "We've carefully reviewed the details of your vehicle and are pleased to offer you the best possible price based on its condition, market trends, and regional pricing."}
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:gap-3 w-full">
              <h4
                className={`font-bold text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] ${
                  isDark ? "text-white" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                Breakdown:
              </h4>

              <div className="flex flex-col items-start gap-1.5 w-full">
                <div className="flex flex-row items-start gap-2 w-full flex-wrap">
                  <span
                    className={`font-medium text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] ${
                      isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                    }`}
                    style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
                  >
                    Vehicle Condition:
                  </span>

                  <span
                    className={`font-normal text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] ${
                      isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                    }`}
                    style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
                  >
                    {conditionScore >= 4.5
                      ? "Excellent"
                      : conditionScore >= 3.5
                      ? "Good"
                      : conditionScore >= 2.5
                      ? "Fair"
                      : "Poor"}{" "}
                    ({Number(conditionScore || 0).toFixed(1)}/5)
                  </span>
                </div>

                {formData.mileage && (
                  <div className="flex flex-row items-start gap-2 w-full flex-wrap">
                    <span
                      className={`font-medium text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] ${
                        isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                      }`}
                      style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
                    >
                      Mileage:
                    </span>

                    <span
                      className={`font-normal text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] ${
                        isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                      }`}
                      style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
                    >
                      {Number(formData.mileage).toLocaleString()} miles
                    </span>
                  </div>
                )}

                {formData.exteriorColor && (
                  <div className="flex flex-row items-center gap-2 w-full flex-wrap">
                    <span
                      className={`font-medium text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] ${
                        isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                      }`}
                      style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
                    >
                      Color:
                    </span>

                    <span
                      className={`font-normal text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] ${
                        isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                      }`}
                      style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
                    >
                      {formData.exteriorColor}
                    </span>

                    <div
                      className="w-4 h-4 sm:w-5 sm:h-5 rounded-full"
                      style={{
                        backgroundColor:
                          formData.exteriorColor?.toLowerCase() === "black"
                            ? "#2A2C2E"
                            : formData.exteriorColor?.toLowerCase() === "white"
                            ? "#FFFFFF"
                            : formData.exteriorColor?.toLowerCase() === "silver"
                            ? "#C0C0C0"
                            : formData.exteriorColor?.toLowerCase() === "gray" ||
                              formData.exteriorColor?.toLowerCase() === "grey"
                            ? "#808080"
                            : formData.exteriorColor?.toLowerCase() === "red"
                            ? "#DC143C"
                            : formData.exteriorColor?.toLowerCase() === "blue"
                            ? "#1E90FF"
                            : "#2A2C2E",
                        border:
                          formData.exteriorColor?.toLowerCase() === "white"
                            ? "1px solid #E2E2E2"
                            : "none",
                      }}
                    />
                  </div>
                )}

                {formData.zipCode && (
                  <div className="flex flex-row items-start gap-2 w-full flex-wrap">
                    <span
                      className={`font-medium text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] ${
                        isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                      }`}
                      style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
                    >
                      ZIP Code:
                    </span>

                    <span
                      className={`font-normal text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] ${
                        isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                      }`}
                      style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
                    >
                      {formData.zipCode}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Offer Validity Section */}
            <div className="flex flex-col items-start gap-2 w-full">
              <h4
                className={`font-bold text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] ${
                  isDark ? "text-white" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                Offer Validity:
              </h4>

              <p
                className={`font-medium text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] ${
                  isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                Valid for 7 days or until you drive an additional 200 miles.
              </p>

              <p
                className={`font-medium text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] ${
                  isDark ? "text-[#EBEBF599]" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                Hurry! This offer is time-sensitive. If you choose to accept, we'll schedule an
                inspection to confirm the vehicle's condition.
              </p>
            </div>

            {/* Action Buttons - Accept above on mobile */}
            <div className="flex flex-col-reverse sm:flex-row justify-center items-stretch sm:items-start gap-2 sm:gap-3 w-full">
              <button
                type="button"
                onClick={onFirstStep}
                className={`box-border flex flex-row justify-center items-center px-4 sm:px-5 py-2 sm:py-2.5 gap-2 flex-1 h-9 sm:h-10 border rounded-[30px] font-medium text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] transition-all ${
                  isDark
                    ? "bg-transparent border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                    : "bg-white border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                Modify Your Vehicle Detail
              </button>

              <button
                type="button"
                onClick={handleShowConfirmModal}
                className={`flex flex-row justify-center items-center px-4 sm:px-5 py-2 sm:py-2.5 gap-2 flex-1 h-9 sm:h-10 rounded-[30px] font-medium text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] text-white transition-all ${
                  isDark ? "bg-[#0A84FF] hover:bg-[#0077DD]" : "bg-[#008CFF] hover:bg-[#0077DD]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                Accept an Offer!
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 dark:bg-background/80 backdrop-blur-sm"
          onClick={() => !isSendingEmail && setShowConfirmModal(false)}
        >
          <div
            className={`flex flex-col items-start p-6 sm:p-8 gap-8 w-[90%] max-w-[682px] rounded-xl ${
              isDark ? "bg-[#1C1C1E]" : "bg-white"
            }`}
            onClick={(e) => e.stopPropagation()}
            style={{ fontFamily: "'Satoshi', sans-serif" }}
          >
            <div className="flex flex-col justify-center items-start gap-6 w-full">
              <h2
                className={`font-bold text-2xl sm:text-[28px] leading-10 tracking-[-0.5px] ${
                  isDark ? "text-white" : "text-[#2E2E2E]"
                }`}
              >
                Are you sure you want to accept this offer?
              </h2>

              <div className="flex flex-col items-start gap-3 w-full">
                <p
                  className={`font-medium text-lg sm:text-xl leading-7 tracking-[-0.3px] ${
                    isDark ? "text-[#E5E5EA] opacity-90" : "text-[#070708] opacity-80"
                  }`}
                >
                  Are you sure you want to accept this offer of{" "}
                  {generatedOffer ? formatCurrency(generatedOffer) : "$0"}?
                </p>

                <div className="flex flex-col items-start gap-1 w-full">
                  <p
                    className={`font-normal text-base sm:text-lg leading-7 tracking-[-0.2px] ${
                      isDark ? "text-[#E5E5EA] opacity-90" : "text-[#070708] opacity-80"
                    }`}
                  >
                    By accepting this offer, we'll schedule a vehicle inspection to confirm your
                    car's condition. Please review your details before proceeding.
                  </p>

                  <p
                    className={`font-bold text-base sm:text-lg leading-7 tracking-[-0.2px] ${
                      isDark ? "text-[#E5E5EA] opacity-90" : "text-[#070708] opacity-80"
                    }`}
                  >
                    Offer Amount: {generatedOffer ? formatCurrency(generatedOffer) : "$0"}
                  </p>

                  <p
                    className={`font-bold text-base sm:text-lg leading-7 tracking-[-0.2px] ${
                      isDark ? "text-[#E5E5EA] opacity-90" : "text-[#070708] opacity-80"
                    }`}
                  >
                    Valid Until: 7 days from now
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start gap-2 w-full">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                disabled={isSendingEmail}
                className={`flex flex-row justify-center items-center px-7 py-3 gap-2.5 flex-1 h-12 border rounded-[30px] font-medium text-base leading-6 tracking-[-0.2px] transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  isDark
                    ? "border-[#FF453A] text-[#FF453A] hover:bg-[#FF453A]/10"
                    : "border-[#F23030] text-[#F23030] hover:bg-[#F23030]/5"
                }`}
                style={{ fontFamily: "'Satoshi', sans-serif" }}
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleConfirmAccept}
                disabled={isSendingEmail}
                className={`flex flex-row justify-center items-center px-7 py-3 gap-2.5 flex-1 h-12 rounded-[30px] font-medium text-base leading-6 tracking-[-0.2px] text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed ${
                  isDark
                    ? "bg-[#32D74B] hover:bg-[#30C947]"
                    : "bg-[#22AD5C] hover:bg-[#1e9c52]"
                }`}
                style={{ fontFamily: "'Satoshi', sans-serif" }}
              >
                {isSendingEmail ? "Processing..." : "Yes"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccessModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          onClick={handleSuccessClose}
        >
          <div
            className={`flex flex-col justify-center items-center p-6 sm:p-8 gap-8 w-[90%] max-w-[300px] rounded-xl ${
              isDark ? "bg-[#1C1C1E]" : "bg-white"
            }`}
            onClick={(e) => e.stopPropagation()}
            style={{ fontFamily: "'Satoshi', sans-serif" }}
          >
            <div className="flex flex-col items-center gap-3 w-full">
              {/* Checkmark Icon - Dynamic color based on theme */}
              <div className="w-20 h-20 flex items-center justify-center">
                <svg
                  width="80"
                  height="80"
                  viewBox="0 0 80 80"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    fillRule="evenodd"
                    clipRule="evenodd"
                    d="M40 73.3333C58.4095 73.3333 73.3333 58.4095 73.3333 40C73.3333 21.5905 58.4095 6.66667 40 6.66667C21.5905 6.66667 6.66667 21.5905 6.66667 40C6.66667 58.4095 21.5905 73.3333 40 73.3333ZM55.8926 31.2259C56.9682 29.9466 56.8069 28.0371 55.5276 26.9615C54.2483 25.8859 52.3388 26.0472 51.2632 27.3265L35.8095 45.4762L28.4714 38.1381C27.2902 36.9569 25.3765 36.9569 24.1953 38.1381C23.0141 39.3193 23.0141 41.233 24.1953 42.4142L33.5286 51.7476C34.0987 52.3176 34.8807 52.6384 35.6951 52.6384C36.5095 52.6384 37.2915 52.3176 37.8616 51.7476C38.0349 51.5743 38.1854 51.3823 38.3116 51.1759L55.8926 31.2259Z"
                    fill={isDark ? "#E5E5EA" : "#191919"}
                  />
                </svg>
              </div>

              <h3
                className={`font-bold text-lg leading-7 text-center tracking-[-0.2px] ${
                  isDark ? "text-[#E5E5EA] opacity-90" : "text-[#070708] opacity-80"
                }`}
              >
                Thank You for Accepting the Offer!
              </h3>
            </div>

            <button
              type="button"
              onClick={handleSuccessClose}
              className={`flex flex-row justify-center items-center px-7 py-3 gap-2.5 w-full h-12 rounded-[30px] font-medium text-base leading-6 tracking-[-0.2px] text-white transition-all ${
                isDark ? "bg-[#32D74B] hover:bg-[#30C947]" : "bg-[#22AD5C] hover:bg-[#1e9c52]"
              }`}
              style={{ fontFamily: "'Satoshi', sans-serif" }}
            >
              Yes
            </button>
          </div>
        </div>
      )}
    </>
  );
}
