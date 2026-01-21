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
    isDealerFlow = false, 
}: Props) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    const [trim, setTrim] = useState(formData.trim || "");
    const [style, setStyle] = useState(formData.style || "");
    const [engine, setEngine] = useState(formData.engine || "");
    const [mileage, setMileage] = useState(formData.mileage || "");

    // NEW
    const [mpg, setMpg] = useState(formData.mpg || "");
    const [condition, setCondition] = useState(formData.condition || "");

    useEffect(() => setMounted(true), []);

    useEffect(() => {
        if (!formData) return;
        if (!trim && formData.trim) setTrim(formData.trim);
        if (!style && formData.style) setStyle(formData.style);
        if (!engine && formData.engine) setEngine(formData.engine);

        // NEW (keep in sync if user comes back)
        if (!mileage && formData.mileage) setMileage(formData.mileage);
        if (!mpg && formData.mpg) setMpg(formData.mpg);
        if (!condition && formData.condition) setCondition(formData.condition);
    }, [formData]); // eslint-disable-line react-hooks/exhaustive-deps

    const isDark = mounted && resolvedTheme === "dark";

    const vehicleInfo = useMemo(
        () => ({
            year: formData.year || "—",
            make: formData.make || "—",
            model: formData.model || "—",
        }),
        [formData.year, formData.make, formData.model],
    );

    const handleNext = () => {
        updateFormData({ trim, style, engine, mileage, mpg, condition: condition as "New" | "Used" | undefined }); 
        onNext();
    };

    const inputClass = `w-full px-4 py-2 rounded-md font-normal text-sm leading-5 tracking-tight ${isDark
        ? "bg-[#1C1C1E] text-white placeholder:text-[#636366] border border-[#38383A] focus:border-[#0A84FF] focus:outline-none"
        : "bg-[#F9FAFB] text-[#424242] placeholder:text-[#737373] border border-[#E2E2E2] focus:border-[#008CFF] focus:outline-none"
        }`;

    const labelClass = `font-medium text-sm leading-5 tracking-tight ${isDark ? "text-white" : "text-[#424242]"
        }`;

    const baseBtn =
        "flex-1 flex justify-center items-center py-2 px-5 h-10 sm:h-9 rounded-full font-medium text-sm transition-all";

    return (
        <div className="min-h-screen w-full flex items-start justify-center px-4 py-6 sm:px-6 sm:py-8">
            <div className="w-full max-w-[1400px] rounded-xl bg-white dark:bg-[#070708] p-4 sm:p-5">
                <div className="flex flex-col lg:flex-row justify-start items-stretch lg:items-start gap-4 sm:gap-6">
                    <div className="w-full lg:w-[280px] lg:flex-shrink-0">
                        <ProgressSidebar
                            currentStep={1}
                            vehicleInfo={vehicleInfo}
                            isDealerFlow={isDealerFlow}
                            isGetInstantOfferFlow={formData.listingType === "instant_offer"}
                        />
                    </div>

                    <div
                        className={`w-full flex flex-col items-start gap-6 border rounded-xl p-4 sm:p-6 ${isDark ? "border-[#38383A]" : "border-[#E2E2E2]"
                            }`}
                    >
                        <div className="flex flex-col items-start gap-5 w-full">
                            <h2
                                className={`font-bold text-lg sm:text-xl leading-7 tracking-tight ${isDark ? "text-white" : "text-[#424242]"
                                    }`}
                            >
                                We found your car! Let&apos;s confirm a few details.
                            </h2>

                            <div className="text-sm text-[#6B7280] dark:text-[#A1A1AA] break-words">
                                {[formData.year, formData.make, formData.model].filter(Boolean).join(" ") ||
                                    "Vehicle"}
                            </div>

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

                                {/* Style */}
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

                                {/* NEW: MPG */}
                                <div className="flex flex-col items-start gap-2 w-full">
                                    <label className={labelClass}>MPG</label>
                                    <input
                                        type="text"
                                        value={mpg}
                                        onChange={(e) => setMpg(e.target.value)}
                                        placeholder="miles per gallon"
                                        className={inputClass}
                                    />
                                </div>

                                {/* NEW: Condition */}
                                <div className="flex flex-col items-start gap-2 w-full">
                                    <label className={labelClass}>Condition</label>
                                    <select
                                        value={condition}
                                        onChange={(e) => setCondition(e.target.value)}
                                        className={inputClass}
                                    >
                                        <option value="">Select condition</option>
                                        <option value="NEW">New</option>
                                        <option value="USED">Used</option>
                                    </select>
                                </div>
                            </div>
                        </div>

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
                                disabled={!mileage || !trim || !style || !engine || !mpg || !condition} // NEW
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
        </div>
    );
}
