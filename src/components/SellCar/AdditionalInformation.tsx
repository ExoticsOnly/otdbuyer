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
};

export default function AdditionalInformation({
  formData,
  updateFormData,
  onNext,
  onBack,
}: Props) {
  const { theme, resolvedTheme } = useTheme();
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

  const currentTheme = mounted ? (resolvedTheme || theme) : "light";
  const isDark = currentTheme === "dark";

  // Use VIN-decoded year/make/model for the sidebar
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

  const handleEdit = () => onBack();

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="flex flex-row justify-center items-start p-8 gap-10 w-full min-w-[1071px] mx-auto bg-white dark:bg-[#070708] rounded-xl">
        {/* Progress Sidebar (step 8 in your flow: after Vehicle Condition) */}
        <ProgressSidebar currentStep={5} vehicleInfo={vehicleInfo} onEdit={handleEdit} />

        {/* Main Form */}
        <div
          className={`flex flex-col items-start p-8 gap-10 flex-1 max-w-[680px] border rounded-xl ${isDark ? "border-[#424242] bg-[#191919]" : "border-[#E2E2E2] bg-white"
            }`}
        >
          <div className="flex flex-col items-start gap-4 w-full">
            {/* Heading */}
            <h2
              className={`font-bold text-[28px] leading-[40px] tracking-[-0.5px] ${isDark ? "text-white" : "text-[#424242]"
                }`}
            >
              Additional information
            </h2>

            {/* Form Content */}
            <div className="flex flex-col items-start gap-6 w-full">
              {/* Number of Keys */}
              <div className="flex flex-col items-start gap-2.5 w-full">
                <label
                  className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                    }`}
                >
                  How many keys do you have?
                </label>
                <select
                  value={numberOfKeys}
                  onChange={(e) => setNumberOfKeys(e.target.value)}
                  className={`w-full px-4 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                      ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                      : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                    }`}
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 20px center",
                  }}
                >
                  <option value="0">0</option>
                  <option value="1">1</option>
                  <option value="2+">2+</option>
                </select>
              </div>

              {/* Has Open Recall */}
              <div className="flex flex-col items-start gap-2.5 w-full">
                <label
                  className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                    }`}
                >
                  Is there an open recall for the vehicle?
                </label>
                <select
                  value={
                    hasOpenRecall === null ? "I don't know" : hasOpenRecall ? "Yes" : "No"
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    setHasOpenRecall(val === "I don't know" ? null : val === "Yes");
                  }}
                  className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                      ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                      : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                    }`}
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 20px center",
                  }}
                >
                  <option value="I don't know">I don't know</option>
                  <option value="Yes">Yes</option>
                  <option value="No">No</option>
                </select>
              </div>

              {/* Tires Last Replaced */}
              <div className="flex flex-col items-start gap-3 w-full">
                <div className="flex flex-col items-start gap-2.5 w-full">
                  <label
                    className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                      }`}
                  >
                    Approximately when were all the tires last replaced?
                  </label>
                  <select
                    value={tiresLastReplaced}
                    onChange={(e) => setTiresLastReplaced(e.target.value)}
                    className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                        ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                        : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                      }`}
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 20px center",
                    }}
                  >
                    <option value="Less than 12k miles ago">Less than 12k miles ago</option>
                    <option value="12k-24k miles ago">12k-24k miles ago</option>
                    <option value="More than 24k miles ago">More than 24k miles ago</option>
                  </select>
                </div>
                <p
                  className={`text-base leading-6 tracking-[-0.2px] ${isDark ? "text-[#8E8E93]" : "text-[#B1B1B1]"
                    }`}
                >
                  The average person drives between 12k - 15k miles per year.
                </p>
              </div>

              {/* Has Tire Issues */}
              <div className="flex flex-col items-start gap-3 w-full">
                <div className="flex flex-col items-start gap-2.5 w-full">
                  <label
                    className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                      }`}
                  >
                    Are there any issues with the tires?
                  </label>
                  <select
                    value={hasTireIssues ? "Yes" : "No"}
                    onChange={(e) => setHasTireIssues(e.target.value === "Yes")}
                    className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                        ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                        : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                      }`}
                    style={{
                      backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "right 20px center",
                    }}
                  >
                    <option value="Yes">Yes</option>
                    <option value="No">No</option>
                  </select>
                </div>
                <p
                  className={`text-base leading-6 tracking-[-0.2px] ${isDark ? "text-[#8E8E93]" : "text-[#B1B1B1]"
                    }`}
                >
                  Example: Mismatched, flat, worn
                </p>
              </div>

              {/* Has Wheel Issues */}
              <div className="flex flex-col items-start gap-2.5 w-full">
                <label
                  className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                    }`}
                >
                  Are there any issues with the wheels?
                </label>
                <select
                  value={hasWheelIssues ? "Yes" : "No"}
                  onChange={(e) => setHasWheelIssues(e.target.value === "Yes")}
                  className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                      ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                      : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                    }`}
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                    backgroundRepeat: "no-repeat",
                    backgroundPosition: "right 20px center",
                  }}
                >
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="flex flex-row justify-center items-start gap-6 w-full">
            <button
              onClick={onBack}
              className={`flex-1 flex justify-center items-center py-3 px-7 h-12 rounded-[30px] font-medium text-base leading-6 tracking-[-0.2px] transition-all ${isDark
                  ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                  : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                }`}
            >
              Back
            </button>
            <button
              onClick={handleNext}
              className={`flex-1 flex justify-center items-center py-3 px-7 h-12 rounded-[30px] font-medium text-base leading-6 text-center tracking-[-0.2px] text-white transition-all ${isDark ? "bg-[#0A84FF] hover:bg-[#0077DD]" : "bg-[#008CFF] hover:bg-[#0077DD]"
                }`}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
