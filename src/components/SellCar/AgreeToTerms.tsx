// components/SellCar/AgreeToTerms.tsx
"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { VehicleFormData } from "@/app/(site)/sell-your-car/page";
import ProgressSidebar from "./ProgressSidebar";

type Props = {
  formData: VehicleFormData;
  updateFormData: (data: Partial<VehicleFormData>) => void;
  onNext: () => void;
  onBack: () => void;
  isFirstStep: boolean;
  isLastStep: boolean;
  currentProgressStep?: number;
};

export default function AgreeToTerms({
  formData,
  updateFormData,
  onNext,
  onBack,
  currentProgressStep = 6,
}: Props) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(
    formData.agreedToTerms ?? false
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && resolvedTheme === "dark";

  const handleNext = () => {
    updateFormData({ agreedToTerms });
    onNext();
  };

  const vehicleInfo = {
    year: formData.year || "—",
    make: formData.make || "—",
    model: formData.model || "—",
    trim: formData.trim,
    engine: formData.engine,
  };

  return (
    <div className="flex flex-col lg:flex-row justify-center items-start p-4 sm:p-6 lg:p-8 gap-4 sm:gap-6 lg:gap-10 w-full max-w-[1171px] mx-auto mt-4 sm:mt-6 lg:mt-10">
      {/* Progress Sidebar - Always visible, responsive sizing */}
      <div className="w-full lg:w-[260px] flex-shrink-0">
        <ProgressSidebar
          currentStep={currentProgressStep}
          vehicleInfo={vehicleInfo}
          isGetInstantOfferFlow={formData.listingType === "instant_offer"}
        />
      </div>

      {/* Right Content - Terms Agreement */}
      <div
        className={`box-border flex flex-col items-start p-4 sm:p-6 lg:p-8 gap-6 sm:gap-8 lg:gap-10 flex-1 w-full border rounded-xl ${
          isDark ? "border-[#424242] bg-background" : "border-[#E2E2E2] bg-white"
        }`}
      >
        {/* Main Content */}
        <div className="flex flex-col items-start gap-4 sm:gap-5 w-full">
          {/* Heading */}
          <div className="flex flex-col items-start gap-1 w-full">
            <h2
              className={`font-bold text-xl sm:text-2xl lg:text-[28px] leading-7 sm:leading-8 lg:leading-[40px] tracking-[-0.4px] sm:tracking-[-0.5px] ${
                isDark ? "text-white" : "text-[#424242]"
              }`}
              style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
            >
              Agree to Terms
            </h2>
          </div>

          {/* Terms Content - Scrollable on mobile */}
          <div className="flex flex-col items-start gap-4 sm:gap-5 lg:gap-6 w-full max-h-[40vh] sm:max-h-[50vh] lg:max-h-none overflow-y-auto lg:overflow-visible pr-2 lg:pr-0">
            <div className="flex flex-col items-start gap-3 sm:gap-4 w-full">
              {/* General Terms */}
              <p
                className={`font-medium text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] ${
                  isDark ? "text-[#B1B1B1]" : "text-[#B1B1B1]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                The <span className="font-bold">General Terms</span> state that the platform acts
                solely as an intermediary between buyers and sellers. Users must be at least 18
                years old to use the platform, and all the information provided must be accurate,
                complete, and truthful.
              </p>

              {/* Instant Offers */}
              <p
                className={`font-medium text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] ${
                  isDark ? "text-[#B1B1B1]" : "text-[#B1B1B1]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                For <span className="font-bold">Instant Offers</span>, the platform provides price
                estimates based on the user-provided information. However, these offers are subject
                to change after a physical inspection of the car. The offers are usually valid for a
                limited time, such as 7 days or until an additional 100 kilometers are added to the
                odometer.
              </p>

              {/* Payments */}
              <p
                className={`font-bold text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] ${
                  isDark ? "text-white" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                <span className="font-bold">Payments</span> are securely processed via{" "}
                <span
                  className={`font-bold ${isDark ? "text-[#0A84FF]" : "text-[#008CFF]"}`}
                >
                  Stripe
                </span>
                , a trusted payment gateway. Payments are initiated after the vehicle is inspected
                and confirmed to meet the conditions. The platform may deduct a service fee before
                transferring payment to the seller's bank account. Sellers must provide valid
                banking details, securely managed by Stripe, and any refunds or disputes will be
                handled through Stripe. Both buyers and sellers must follow Stripe's terms, as the
                platform does not store sensitive financial data and cash transactions are not
                supported.
              </p>

              {/* Privacy Policy */}
              <p
                className={`font-bold text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] ${
                  isDark ? "text-white" : "text-[#424242]"
                }`}
                style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
              >
                The <span className="font-bold">Privacy Policy</span> assures users that their
                personal data, including VIN and email addresses, will only be used for
                service-related purposes and will not be shared without consent unless required by
                law. Vehicle information might be used for generating offers or assisting with
                evaluations.
              </p>
            </div>

            {/* Checkbox Agreement */}
            <div className="flex flex-row items-start gap-2 sm:gap-3 w-full">
              <label className="flex items-start gap-2 sm:gap-3 cursor-pointer w-full">
                <div className="relative flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 flex-shrink-0 mt-0.5">
                  <input
                    type="checkbox"
                    checked={agreedToTerms}
                    onChange={(e) => setAgreedToTerms(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div
                    className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                      agreedToTerms
                        ? isDark
                          ? "bg-[#0A84FF] border-[#0A84FF]"
                          : "bg-[#008CFF] border-[#008CFF]"
                        : isDark
                        ? "bg-transparent border-[#636366]"
                        : "bg-transparent border-[#B1B1B1]"
                    }`}
                  >
                    {agreedToTerms && (
                      <svg
                        width="12"
                        height="12"
                        viewBox="0 0 14 14"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        className="sm:w-[14px] sm:h-[14px]"
                      >
                        <path
                          d="M2.91667 7.58333L5.25 9.91667L11.0833 4.08333"
                          stroke="white"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </div>
                </div>
                <span
                  className={`font-medium text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] ${
                    isDark ? "text-[#737373]" : "text-[#737373]"
                  }`}
                  style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
                >
                  By proceeding, you agree to the platform's Terms of Service and Payment Terms,
                  including the use of Stripe for payment processing.
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Buttons - Stacked on mobile, side-by-side on desktop */}
        <div className="flex flex-col-reverse sm:flex-row justify-center items-stretch sm:items-start gap-3 sm:gap-4 lg:gap-6 w-full">
          <button
            type="button"
            onClick={onBack}
            className={`box-border flex flex-row justify-center items-center px-5 sm:px-6 lg:px-7 py-2.5 sm:py-3 gap-2.5 flex-1 h-10 sm:h-11 lg:h-12 border rounded-[30px] font-medium text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] transition-all ${
              isDark
                ? "bg-transparent border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                : "bg-white border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
            }`}
            style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
          >
            Back
          </button>

          <button
            type="button"
            onClick={handleNext}
            disabled={!agreedToTerms}
            className={`flex flex-row justify-center items-center px-5 sm:px-6 lg:px-7 py-2.5 sm:py-3 gap-2.5 flex-1 h-10 sm:h-11 lg:h-12 rounded-[30px] font-medium text-sm sm:text-base leading-5 sm:leading-6 tracking-[-0.1px] sm:tracking-[-0.2px] text-white transition-all ${
              agreedToTerms
                ? isDark
                  ? "bg-[#0A84FF] hover:bg-[#0077DD]"
                  : "bg-[#008CFF] hover:bg-[#0077DD]"
                : isDark
                ? "bg-[#636366] opacity-50 cursor-not-allowed"
                : "bg-[#B1B1B1] opacity-50 cursor-not-allowed"
            }`}
            style={{ fontFamily: "'Satoshi Variable', sans-serif" }}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
