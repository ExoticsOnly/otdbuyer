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
    isDealerFlow?: boolean;
};

export default function VehicleDetails({
    formData,
    updateFormData,
    onNext,
    onBack,
    isDealerFlow = false
}: Props) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    const [trim, setTrim] = useState(formData.trim || "");
    const [style, setStyle] = useState(formData.style || "");
    const [engine, setEngine] = useState(formData.engine || "");
    const [mileage, setMileage] = useState(formData.mileage || "");

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        if (!formData) return;
        if (!trim && formData.trim) setTrim(formData.trim);
        if (!style && formData.style) setStyle(formData.style);
        if (!engine && formData.engine) setEngine(formData.engine);
    }, [formData]); // eslint-disable-line react-hooks/exhaustive-deps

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
        updateFormData({ trim, style, engine, mileage });
        onNext();
    };

    const inputClass = `w-full px-4 py-2 rounded-md font-normal text-sm leading-5 tracking-tight ${isDark
            ? "bg-[#1C1C1E] text-white placeholder:text-[#636366] border border-[#38383A] focus:border-[#0A84FF] focus:outline-none"
            : "bg-[#F9FAFB] text-[#424242] placeholder:text-[#737373] border border-[#E2E2E2] focus:border-[#008CFF] focus:outline-none"
        }`;

    const labelClass = `font-medium text-sm leading-5 tracking-tight ${isDark ? "text-white" : "text-[#424242]"
        }`;

    const baseBtn = "flex-1 flex justify-center items-center py-2 px-5 h-9 rounded-full font-medium text-sm transition-all";

    return (
        <div className="min-h-screen flex items-start justify-center">
            <div className="flex flex-row justify-start items-start p-5 gap-6 w-full bg-white dark:bg-[#070708] rounded-xl max-w-[1400px]">
                {/* Fixed width sidebar */}
                <div className="w-[280px] flex-shrink-0">
                    <ProgressSidebar currentStep={1} vehicleInfo={vehicleInfo} isDealerFlow={isDealerFlow} />
                </div>

                {/* Expanded form panel */}
                <div
                    className={`flex flex-col items-start p-6 gap-6 flex-1 min-w-0 border rounded-xl ${isDark ? "border-[#38383A]" : "border-[#E2E2E2]"
                        }`}
                >
                    <div className="flex flex-col items-start gap-5 w-full">
                        {/* Heading */}
                        <h2
                            className={`font-bold text-xl leading-7 tracking-tight ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            We found your car! Let's confirm a few details.
                        </h2>

                        {/* Vehicle summary */}
                        <div className="text-sm text-[#6B7280] dark:text-[#A1A1AA]">
                            {[formData.year, formData.make, formData.model]
                                .filter(Boolean)
                                .join(" ") || "Vehicle"}
                        </div>

                        {/* Form Fields */}
                        <div className="flex flex-col items-start gap-4 w-full">
                            {/* Trim */}
                            <div className="flex flex-col items-start gap-2 w-full">
                                <label className={labelClass}>Trim</label>
                                <input
                                    value={trim}
                                    onChange={(e) => setTrim(e.target.value)}
                                    placeholder="e.g., Latitude / Longitude"
                                    className={inputClass}
                                />
                            </div>

                            {/* Style / Body Class */}
                            <div className="flex flex-col items-start gap-2 w-full">
                                <label className={labelClass}>Body / Style</label>
                                <input
                                    value={style}
                                    onChange={(e) => setStyle(e.target.value)}
                                    placeholder="e.g., Sport Utility Vehicle (SUV) / MPV"
                                    className={inputClass}
                                />
                            </div>

                            {/* Engine */}
                            <div className="flex flex-col items-start gap-2 w-full">
                                <label className={labelClass}>Engine</label>
                                <input
                                    value={engine}
                                    onChange={(e) => setEngine(e.target.value)}
                                    placeholder="e.g., 1.3L, 4-Cylinder, Gasoline, Turbo, 177 hp"
                                    className={inputClass}
                                />
                            </div>

                            {/* Mileage */}
                            <div className="flex flex-col items-start gap-2 w-full">
                                <label className={labelClass}>Mileage (mi)</label>
                                <input
                                    type="text"
                                    value={mileage}
                                    onChange={(e) => setMileage(e.target.value)}
                                    placeholder="e.g., 40,500"
                                    className={inputClass}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-row justify-center items-start gap-4 w-full">
                        <button
                            onClick={onBack}
                            className={`${baseBtn} ${isDark
                                    ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                    : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                                }`}
                        >
                            Back
                        </button>
                        <button
                            onClick={handleNext}
                            disabled={!mileage}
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
