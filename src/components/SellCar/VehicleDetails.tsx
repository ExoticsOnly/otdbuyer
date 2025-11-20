// components/VehicleDetails.tsx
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

export default function VehicleDetails({
    formData,
    updateFormData,
    onNext,
    onBack,
}: Props) {
    const { theme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    // Use VIN-decoded values as initial defaults and allow user to change
    const [trim, setTrim] = useState(formData.trim || "");
    const [style, setStyle] = useState(formData.style || "");
    const [engine, setEngine] = useState(formData.engine || "");
    const [mileage, setMileage] = useState(formData.mileage || "");

    useEffect(() => setMounted(true), []);

    // If VIN-decoded values change upstream, keep local in sync on first mount
    useEffect(() => {
        if (!formData) return;
        if (!trim && formData.trim) setTrim(formData.trim);
        if (!style && formData.style) setStyle(formData.style);
        if (!engine && formData.engine) setEngine(formData.engine);
    }, [formData]); // eslint-disable-line react-hooks/exhaustive-deps

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    // Sidebar header derived from decoded values
    const vehicleInfo = useMemo(
        () => ({
            year: formData.year || "—",
            make: formData.make || "—",
            model: formData.model || "—",
        }),
        [formData.year, formData.make, formData.model]
    );

    const handleNext = () => {
        updateFormData({ trim, style, engine, mileage });
        onNext();
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="flex flex-row justify-start items-start p-8 gap-10 mt-10 w-full min-w-min bg-white dark:bg-[#070708] rounded-xl">
                {/* Progress Sidebar */}
                <ProgressSidebar currentStep={1} vehicleInfo={vehicleInfo} />

                {/* Main Form */}
                <div
                    className={`flex flex-col items-start p-8 gap-10 flex-1 min-w-[400px] max-w-[500px] border rounded-xl ${isDark ? "border-[#38383A]" : "border-[#E2E2E2]"
                        }`}
                >
                    <div className="flex flex-col items-start gap-8 w-full">
                        {/* Heading */}
                        <h2
                            className={`font-bold text-[28px] leading-[40px] tracking-[-0.5px] ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            We found your car! Let’s confirm a few details.
                        </h2>

                        {/* Vehicle summary line under heading */}
                        <div className="text-base text-[#6B7280] dark:text-[#A1A1AA]">
                            {[
                                formData.year,
                                formData.make,
                                formData.model,
                            ]
                                .filter(Boolean)
                                .join(" ") || "Vehicle"}
                        </div>

                        {/* Form Fields */}
                        <div className="flex flex-col items-start gap-6 w-full">
                            {/* Trim */}
                            <div className="flex flex-col items-start gap-2.5 w-full">
                                <label
                                    className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                        }`}
                                >
                                    Trim
                                </label>
                                <input
                                    value={trim}
                                    onChange={(e) => setTrim(e.target.value)}
                                    placeholder="e.g., Latitude / Longitude"
                                    className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] ${isDark
                                        ? "bg-[#1C1C1E] text-white placeholder:text-[#636366] border border-[#38383A] focus:border-[#0A84FF] focus:outline-none"
                                        : "bg-[#F9FAFB] text-[#424242] placeholder:text-[#737373] border border-[#E2E2E2] focus:border-[#008CFF] focus:outline-none"
                                        }`}
                                />
                            </div>

                            {/* Style / Body Class */}
                            <div className="flex flex-col items-start gap-2.5 w-full">
                                <label
                                    className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                        }`}
                                >
                                    Body / Style
                                </label>
                                <input
                                    value={style}
                                    onChange={(e) => setStyle(e.target.value)}
                                    placeholder="e.g., Sport Utility Vehicle (SUV) / MPV"
                                    className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] ${isDark
                                        ? "bg-[#1C1C1E] text-white placeholder:text-[#636366] border border-[#38383A] focus:border-[#0A84FF] focus:outline-none"
                                        : "bg-[#F9FAFB] text-[#424242] placeholder:text-[#737373] border border-[#E2E2E2] focus:border-[#008CFF] focus:outline-none"
                                        }`}
                                />
                            </div>

                            {/* Engine */}
                            <div className="flex flex-col items-start gap-2.5 w-full">
                                <label
                                    className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                        }`}
                                >
                                    Engine
                                </label>
                                <input
                                    value={engine}
                                    onChange={(e) => setEngine(e.target.value)}
                                    placeholder="e.g., 1.3L, 4-Cylinder, Gasoline, Turbo, 177 hp"
                                    className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] ${isDark
                                        ? "bg-[#1C1C1E] text-white placeholder:text-[#636366] border border-[#38383A] focus:border-[#0A84FF] focus:outline-none"
                                        : "bg-[#F9FAFB] text-[#424242] placeholder:text-[#737373] border border-[#E2E2E2] focus:border-[#008CFF] focus:outline-none"
                                        }`}
                                />
                            </div>

                            {/* Mileage */}
                            <div className="flex flex-col items-start gap-2.5 w-full">
                                <label
                                    className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                        }`}
                                >
                                    Mileage (mi)
                                </label>
                                <input
                                    type="text"
                                    value={mileage}
                                    onChange={(e) => setMileage(e.target.value)}
                                    placeholder="e.g., 40,500"
                                    className={`w-full px-[22px] py-3 rounded-lg font-normal text-base leading-6 tracking-[-0.16px] ${isDark
                                        ? "bg-[#1C1C1E] text-white placeholder:text-[#636366] border border-[#38383A] focus:border-[#0A84FF] focus:outline-none"
                                        : "bg-[#F9FAFB] text-[#424242] placeholder:text-[#737373] border border-[#E2E2E2] focus:border-[#008CFF] focus:outline-none"
                                        }`}
                                />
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
                            disabled={!mileage}
                            className={`flex-1 flex justify-center items-center py-3 px-7 h-12 rounded-[30px] font-medium text-base leading-6 text-center tracking-[-0.2px] text-white transition-all ${isDark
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
