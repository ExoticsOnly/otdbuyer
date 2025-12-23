// components/AdditionalInformation.tsx
"use client";

import { useState, useEffect, useMemo } from "react";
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
  isDealerFlow?: boolean;
  currentProgressStep?: number;
};

export default function AdditionalInformation({
  formData,
  updateFormData,
  onNext,
  onBack,
  isDealerFlow = false,
  currentProgressStep = 5
}: Props) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  const [numberOfKeys, setNumberOfKeys] = useState(formData.numberOfKeys || "1");
  const [hasOpenRecall, setHasOpenRecall] = useState<boolean | null>(
    formData.hasOpenRecall ?? null
  );
  const [tiresLastReplaced, setTiresLastReplaced] = useState(
    formData.tiresLastReplaced || "Less than 12k miles ago"
  );
  const [hasTireIssues, setHasTireIssues] = useState<boolean>(
    formData.hasTireIssues ?? false
  );
  const [hasWheelIssues, setHasWheelIssues] = useState<boolean>(
    formData.hasWheelIssues ?? false
  );

  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  const vehicleInfo = useMemo(
    () => ({
      year: formData.year || "—",
      make: formData.make || "—",
      model: formData.model || "—",
    }),
    [formData.year, formData.make, formData.model]
  );

  const handleNext = () => {
    updateFormData({
      numberOfKeys,
      hasOpenRecall: hasOpenRecall === null ? undefined : hasOpenRecall,
      tiresLastReplaced,
      hasTireIssues,
      hasWheelIssues,
    });
    onNext();
  };

  const selectClass = `w-full px-4 py-2 rounded-md font-normal text-sm leading-5 tracking-tight appearance-none ${isDark
      ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
      : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
    }`;

  const selectStyle = {
    backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
    backgroundRepeat: "no-repeat",
    backgroundPosition: "right 16px center",
  } as const;

  const labelClass = `font-medium text-sm leading-5 tracking-tight ${isDark ? "text-white" : "text-[#424242]"
    }`;

  const helperClass = `text-xs leading-4 tracking-tight ${isDark ? "text-[#8E8E93]" : "text-[#B1B1B1]"
    }`;

  const baseBtn =
    "w-full sm:w-auto flex-1 flex justify-center items-center py-2 px-5 h-9 rounded-full font-medium text-sm transition-all";

  return (
    <div className="min-h-dvh flex items-start justify-center px-4 py-4 sm:p-5 min-w-[50vw]">
      <div className="flex w-full bg-white dark:bg-[#070708] rounded-xl max-w-[1500px] flex-col lg:flex-row justify-start items-start p-4 sm:p-5 gap-4 sm:gap-6">
        {/* Progress Sidebar: top on mobile, left on desktop */}
        <div className="w-full lg:w-[280px] flex-shrink-0 order-1 lg:order-none">
          <ProgressSidebar
            currentStep={currentProgressStep}
            vehicleInfo={vehicleInfo}
            onEdit={onBack}
            isDealerFlow={isDealerFlow}
            isGetInstantOfferFlow={formData.listingType === "instant_offer"}
          />
        </div>

        {/* Main Form */}
        <div
          className={`flex flex-col items-start p-4 sm:p-6 gap-6 flex-1 w-full min-w-0 border rounded-xl order-2 lg:order-none ${isDark ? "border-[#424242] bg-background" : "border-[#E2E2E2] bg-white"
            }`}
        >
          <div className="flex flex-col items-start gap-5 w-full">
            <h2
              className={`font-bold text-xl leading-7 tracking-tight ${isDark ? "text-white" : "text-[#424242]"
                }`}
            >
              Additional information
            </h2>

            <div className="flex flex-col items-start gap-5 w-full">
              {/* Number of Keys */}
              <div className="flex flex-col items-start gap-2 w-full">
                <label className={labelClass}>How many keys do you have?</label>
                <select
                  value={numberOfKeys}
                  onChange={(e) => setNumberOfKeys(e.target.value)}
                  className={selectClass}
                  style={selectStyle}
                >
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2+">2+</option>
                </select>
              </div>

              {/* Has Open Recall */}
              <div className="flex flex-col items-start gap-2 w-full">
                <label className={labelClass}>Is there an open recall for the vehicle?</label>
                <select
                  value={hasOpenRecall === null ? "I don't know" : hasOpenRecall ? "Yes" : "No"}
                  onChange={(e) => {
                    const val = e.target.value;
                    setHasOpenRecall(val === "I don't know" ? null : val === "Yes");
                  }}
                  className={selectClass}
                  style={selectStyle}
                >
                  <option value="I don't know">I don't know</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              {/* Tires Last Replaced */}
              <div className="flex flex-col items-start gap-2.5 w-full">
                <div className="flex flex-col items-start gap-2 w-full">
                  <label className={labelClass}>
                    Approximately when were all the tires last replaced?
                  </label>
                  <select
                    value={tiresLastReplaced}
                    onChange={(e) => setTiresLastReplaced(e.target.value)}
                    className={selectClass}
                    style={selectStyle}
                  >
                    <option value="Less than 12k miles ago">Less than 12k miles ago</option>
                    <option value="12k-24k miles ago">12k-24k miles ago</option>
                    <option value="More than 24k miles ago">More than 24k miles ago</option>
                  </select>
                </div>
                <p className={helperClass}>The average person drives between 12k - 15k miles per year.</p>
              </div>

              {/* Has Tire Issues */}
              <div className="flex flex-col items-start gap-2.5 w-full">
                <div className="flex flex-col items-start gap-2 w-full">
                  <label className={labelClass}>Are there any issues with the tires?</label>
                  <select
                    value={hasTireIssues ? "Yes" : "No"}
                    onChange={(e) => setHasTireIssues(e.target.value === "Yes")}
                    className={selectClass}
                    style={selectStyle}
                  >
                    <option value="No">No</option>
                    <option value="Yes">Yes</option>
                  </select>
                </div>
                <p className={helperClass}>Example: Mismatched, flat, worn</p>
              </div>

              {/* Has Wheel Issues */}
              <div className="flex flex-col items-start gap-2 w-full">
                <label className={labelClass}>Are there any issues with the wheels?</label>
                <select
                  value={hasWheelIssues ? "Yes" : "No"}
                  onChange={(e) => setHasWheelIssues(e.target.value === "Yes")}
                  className={selectClass}
                  style={selectStyle}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>
          </div>

          {/* Buttons: Next above Back on small screens */}
          <div className="flex flex-col-reverse sm:flex-row justify-center items-stretch sm:items-start gap-3 sm:gap-4 w-full">
            <button
              type="button"
              onClick={onBack}
              className={`${baseBtn} ${isDark
                ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                }`}
            >
              Back
            </button>

            <button
              type="button"
              onClick={handleNext}
              className={`${baseBtn} text-white ${isDark
                ? "bg-[#0A84FF] hover:bg-[#0077DD] disabled:bg-[#636366] disabled:opacity-50"
                : "bg-[#008CFF] hover:bg-[#0077DD] disabled:bg-[#B1B1B1] disabled:opacity-50"
                } disabled:cursor-not-allowed`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
