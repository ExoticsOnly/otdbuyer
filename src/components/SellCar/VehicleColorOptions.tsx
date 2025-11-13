// components/VehicleColorOptions.tsx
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

const EXTERIOR_COLORS = [
    { name: "Electric blue", value: "electric_blue", color: "#1D4776" },
    { name: "Lakeside blue", value: "lakeside_blue", color: "#0C344E" },
    { name: "Machine gray", value: "machine_gray", color: "#596062" },
    { name: "Mineral beige", value: "mineral_beige", color: "#9F9A92" },
    { name: "Phantom black", value: "phantom_black", color: "#101013" },
    { name: "Quartz white pearl", value: "quartz_white", color: "#DDDDD9" },
    { name: "Scarlet red", value: "scarlet_red", color: "#70000A" },
    { name: "Symphony silver", value: "symphony_silver", color: "#ACACB0" },
    { name: "Midnight blue", value: "midnight_blue", color: "#191970" },
    { name: "Forest green", value: "forest_green", color: "#228B22" },
    { name: "Deep purple", value: "deep_purple", color: "#4B0082" },
    { name: "Bronze", value: "bronze", color: "#CD7F32" },
    { name: "Champagne", value: "champagne", color: "#F7E7CE" },
    { name: "Graphite", value: "graphite", color: "#383838" },
    { name: "Ruby red", value: "ruby_red", color: "#9B111E" },
    { name: "Pearl white", value: "pearl_white", color: "#F0EAD6" },
];

const INTERIOR_COLORS = [
    { name: "Beige", value: "beige", color: "#E5D9BE" },
    { name: "Black", value: "black", color: "#101013" },
    { name: "Grey", value: "grey", color: "#828186" },
    { name: "Tan", value: "tan", color: "#D2B48C" },
    { name: "Brown", value: "brown", color: "#654321" },
    { name: "Charcoal", value: "charcoal", color: "#36454F" },
    { name: "Cream", value: "cream", color: "#FFFDD0" },
    { name: "Navy", value: "navy", color: "#000080" },
];

