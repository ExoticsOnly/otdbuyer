// components/VehicleHistory.tsx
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

export default function VehicleHistory({
    formData,
    updateFormData,
    onNext,
    onBack,
    isDealerFlow = false
}: Props) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    const [titleType, setTitleType] = useState(formData.titleType || "Clean");
    const [isOwnedOutright, setIsOwnedOutright] = useState(
        formData.isOwnedOutright ?? false
    );
    const [ownershipType, setOwnershipType] = useState(
        formData.ownershipType || "Loan"
    );
    const [amountOwed, setAmountOwed] = useState(formData.amountOwed || "");
    const [hasAccident, setHasAccident] = useState(
        formData.hasAccident ?? false
    );
    const [isStolen, setIsStolen] = useState(formData.isStolen ?? false);

    useEffect(() => {
        setMounted(true);
    }, []);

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
        updateFormData({
            titleType,
            isOwnedOutright,
            ownershipType,
            amountOwed,
            hasAccident,
            isStolen,
        });
        onNext();
    };

    const selectClass = `w-full px-4 py-2 rounded-md font-normal text-sm leading-5 tracking-tight appearance-none ${isDark
            ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
            : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
        }`;

    const selectStyle = {
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 16px center",
    };

    const labelClass = `font-medium text-sm leading-5 tracking-tight ${isDark ? "text-white" : "text-[#424242]"
        }`;

    const baseBtn = "flex-1 flex justify-center items-center py-2 px-5 h-9 rounded-full font-medium text-sm transition-all";

    return (
        <div className="min-h-screen flex items-start justify-center">
            <div className="flex flex-row justify-start items-start p-5 gap-6 w-full bg-white dark:bg-[#070708] rounded-xl max-w-[1400px]">
                {/* Progress Sidebar */}
                <div className="w-[280px] flex-shrink-0">
                    <ProgressSidebar currentStep={3} vehicleInfo={vehicleInfo} onEdit={onBack} isDealerFlow={isDealerFlow} />
                </div>

                {/* Main Form - Wider to fit single-line text */}
                <div
                    className={`flex flex-col items-start p-6 gap-6 flex-1 min-w-[500px] border rounded-xl ${isDark ? "border-[#424242] bg-[#191919]" : "border-[#E2E2E2] bg-white"
                        }`}
                >
                    <div className="flex flex-col items-start gap-5 w-full">
                        {/* Heading */}
                        <h2
                            className={`font-bold text-xl leading-7 tracking-tight ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            Vehicle History
                        </h2>

                        {/* Form Content */}
                        <div className="flex flex-col items-start gap-5 w-full">
                            {/* Title Type */}
                            <div className="flex flex-col items-start gap-2 w-full">
                                <label className={labelClass}>
                                    What type of title does the vehicle have?
                                </label>
                                <select
                                    value={titleType}
                                    onChange={(e) => setTitleType(e.target.value)}
                                    className={selectClass}
                                    style={selectStyle}
                                >
                                    <option value="Clean">Clean</option>
                                    <option value="Salvage">Salvage</option>
                                    <option value="Rebuilt">Rebuilt</option>
                                </select>
                            </div>

                            {/* Conditional Section */}
                            <div className="flex flex-col items-start gap-4 w-full">
                                {/* Is Owned Outright */}
                                <div className="flex flex-col items-start gap-2 w-full">
                                    <label className={labelClass}>
                                        Is the vehicle owned outright?
                                    </label>
                                    <select
                                        value={isOwnedOutright ? "Yes" : "No"}
                                        onChange={(e) => setIsOwnedOutright(e.target.value === "Yes")}
                                        className={selectClass}
                                        style={selectStyle}
                                    >
                                        <option value="No">No</option>
                                        <option value="Yes">Yes</option>
                                    </select>
                                </div>

                                {/* Nested Section with Border */}
                                {!isOwnedOutright && (
                                    <div
                                        className={`flex flex-col items-start gap-4 w-full pl-6 pb-3 border-l-2 ${isDark ? "border-[#38383A]" : "border-[#E2E2E2]"
                                            }`}
                                    >
                                        {/* Ownership Type */}
                                        <div className="flex flex-col items-start gap-2 w-full">
                                            <label className={labelClass}>
                                                What best describes the vehicle&apos;s ownership?
                                            </label>
                                            <select
                                                value={ownershipType}
                                                onChange={(e) => setOwnershipType(e.target.value)}
                                                className={selectClass}
                                                style={selectStyle}
                                            >
                                                <option value="Loan">Loan</option>
                                                <option value="Lease">Lease</option>
                                            </select>
                                        </div>

                                        {/* Amount Owed */}
                                        <div className="flex flex-col items-start gap-2 w-full">
                                            <label className={labelClass}>Amount owed</label>
                                            <input
                                                type="text"
                                                value={amountOwed}
                                                onChange={(e) => setAmountOwed(e.target.value)}
                                                placeholder="$12,000"
                                                className={`w-full px-4 py-2 rounded-md font-normal text-sm leading-5 tracking-tight ${isDark
                                                        ? "bg-[#1C1C1E] text-white placeholder:text-[#636366] border border-[#38383A] focus:border-[#0A84FF] focus:outline-none"
                                                        : "bg-[#F9FAFB] text-[#424242] placeholder:text-[#737373] border border-[#E2E2E2] focus:border-[#008CFF] focus:outline-none"
                                                    }`}
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Has Accident */}
                            <div className="flex flex-col items-start gap-2 w-full">
                                <label className={labelClass}>
                                    Has the vehicle ever been in an accident?
                                </label>
                                <select
                                    value={hasAccident ? "Yes" : "No"}
                                    onChange={(e) => setHasAccident(e.target.value === "Yes")}
                                    className={selectClass}
                                    style={selectStyle}
                                >
                                    <option value="No">No</option>
                                    <option value="Yes">Yes</option>
                                </select>
                            </div>

                            {/* Is Stolen */}
                            <div className="flex flex-col items-start gap-2 w-full">
                                <label className={labelClass}>
                                    Has the vehicle ever been reported as stolen?
                                </label>
                                <select
                                    value={isStolen ? "Yes" : "No"}
                                    onChange={(e) => setIsStolen(e.target.value === "Yes")}
                                    className={selectClass}
                                    style={selectStyle}
                                >
                                    <option value="No">No</option>
                                    <option value="Yes">Yes</option>
                                </select>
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
                            className={`${baseBtn} text-white ${isDark ? "bg-[#0A84FF] hover:bg-[#0077DD]" : "bg-[#008CFF] hover:bg-[#0077DD]"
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
