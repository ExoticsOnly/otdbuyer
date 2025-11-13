// components/VehicleDetails.tsx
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
};

export default function VehicleDetails({
    formData,
    updateFormData,
    onNext,
    onBack,
}: Props) {
    const { theme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [trim, setTrim] = useState(formData.trim || "Limited");
    const [style, setStyle] = useState(formData.style || "Limited 2.0L Sedan Automatic");
    const [engine, setEngine] = useState(formData.engine || "2.0L I4");
    const [mileage, setMileage] = useState(formData.mileage || "");

    useEffect(() => {
        setMounted(true);
    }, []);

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    // Mock vehicle info from VIN
    const vehicleInfo = {
        year: "2018",
        make: "Hyundai",
        model: "Elantra",
    };

    const handleNext = () => {
        updateFormData({ trim, style, engine, mileage });
        onNext();
    };

    // Progress steps
    const steps = [
        { label: "Vehicle Details", active: true },
        { label: "Vehicle Color & Options", active: false },
        { label: "Vehicle History", active: false },
        { label: "Vehicle Condition", active: false },
        { label: "Additional Information", active: false },
        { label: "Agree to Terms", active: false },
        { label: "Get an Offer", active: false },
    ];

    return (
        <div className="flex flex-row justify-center items-start p-8 gap-10 w-full max-w-[1171px] mx-auto bg-white dark:bg-[#070708] rounded-xl">
            {/* Sidebar */}

            {/* Progress Sidebar */}
            <ProgressSidebar
                currentStep={3}
                vehicleInfo={vehicleInfo}
            // onEdit={handleEdit}
            />

            {/* Main Form */}
            <div
                className={`flex flex-col items-start p-8 gap-10 flex-1 max-w-[680px] border rounded-xl ${isDark ? "border-[#38383A]" : "border-[#E2E2E2]"
                    }`}
            >
                <div className="flex flex-col items-start gap-8 w-full">
                    {/* Heading */}
                    <h2
                        className={`font-bold text-[28px] leading-[40px] tracking-[-0.5px] ${isDark ? "text-white" : "text-[#424242]"
                            }`}
                    >
                        We found your car! Let's confirm a few details.
                    </h2>

                    {/* Form Fields */}
                    <div className="flex flex-col items-start gap-6 w-full">
                        {/* Trim Dropdown */}
                        <div className="flex flex-col items-start gap-2.5 w-full">
                            <label
                                className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                    }`}
                            >
                                Trim
                            </label>
                            <select
                                value={trim}
                                onChange={(e) => setTrim(e.target.value)}
                                className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                    ? "bg-[#1C1C1E] text-[#636366] border border-[#38383A]"
                                    : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                    }`}
                                style={{
                                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='${isDark ? '%23636366' : '%23737373'}' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                    backgroundRepeat: "no-repeat",
                                    backgroundPosition: "right 20px center",
                                }}
                            >
                                <option value="Limited">Limited</option>
                                <option value="SE">SE</option>
                                <option value="SEL">SEL</option>
                                <option value="Value Edition">Value Edition</option>
                            </select>
                        </div>

                        {/* Style Dropdown */}
                        <div className="flex flex-col items-start gap-2.5 w-full">
                            <label
                                className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                    }`}
                            >
                                Style
                            </label>
                            <select
                                value={style}
                                onChange={(e) => setStyle(e.target.value)}
                                className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                    ? "bg-[#1C1C1E] text-[#636366] border border-[#38383A]"
                                    : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                    }`}
                                style={{
                                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='${isDark ? '%23636366' : '%23737373'}' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                    backgroundRepeat: "no-repeat",
                                    backgroundPosition: "right 20px center",
                                }}
                            >
                                <option value="Limited 2.0L Sedan Automatic">
                                    Limited 2.0L Sedan Automatic
                                </option>
                            </select>
                        </div>

                        {/* Engine Dropdown */}
                        <div className="flex flex-col items-start gap-2.5 w-full">
                            <label
                                className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                    }`}
                            >
                                Engine
                            </label>
                            <select
                                value={engine}
                                onChange={(e) => setEngine(e.target.value)}
                                className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                    ? "bg-[#1C1C1E] text-[#636366] border border-[#38383A]"
                                    : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                    }`}
                                style={{
                                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='${isDark ? '%23636366' : '%23737373'}' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                    backgroundRepeat: "no-repeat",
                                    backgroundPosition: "right 20px center",
                                }}
                            >
                                <option value="2.0L I4">2.0L I4</option>
                            </select>
                        </div>

                        {/* Mileage Input */}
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
                                placeholder="40,500"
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
    );
}
