// components/SellCar/ProgressSidebar.tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";

type Step = {
  label: string;
  stepNumber: number;
};

type Props = {
  currentStep: number;
  vehicleInfo: {
    year: string;
    make: string;
    model: string;
    trim?: string;
    engine?: string;
  };
  onEdit?: () => void;
  isDealerFlow?: boolean;
  isGetInstantOfferFlow?: boolean;
};

const INTSTANT_OFFER_FLOW_STEPS: Step[] = [
  { label: "Vehicle Details", stepNumber: 1 },
  { label: "Vehicle Color & Options", stepNumber: 2 },
  { label: "Vehicle History", stepNumber: 3 },
  { label: "Vehicle Condition", stepNumber: 4 },
  { label: "Additional Information", stepNumber: 5 },
  { label: "Agree To Terms", stepNumber: 6 },
  { label: "OutTheDoor Offer", stepNumber: 7 },
];

const PRIVATE_STEPS: Step[] = [
  { label: "Vehicle Details", stepNumber: 1 },
  { label: "Vehicle Color & Options", stepNumber: 2 },
  { label: "Vehicle History", stepNumber: 3 },
  { label: "Vehicle Condition", stepNumber: 4 },
  { label: "Additional Information", stepNumber: 5 },
  { label: "Upload Photo", stepNumber: 6 },
  { label: "Contact information", stepNumber: 7 },
  { label: "OutTheDoor Price", stepNumber: 8 },
];

const DEALER_STEPS: Step[] = [
  { label: "Vehicle Details", stepNumber: 1 },
  { label: "Vehicle Color & Options", stepNumber: 2 },
  { label: "Vehicle History", stepNumber: 3 },
  { label: "Vehicle Condition", stepNumber: 4 },
  { label: "Additional Information", stepNumber: 5 },
  { label: "Upload Photo", stepNumber: 6 },
  { label: "OutTheDoor Price", stepNumber: 7 },
];

export default function ProgressSidebar({
  currentStep,
  vehicleInfo,
  onEdit,
  isDealerFlow = false,
  isGetInstantOfferFlow = false,
}: Props) {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  const STEPS = isGetInstantOfferFlow ? INTSTANT_OFFER_FLOW_STEPS : isDealerFlow ? DEALER_STEPS : PRIVATE_STEPS;

  const current = useMemo(() => {
    return STEPS.find((s) => s.stepNumber === currentStep) ?? STEPS[0];
  }, [STEPS, currentStep]);

  const sidebarBg = isDark ? "#191919" : "#fff";
  const sidebarBorder = isDark ? "#3a3a3a" : "#e2e2e2";

  const imgFilter = isDark ? "brightness(0.8)" : undefined;

  const circleSize = 24;
  const lineH = 20;

  return (
    <div
      className="box-border flex w-full flex-col items-start gap-4 rounded-lg border p-4 sm:w-[260px] sm:min-h-[470px]"
      style={{
        background: sidebarBg,
        borderColor: sidebarBorder,
      }}
    >
      {/* Titles */}
      <div className="flex w-full flex-col items-start gap-0">
        <h2
          style={{
            fontWeight: 700,
            fontSize: 18,
            lineHeight: "24px",
            color: isDark ? "#fafafa" : "#444",
            letterSpacing: -0.3,
            fontFamily: "'Satoshi Variable', sans-serif",
            marginBottom: 0,
          }}
        >
          {vehicleInfo.year} {vehicleInfo.make} {vehicleInfo.model}
        </h2>

        <span
          style={{
            fontSize: 13,
            lineHeight: "18px",
            color: isDark ? "#ddd" : "#666",
            fontFamily: "inherit",
          }}
        >
          {vehicleInfo.trim || "Limited 2.0L Sedan"}
        </span>

        <span
          style={{
            fontSize: 13,
            lineHeight: "18px",
            color: isDark ? "#ddd" : "#666",
            fontFamily: "inherit",
          }}
        >
          {vehicleInfo.engine || "2.0L I4"}
        </span>
      </div>

      {/* Car image (hide on very small screens to save space) */}
      <div className="hidden w-full items-center justify-center sm:flex" style={{ minHeight: 100 }}>
        <img
          src="/assets/car-placeholder.png"
          alt="Vehicle"
          style={{
            width: 160,
            height: 100,
            objectFit: "contain",
            filter: imgFilter,
          }}
        />
      </div>

      {/* Mobile: only current step */}
      <div className="w-full sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="flex items-center justify-center shrink-0"
              style={{
                width: circleSize,
                height: circleSize,
                borderRadius: "50%",
                background: "#2196f3",
              }}
            />
            <span
              className="truncate"
              style={{
                fontFamily: "'Satoshi Variable', sans-serif",
                fontWeight: 600,
                fontSize: 14,
                lineHeight: "20px",
                color: "#2196f3",
                letterSpacing: -0.1,
              }}
              title={current?.label}
            >
              {current?.label}
            </span>
          </div>

          <span
            className="shrink-0"
            style={{
              fontFamily: "'Satoshi Variable', sans-serif",
              fontWeight: 500,
              fontSize: 12,
              lineHeight: "18px",
              color: isDark ? "#A1A1AA" : "#737373",
            }}
          >
            Step {currentStep} / {STEPS.length}
          </span>
        </div>

        {/* {typeof onEdit === "function" && (
          <button
            type="button"
            onClick={onEdit}
            className="mt-3 w-full rounded-md border px-3 py-2 text-sm"
            style={{
              borderColor: isDark ? "#3a3a3a" : "#e2e2e2",
              color: isDark ? "#fafafa" : "#444",
              background: "transparent",
            }}
          >
            Edit
          </button>
        )} */}
      </div>

      {/* Desktop: full stepper */}
      <div className="hidden w-full flex-col items-start sm:flex">
        {STEPS.map((step, idx) => {
          const isCompleted = currentStep > step.stepNumber;
          const isInactive = currentStep < step.stepNumber;

          const circleColor = isInactive ? (isDark ? "#6d6d6d" : "#bbb") : "#2196f3";
          const textColor = isInactive ? (isDark ? "#888" : "#bbb") : "#2196f3";
          const lineColor = isInactive ? (isDark ? "#555" : "#ddd") : "#2196f3";

          return (
            <div key={step.label} className="flex w-full flex-col items-start">
              <div className="flex w-full flex-row items-center gap-3">
                <div
                  className="flex items-center justify-center shrink-0"
                  style={{
                    width: circleSize,
                    height: circleSize,
                    borderRadius: "50%",
                    background: circleColor,
                  }}
                >
                  {isCompleted && (
                    <svg width={12} height={12} viewBox="0 0 15 15" fill="none">
                      <path
                        d="M3 8L6 11L12 4"
                        stroke="#fff"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  )}
                </div>

                <span
                  style={{
                    fontFamily: "'Satoshi Variable', sans-serif",
                    fontWeight: 500,
                    fontSize: 15,
                    lineHeight: "24px",
                    color: textColor,
                    letterSpacing: -0.1,
                  }}
                >
                  {step.label}
                </span>
              </div>

              {idx < STEPS.length - 1 && (
                <div
                  style={{
                    width: 2,
                    height: lineH,
                    borderLeft: `2px dashed ${lineColor}`,
                    marginLeft: circleSize / 2 - 1,
                    marginTop: 2,
                    marginBottom: 2,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
