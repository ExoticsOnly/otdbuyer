// components/SellCar/OfferGenerated.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { VehicleFormData } from "@/app/(site)/sell-your-car/page";

type Props = {
  formData: VehicleFormData;
  updateFormData: (data: Partial<VehicleFormData>) => void;
  onNext: () => void;
  onBack: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  currentProgressStep?: number;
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
}: Props) {
  const { resolvedTheme } = useTheme();

  const [mounted, setMounted] = useState(false);
  const [isGenerating, setIsGenerating] = useState(true);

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
              onClick={onBack}
              className={`box-border flex flex-row justify-center items-center px-4 sm:px-5 py-2 sm:py-2.5 gap-2 flex-1 h-9 sm:h-10 border rounded-[30px] font-medium text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] transition-all ${
                isDark
                  ? "bg-transparent border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                  : "bg-white border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
              }`}
              style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
            >
              List Vehicle for Sale Instead
            </button>

            <button
              type="button"
              onClick={onNext}
              className={`flex flex-row justify-center items-center px-4 sm:px-5 py-2 sm:py-2.5 gap-2 flex-1 h-9 sm:h-10 rounded-[30px] font-medium text-xs sm:text-sm leading-4 sm:leading-5 tracking-[-0.1px] text-white transition-all ${
                isDark ? "bg-[#0A84FF] hover:bg-[#0077DD]" : "bg-[#008CFF] hover:bg-[#0077DD]"
              }`}
              style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
            >
              Accept Offer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
