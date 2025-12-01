// components/SellCar/ProgressSidebar.tsx
"use client";

import { useEffect, useState } from "react";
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
};

const PRIVATE_STEPS: Step[] = [
    { label: "Vehicle Details", stepNumber: 1 },
    { label: "Vehicle Color & Options", stepNumber: 2 },
    { label: "Vehicle History", stepNumber: 3 },
    { label: "Vehicle Condition", stepNumber: 4 },
    { label: "Additional Information", stepNumber: 5 },
    { label: "Upload Photo", stepNumber: 6 },
    { label: "Contact information", stepNumber: 7 },
    { label: "OutTheDoor Price", stepNumber: 8 },
    { label: "Payment Method", stepNumber: 9 }
];

const DEALER_STEPS: Step[] = [
    { label: "Vehicle Details", stepNumber: 1 },
    { label: "Vehicle Color & Options", stepNumber: 2 },
    { label: "Vehicle History", stepNumber: 3 },
    { label: "Vehicle Condition", stepNumber: 4 },
    { label: "Additional Information", stepNumber: 5 },
    { label: "Upload Photo", stepNumber: 6 },
    { label: "OutTheDoor Price", stepNumber: 8 },
];


export default function ProgressSidebar({
    currentStep,
    vehicleInfo,
    onEdit,
    isDealerFlow = false,
}: Props) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => { setMounted(true); }, []);
    const isDark = mounted && resolvedTheme === "dark";
    const STEPS = isDealerFlow ? DEALER_STEPS : PRIVATE_STEPS;

    const sidebarW = 260;
    const sidebarH = 470;
    const imgW = 160;
    const imgH = 100;
    const circleSize = 24;
    const lineH = 20;

    return (
        <div
            className={`box-border flex flex-col items-start p-4 gap-4 rounded-lg border`}
            style={{
                width: sidebarW,
                minHeight: sidebarH,
                background: isDark ? "#191919" : "#fff",
                borderColor: isDark ? "#3a3a3a" : "#e2e2e2",
            }}
        >
            {/* Titles */}
            <div className="flex flex-col items-start w-full gap-0">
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
                    {vehicleInfo.year} {vehicleInfo.make}  {vehicleInfo.model}
                </h2>
              
                <span style={{
                    fontSize: 13,
                    lineHeight: "18px",
                    color: isDark ? "#ddd" : "#666",
                    fontFamily: "inherit"
                }}>
                    {vehicleInfo.trim || "Limited 2.0L Sedan"}
                </span>
                <span style={{
                    fontSize: 13,
                    lineHeight: "18px",
                    color: isDark ? "#ddd" : "#666",
                    fontFamily: "inherit"
                }}>
                    {vehicleInfo.engine || "2.0L 14"}
                </span>
            </div>

            {/* Car image */}
            <div className="flex items-center justify-center w-full" style={{ minHeight: imgH }}>
                <img
                    src="/assets/car-placeholder.png"
                    alt="Vehicle"
                    style={{
                        width: imgW,
                        height: imgH,
                        objectFit: "contain",
                        filter: isDark ? "brightness(0.8)" : undefined,
                    }}
                />
            </div>

            {/* Stepper */}
            <div className="flex flex-col items-start w-full gap-0">
                {STEPS.map((step, idx) => {
                    const isActive = currentStep === step.stepNumber;
                    const isCompleted = currentStep > step.stepNumber;
                    const isInactive = currentStep < step.stepNumber;

                    const circleColor = isInactive
                        ? (isDark ? "#6d6d6d" : "#bbb")
                        : "#2196f3";
                    const textColor = isInactive
                        ? (isDark ? "#888" : "#bbb")
                        : "#2196f3";
                    const lineColor = isInactive
                        ? (isDark ? "#555" : "#ddd")
                        : "#2196f3";

                    return (
                        <div key={step.label} className="flex flex-col items-start w-full">
                            {/* Circle and Label Row */}
                            <div className="flex flex-row items-center gap-3 w-full">
                                {/* Circle */}
                                <div
                                    className="flex items-center justify-center flex-shrink-0"
                                    style={{
                                        width: circleSize,
                                        height: circleSize,
                                        borderRadius: "50%",
                                        background: circleColor,
                                    }}
                                >
                                    {isCompleted && (
                                        <svg
                                            width={12}
                                            height={12}
                                            viewBox="0 0 15 15"
                                            fill="none"
                                        >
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
                                {/* Label */}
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

                            {/* Dotted Line (centered below circle) */}
                            {idx < STEPS.length - 1 && (
                                <div
                                    style={{
                                        width: 2,
                                        height: lineH,
                                        borderLeft: `2px dashed ${lineColor}`,
                                        marginLeft: (circleSize / 2) - 1,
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
