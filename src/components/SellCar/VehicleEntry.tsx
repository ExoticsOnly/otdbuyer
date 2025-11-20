// components/VehicleEntry.tsx
"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { VehicleFormData } from "@/app/(site)/sell-your-car/page";
import { decodeVin, mapNhtsaToForm } from "@/lib/vin";

type Props = {
    formData: VehicleFormData;
    updateFormData: (data: Partial<VehicleFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    isFirstStep: boolean;
    isLastStep: boolean;
};

export default function VehicleEntry({
    formData,
    updateFormData,
    onNext,
    onBack,
    isFirstStep,
}: Props) {
    const { theme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [activeTab, setActiveTab] = useState<"license" | "vin">("vin");

    // License Plate fields
    const [licensePlate, setLicensePlate] = useState(formData.licensePlate || "");
    const [licenseState, setLicenseState] = useState(formData.licenseState || "");

    // VIN fields
    const [vin, setVin] = useState(formData.vin || "");
    // const [zipCode, setZipCode] = useState(formData.zipCode || "");

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleNext = async () => {
        if (activeTab === "license") {
            updateFormData({ licensePlate, licenseState });
            onNext();
            return;
        }

        // VIN path
        if (vin.length === 17) {
            try {
                const rows = await decodeVin(vin);
                const mapped = mapNhtsaToForm(rows);

                // Merge but don't clobber user-entered non-empty values
                updateFormData({
                    vin,
                    ...mapped,

                });

                // Go to your vin-preview step for user confirmation
                onNext();
            } catch (e) {
                // Fallback: continue without decoded data
                updateFormData({ vin });
                onNext();
            }
        }
    };

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    // Validation based on active tab
    const isValid = activeTab === "license"
        ? licensePlate.length >= 2 && licenseState.length === 2
        : vin.length === 17

    return (
        <div className="flex items-center min-w-min justify-center p-4">
            <div className="flex flex-col justify-center items-center p-10 sm:p-10 gap-8 w-full min-w-min max-w-[500px] rounded-xl bg-white dark:bg-[#070708] border border-border">
                {/* Header */}
                <div className="flex flex-col justify-center items-start gap-2 max-w-[400px]">
                    <h1
                        className={`font-bold text-[24px] leading-[32px] tracking-[-0.4px] ${isDark ? "text-white" : "text-[#2E2E2E]"
                            }`}
                    >
                        {activeTab === "license" ? "Get Instant Offer" : "List Your Car For Sale"}
                    </h1>
                    <p
                        className={`font-normal text-[16px] leading-[24px] tracking-[-0.2px] ${isDark ? "text-[#EBEBF5]/60" : "text-[#424242]"
                            }`}
                    >
                        The goal is to {activeTab === "license" ? "allow users to instantly receive a price offer for their car" : "enable users to create a listing for their car, making it visible to potential buyers on the platform"}.
                    </p>
                </div>

                {/* Form Content */}
                <div className="flex flex-col items-start gap-5 w-full">
                    <div className="flex flex-row justify-center items-start w-full h-[46px] relative">
                        {/* <div
                        className={`absolute bottom-0 left-0 right-0 h-[2px] ${isDark ? "bg-[#38383A]" : "bg-[#B1B1B1]"
                            }`}
                    /> */}

                        <button
                            onClick={() => setActiveTab("license")}
                            className="flex-1 flex justify-center items-center py-2 relative"
                        >
                            <span
                                className={`text-[22px] leading-[30px] tracking-[-0.3px] ${activeTab === "license" ? "font-bold" : "font-medium"
                                    } ${activeTab === "license"
                                        ? isDark
                                            ? "text-[#0A84FF]"
                                            : "text-[#008CFF]"
                                        : isDark
                                            ? "text-[#636366]"
                                            : "text-[#B1B1B1]"
                                    }`}
                            >
                                License Plate
                            </span>
                            {/* Active indicator */}
                            {activeTab === "license" ? (
                                <div
                                    className={`absolute bottom-0 left-0 right-0 h-[1px] ${isDark ? "bg-[#0A84FF]" : "bg-[#008CFF]"
                                        }`}
                                />
                            ) :
                                <div className={`absolute bottom-0 left-0 right-0 h-[1px] ${isDark ? "bg-[#343435]" : "bg-[#e6e4e4]"
                                    }`
                                } />
                            }
                        </button>

                        <button
                            onClick={() => setActiveTab("vin")}
                            className="flex-1 flex justify-center items-center py-2 relative"
                        >
                            <span
                                className={`text-[22px] leading-[30px] tracking-[-0.3px] ${activeTab === "vin" ? "font-bold" : "font-medium"
                                    } ${activeTab === "vin"
                                        ? isDark
                                            ? "text-[#0A84FF]"
                                            : "text-[#008CFF]"
                                        : isDark
                                            ? "text-[#636366]"
                                            : "text-[#B1B1B1]"
                                    }`}
                            >
                                VIN
                            </span>
                            {/* Active indicator */}
                            {activeTab === "vin" ? (
                                <div
                                    className={`absolute bottom-0 left-0 right-0 h-[2px] ${isDark ? "bg-[#0A84FF]" : "bg-[#008CFF]"
                                        }`}
                                />
                            )
                                :
                                <div className={`absolute bottom-0 left-0 right-0 h-[1px] ${isDark ? "bg-[#343435]" : "bg-[#e6e4e4]"
                                    }`}
                                />
                            }
                        </button>
                    </div>


                    {/* Form Fields - License Plate Tab */}
                    {activeTab === "license" && (
                        <div className="flex flex-col items-start gap-4 w-full">
                            {/* License Plate Input */}
                            <div className="flex flex-col items-start gap-2 w-full">
                                <label
                                    className={`font-medium text-sm leading-5 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                        }`}
                                >
                                    License Plate Number
                                </label>
                                <input
                                    type="text"
                                    value={licensePlate}
                                    onChange={(e) => setLicensePlate(e.target.value.toUpperCase())}
                                    placeholder="ABC1234"
                                    maxLength={8}
                                    className={`w-full px-4 py-2.5 rounded-lg font-normal text-sm leading-5 tracking-[-0.14px] transition-all ${isDark
                                        ? "bg-[#1C1C1E] text-white placeholder:text-[#636366] border border-[#38383A] focus:border-[#0A84FF] focus:outline-none"
                                        : "bg-white text-[#424242] placeholder:text-[#B1B1B1] border border-[#E8E8E8] focus:border-[#008CFF] focus:outline-none"
                                        }`}
                                />
                            </div>

                            {/* State Input */}
                            <div className="flex flex-col items-start gap-2 w-full">
                                <label
                                    className={`font-medium text-sm leading-5 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                        }`}
                                >
                                    State
                                </label>
                                <input
                                    type="text"
                                    value={licenseState}
                                    onChange={(e) => setLicenseState(e.target.value.toUpperCase())}
                                    placeholder="CA"
                                    maxLength={2}
                                    className={`w-full px-4 py-2.5 rounded-lg font-normal text-sm leading-5 tracking-[-0.14px] transition-all ${isDark
                                        ? "bg-[#1C1C1E] text-white placeholder:text-[#636366] border border-[#38383A] focus:border-[#0A84FF] focus:outline-none"
                                        : "bg-white text-[#424242] placeholder:text-[#B1B1B1] border border-[#E8E8E8] focus:border-[#008CFF] focus:outline-none"
                                        }`}
                                />
                            </div>

                            {/* ZIP Code Input */}
                            {/* <div className="flex flex-col items-start gap-2 w-full">
                            <label
                                className={`font-medium text-sm leading-5 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                    }`}
                            >
                                ZIP Code
                            </label>
                            <input
                                type="text"
                                value={zipCode}
                                onChange={(e) => setZipCode(e.target.value)}
                                placeholder="Enter ZIP Code"
                                maxLength={10}
                                className={`w-full px-4 py-2.5 rounded-lg font-normal text-sm leading-5 tracking-[-0.14px] transition-all ${isDark
                                        ? "bg-[#1C1C1E] text-white placeholder:text-[#636366] border border-[#38383A] focus:border-[#0A84FF] focus:outline-none"
                                        : "bg-white text-[#B1B1B1] placeholder:text-[#B1B1B1] border border-[#E8E8E8] focus:border-[#008CFF] focus:outline-none"
                                    }`}
                            />
                        </div> */}
                        </div>
                    )}

                    {/* Form Fields - VIN Tab */}
                    {activeTab === "vin" && (
                        <div className="flex flex-col items-start gap-4 w-full">
                            {/* VIN Input */}
                            <div className="flex flex-col items-start gap-2 w-full">
                                <label
                                    className={`font-medium text-sm leading-5 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                        }`}
                                >
                                    VIN
                                </label>
                                <input
                                    type="text"
                                    value={vin}
                                    onChange={(e) => setVin(e.target.value.toUpperCase())}
                                    placeholder="5NPD84LFJH382237"
                                    maxLength={17}
                                    className={`w-full px-4 py-2.5 rounded-lg font-normal text-sm leading-5 tracking-[-0.14px] transition-all ${isDark
                                        ? "bg-[#1C1C1E] text-white placeholder:text-[#636366] border border-[#38383A] focus:border-[#0A84FF] focus:outline-none"
                                        : "bg-white text-[#424242] placeholder:text-[#B1B1B1] border border-[#E8E8E8] focus:border-[#008CFF] focus:outline-none"
                                        }`}
                                />
                            </div>

                            {/* ZIP Code Input */}
                            {/* <div className="flex flex-col items-start gap-2 w-full">
                            <label
                                className={`font-medium text-sm leading-5 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                    }`}
                            >
                                ZIP Code
                            </label>
                            <input
                                type="text"
                                value={zipCode}
                                onChange={(e) => setZipCode(e.target.value)}
                                placeholder="Enter ZIP Code"
                                maxLength={10}
                                className={`w-full px-4 py-2.5 rounded-lg font-normal text-sm leading-5 tracking-[-0.14px] transition-all ${isDark
                                        ? "bg-[#1C1C1E] text-white placeholder:text-[#636366] border border-[#38383A] focus:border-[#0A84FF] focus:outline-none"
                                        : "bg-white text-[#B1B1B1] placeholder:text-[#B1B1B1] border border-[#E8E8E8] focus:border-[#008CFF] focus:outline-none"
                                    }`}
                            />
                            <a
                                href="#"
                                className={`font-bold text-xs leading-4 tracking-[-0.2px] underline ${isDark ? "text-[#0A84FF]" : "text-[#008CFF]"
                                    }`}
                            >
                                Where is my VIN code?
                            </a>
                        </div> */}
                        </div>
                    )}

                    {/* Buttons */}
                    <div className="flex flex-row justify-center items-start gap-5 w-full mt-2">
                        {!isFirstStep && (
                            <button
                                onClick={onBack}
                                className={`flex-1 flex justify-center items-center py-2.5 px-6 h-11 rounded-[30px] font-medium text-sm leading-5 tracking-[-0.2px] transition-all ${isDark
                                    ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                    : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                                    }`}
                            >
                                Back
                            </button>
                        )}
                        <button
                            onClick={handleNext}
                            disabled={!isValid}
                            className={`flex-1 flex justify-center items-center py-2.5 px-6 h-11 rounded-[30px] font-medium text-sm leading-5 text-center tracking-[-0.2px] text-white transition-all ${isDark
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