export default function VehicleColorOptions({
    formData,
    updateFormData,
    onNext,
    onBack,
}: Props) {
    const { theme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [exteriorColor, setExteriorColor] = useState(formData.exteriorColor || "");
    const [interiorColor, setInteriorColor] = useState(formData.interiorColor || "");
    const [packageOptions, setPackageOptions] = useState<string[]>(
        formData.packageOptions || []
    );

    useEffect(() => {
        setMounted(true);
    }, []);

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    const vehicleInfo = {
        year: "2018",
        make: "Hyundai",
        model: "Elantra",
    };

    const handleNext = () => {
        updateFormData({ exteriorColor, interiorColor, packageOptions });
        onNext();
    };

    const handleEdit = () => {
        onBack();
    };

    const togglePackage = (pkg: string) => {
        setPackageOptions((prev) =>
            prev.includes(pkg) ? prev.filter((p) => p !== pkg) : [...prev, pkg]
        );
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="flex flex-row justify-center items-start p-8 gap-10 w-full min-w-[1400px] mx-auto bg-white dark:bg-[#070708] rounded-xl">
                {/* Progress Sidebar */}
                <ProgressSidebar currentStep={4} vehicleInfo={vehicleInfo} onEdit={handleEdit} />

                {/* Main Form */}
                <div
                    className={`flex flex-col items-start p-8 gap-10 flex-1 max-w-[900px] border rounded-xl ${isDark ? "border-[#424242] bg-[#191919]" : "border-[#E2E2E2] bg-white"
                        }`}
                >
                    <div className="flex flex-col items-start gap-4 w-full">
                        {/* Heading */}
                        <h2
                            className={`font-bold text-[32px] leading-[44px] tracking-[-0.5px] ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            Color Option
                        </h2>

                        {/* Form Content */}
                        <div className="flex flex-col items-start gap-6 w-full">
                            {/* Exterior Color Section */}
                            <div className="flex flex-col items-start gap-3 w-full">
                                <label
                                    className={`font-medium text-lg leading-7 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                        }`}
                                >
                                    What color is your vehicle's exterior?
                                </label>

                                {/* Exterior Color Grid - Scrollable */}
                                <div className="w-full overflow-x-auto overflow-y-hidden scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200 dark:scrollbar-thumb-gray-600 dark:scrollbar-track-gray-800">
                                    <div className="flex flex-row items-start gap-5 pb-2">
                                        {EXTERIOR_COLORS.map((color) => {
                                            const isSelected = exteriorColor === color.value;
                                            return (
                                                <button
                                                    key={color.value}
                                                    onClick={() => setExteriorColor(color.value)}
                                                    className={`flex flex-col items-center gap-3 min-w-[140px] ${!isSelected ? "opacity-60" : ""
                                                        }`}
                                                >
                                                    {/* Fixed-size color box */}
                                                    <div
                                                        className={`w-[140px] h-20 rounded-lg flex-shrink-0 relative flex items-center justify-center ${isSelected ? "border-[3px] border-[#008CFF]" : ""
                                                            }`}
                                                        style={{ backgroundColor: color.color }}
                                                    >
                                                        {isSelected && (
                                                            <div className="absolute w-7 h-7">
                                                                <svg
                                                                    width="28"
                                                                    height="28"
                                                                    viewBox="0 0 28 28"
                                                                    fill="none"
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                >
                                                                    <circle cx="14" cy="14" r="14" fill="#008CFF" />
                                                                    <path
                                                                        d="M8 14L12.5 18.5L20 11"
                                                                        stroke="white"
                                                                        strokeWidth="2.5"
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                    />
                                                                </svg>
                                                            </div>
                                                        )}
                                                    </div>
                                                    {/* Text container remains same */}
                                                    <div className="w-[140px] h-12 flex items-center justify-center">
                                                        <span
                                                            className={`text-sm leading-5 tracking-[-0.1px] text-center break-words ${isSelected
                                                                    ? isDark
                                                                        ? "font-bold text-white"
                                                                        : "font-bold text-[#424242]"
                                                                    : isDark
                                                                        ? "font-normal text-[#EBEBF5]/60"
                                                                        : "font-normal text-[#737373]"
                                                                }`}
                                                        >
                                                            {color.name}
                                                        </span>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Interior Color Section */}
                            <div className="flex flex-col items-start gap-3 w-full">
                                <label
                                    className={`font-medium text-lg leading-7 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                        }`}
                                >
                                    What color is your vehicle's interior?
                                </label>

                                {/* Interior Color Grid - Scrollable */}
                                <div className="w-full overflow-x-auto overflow-y-hidden scrollbar-thin scrollbar-thumb-gray-400 scrollbar-track-gray-200 dark:scrollbar-thumb-gray-600 dark:scrollbar-track-gray-800">
                                    <div className="flex flex-row items-start gap-5 pb-2">
                                        {INTERIOR_COLORS.map((color) => {
                                            const isSelected = interiorColor === color.value;
                                            return (
                                                <button
                                                    key={color.value}
                                                    onClick={() => setInteriorColor(color.value)}
                                                    className={`flex flex-col items-center gap-3 min-w-[140px] ${!isSelected ? "opacity-60" : ""
                                                        }`}
                                                >
                                                    {/* Fixed-size color box */}
                                                    <div
                                                        className={`w-[140px] h-20 rounded-lg flex-shrink-0 relative flex items-center justify-center ${isSelected ? "border-[3px] border-[#008CFF]" : ""
                                                            }`}
                                                        style={{ backgroundColor: color.color }}
                                                    >
                                                        {isSelected && (
                                                            <div className="absolute w-7 h-7">
                                                                <svg
                                                                    width="28"
                                                                    height="28"
                                                                    viewBox="0 0 28 28"
                                                                    fill="none"
                                                                    xmlns="http://www.w3.org/2000/svg"
                                                                >
                                                                    <circle cx="14" cy="14" r="14" fill="#008CFF" />
                                                                    <path
                                                                        d="M8 14L12.5 18.5L20 11"
                                                                        stroke="white"
                                                                        strokeWidth="2.5"
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                    />
                                                                </svg>
                                                            </div>
                                                        )}
                                                    </div>
                                                    {/* Text container remains same */}
                                                    <div className="w-[140px] h-12 flex items-center justify-center">
                                                        <span
                                                            className={`text-sm leading-5 tracking-[-0.1px] text-center break-words ${isSelected
                                                                    ? isDark
                                                                        ? "font-bold text-white"
                                                                        : "font-bold text-[#424242]"
                                                                    : isDark
                                                                        ? "font-normal text-[#EBEBF5]/60"
                                                                        : "font-normal text-[#737373]"
                                                                }`}
                                                        >
                                                            {color.name}
                                                        </span>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            {/* Additional Features Section */}
                            <div className="flex flex-col items-start gap-1 w-full">
                                <label
                                    className={`font-medium text-lg leading-7 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                        }`}
                                >
                                    Does your car have any of these additional features?
                                </label>
                                <p className="font-bold text-lg leading-7 tracking-[-0.2px] text-[#B1B1B1]">
                                    Select all that apply
                                </p>
                            </div>

                            {/* Package Options */}
                            <div className="flex flex-col items-start gap-3 w-full">
                                <label
                                    className={`font-medium text-lg leading-7 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                        }`}
                                >
                                    Package
                                </label>

                                <label className="flex flex-row items-start gap-4 cursor-pointer">
                                    <div className="relative w-7 h-7 flex-shrink-0">
                                        <input
                                            type="checkbox"
                                            checked={packageOptions.includes("limited_ultimate_02")}
                                            onChange={() => togglePackage("limited_ultimate_02")}
                                            className="sr-only peer"
                                        />
                                        <div className="w-7 h-7 rounded-md border-2 border-[#B1B1B1] peer-checked:bg-[#008CFF] peer-checked:border-[#008CFF] transition-all flex items-center justify-center">
                                            {packageOptions.includes("limited_ultimate_02") && (
                                                <svg
                                                    width="14"
                                                    height="14"
                                                    viewBox="0 0 14 14"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                >
                                                    <path
                                                        d="M2 7L6 11L12 3"
                                                        stroke="white"
                                                        strokeWidth="2.5"
                                                        strokeLinecap="round"
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                            )}
                                        </div>
                                    </div>
                                    <span
                                        className={`font-medium text-lg leading-7 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                            }`}
                                    >
                                        Limited Ultimate Package 02
                                    </span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-row justify-center items-start gap-6 w-full">
                        <button
                            onClick={onBack}
                            className={`flex-1 flex justify-center items-center py-3 px-8 h-14 rounded-[30px] font-medium text-lg leading-7 tracking-[-0.2px] transition-all ${isDark
                                    ? "bg-[rgba(40,40,40,0.35)] border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/10"
                                    : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                                }`}
                        >
                            Back
                        </button>
                        <button
                            onClick={handleNext}
                            disabled={!exteriorColor || !interiorColor}
                            className={`flex-1 flex justify-center items-center py-3 px-8 h-14 rounded-[30px] font-medium text-lg leading-7 text-center tracking-[-0.2px] text-white transition-all ${isDark
                                    ? "bg-[#008CFF] hover:bg-[#0077DD] disabled:bg-[#636366] disabled:opacity-50"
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
