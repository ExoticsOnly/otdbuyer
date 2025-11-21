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
    };
    onEdit?: () => void;
    isDealerFlow?: boolean; // Add this prop
};

// components/SellCar/ProgressSidebar.tsx
const DEALER_STEPS: Step[] = [
    { label: "Vehicle Details", stepNumber: 1 },
    { label: "Vehicle Color & Options", stepNumber: 2 },
    { label: "Vehicle History", stepNumber: 3 },
    { label: "Vehicle Condition", stepNumber: 4 },
    { label: "Additional Information", stepNumber: 5 },
    { label: "Upload Pictures", stepNumber: 6 },
    { label: "OutTheDoor Price", stepNumber: 7 }, 
];


const PRIVATE_STEPS: Step[] = [
    { label: "Vehicle Details", stepNumber: 1 },
    { label: "Vehicle Color & Options", stepNumber: 2 },
    { label: "Vehicle History", stepNumber: 3 },
    { label: "Vehicle Condition", stepNumber: 4 },
    { label: "Additional Information", stepNumber: 5 },
    { label: "Upload Pictures", stepNumber: 6 },
    { label: "Seller Information", stepNumber: 7 },
];

export default function ProgressSidebar({
    currentStep,
    vehicleInfo,
    onEdit,
    isDealerFlow = false
}: Props) {
    const { theme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    // Use appropriate steps based on flow type
    const STEPS = isDealerFlow ? DEALER_STEPS : PRIVATE_STEPS;

    return (
        <div
            className={`flex flex-col items-start p-6 sm:p-8 gap-8 w-full min-w-max border rounded-xl ${isDark ? "border-[#38383A]" : "border-[#E2E2E2]"
                }`}
        >
            {/* Vehicle Image */}
            <div className="w-full h-[130px] bg-white rounded-lg overflow-hidden flex items-center justify-center">
                <img
                    src="/assets/car-placeholder.png"
                    alt="Vehicle"
                    className="w-full h-full object-contain"
                />
            </div>

            {/* Vehicle Title */}
            <h2
                className={`font-bold text-[28px] leading-[40px] tracking-[-0.5px] ${isDark ? "text-white" : "text-[#424242]"
                    }`}
            >
                {vehicleInfo.year} {vehicleInfo.make} {vehicleInfo.model}
            </h2>

            {/* Progress Steps */}
            <div className="flex flex-col items-start w-full">
                {STEPS.map((step, index) => {
                    const isActive = currentStep === step.stepNumber;
                    const isCompleted = currentStep > step.stepNumber;

                    return (
                        <div key={step.label} className="w-full">
                            {/* Step Item */}
                            <div className="flex flex-row items-center gap-3 h-7">
                                {/* Circle Indicator */}
                                <div
                                    className={`w-6 h-6 rounded-full flex items-center justify-center ${isActive || isCompleted
                                            ? isDark
                                                ? "bg-[#0A84FF]"
                                                : "bg-[#008CFF]"
                                            : isDark
                                                ? "bg-[#636366]"
                                                : "bg-[#B1B1B1]"
                                        }`}
                                >
                                    {isCompleted && (
                                        <svg
                                            width="12"
                                            height="12"
                                            viewBox="0 0 12 12"
                                            fill="none"
                                            xmlns="http://www.w3.org/2000/svg"
                                        >
                                            <path
                                                d="M2 6L5 9L10 3"
                                                stroke="white"
                                                strokeWidth="2"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </svg>
                                    )}
                                </div>
                                {/* Label */}
                                <span
                                    className={`font-medium text-lg leading-7 tracking-[-0.2px] ${isActive || isCompleted
                                            ? isDark
                                                ? "text-[#0A84FF]"
                                                : "text-[#008CFF]"
                                            : isDark
                                                ? "text-[#636366]"
                                                : "text-[#B1B1B1]"
                                        }`}
                                >
                                    {step.label}
                                </span>
                            </div>
                            {/* Dashed Line */}
                            {index < STEPS.length - 1 && (
                                <div className="flex justify-end w-3 h-[24.6px]">
                                    <div
                                        className={`w-0 h-full border-l-2 border-dashed ${isDark ? "border-[#636366]" : "border-[#B1B1B1]"
                                            }`}
                                    />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
