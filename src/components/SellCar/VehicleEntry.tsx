// components/SellCar/VehicleEntry.tsx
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
    const [showLimitModal, setShowLimitModal] = useState(false);
    const [isChecking, setIsChecking] = useState(false);

    // License Plate fields
    const [licensePlate, setLicensePlate] = useState(formData.licensePlate || "");
    const [licenseState, setLicenseState] = useState(formData.licenseState || "");

    // VIN fields
    const [vin, setVin] = useState(formData.vin || "");

    useEffect(() => {
        setMounted(true);
    }, []);

    const handleNext = async () => {
        
        // Check listing limit before proceeding (only for VIN tab)
        if (activeTab === "vin" && vin.length === 17 && formData.listingType !== "instant_offer") {
            setIsChecking(true);

            try {
                const response = await fetch("/api/listings/private/check-limit");
                const data = await response.json();

                if (data.success && !data.canAddListing) {
                    // Show modal if user has reached limit
                    setShowLimitModal(true);
                    setIsChecking(false);
                    return;
                }
            } catch (error) {
                console.error("Error checking listing limit:", error);
                // Continue anyway if check fails
            } finally {
                setIsChecking(false);
            }
        }

        // Original logic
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
        : vin.length === 17;

    return (
        <>
            <div className="flex items-center min-w-min justify-center p-4 mt-10">
                <div className="flex flex-col justify-start items-start p-10 sm:p-10 gap-8 w-full min-w-min max-w-[600px] rounded-xl bg-white dark:bg-[#070708] border border-border">
                    {/* Header */}
                    <div className="flex flex-col justify-center items-start gap-2 max-w-[600px]">
                        <h1
                            className={`font-bold text-[24px] leading-[32px] tracking-[-0.4px] ${isDark ? "text-white" : "text-[#2E2E2E]"
                                }`}
                        >
                            {formData.listingType === "instant_offer" ? "Get Instant Offer" : "List Your Car For Sale"}
                        </h1>
                        <p
                            className={`font-normal text-[16px] leading-[24px] tracking-[-0.2px] ${isDark ? "text-[#EBEBF5]/60" : "text-[#424242]"
                                }`}
                        >
                            The goal is to{" "}
                            {formData.listingType === "instant_offer"
                                ? "allow users to instantly receive a price offer for their car"
                                : "enable users to create a listing for their car, making it visible to potential buyers on the platform"}
                            .
                        </p>
                    </div>

                    {/* Form Content */}
                    <div className="flex flex-col items-start gap-5 w-full">
                        {/* <div className="flex flex-row justify-center items-start w-full h-[46px] relative">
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
                                {activeTab === "license" ? (
                                    <div
                                        className={`absolute bottom-0 left-0 right-0 h-[1px] ${isDark ? "bg-[#0A84FF]" : "bg-[#008CFF]"
                                            }`}
                                    />
                                ) : (
                                    <div
                                        className={`absolute bottom-0 left-0 right-0 h-[1px] ${isDark ? "bg-[#343435]" : "bg-[#e6e4e4]"
                                            }`}
                                    />
                                )}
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
                                {activeTab === "vin" ? (
                                    <div
                                        className={`absolute bottom-0 left-0 right-0 h-[2px] ${isDark ? "bg-[#0A84FF]" : "bg-[#008CFF]"
                                            }`}
                                    />
                                ) : (
                                    <div
                                        className={`absolute bottom-0 left-0 right-0 h-[1px] ${isDark ? "bg-[#343435]" : "bg-[#e6e4e4]"
                                            }`}
                                    />
                                )}
                            </button>
                        </div> */}

                        {/* Form Fields - License Plate Tab */}
                        {activeTab === "license" && (
                            <div className="flex flex-col items-start gap-4 w-full">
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
                            </div>
                        )}

                        {/* Form Fields - VIN Tab */}
                        {activeTab === "vin" && (
                            <div className="flex flex-col items-start gap-4 w-full mb-0">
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
                            </div>
                        )}

                        {/* <a
                            href="#"
                            className="text-[14px] font-bold text-[#008CFF] underline"
                        >
                            Where is my VIN code?
                        </a> */}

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
                                disabled={!isValid || isChecking}
                                className={`flex-1 flex justify-center items-center py-2.5 px-6 h-11 rounded-[30px] font-medium text-sm leading-5 text-center tracking-[-0.2px] text-white transition-all ${isDark
                                        ? "bg-[#0A84FF] hover:bg-[#0077DD] disabled:bg-[#636366] disabled:opacity-50"
                                        : "bg-[#008CFF] hover:bg-[#0077DD] disabled:bg-[#B1B1B1] disabled:opacity-50"
                                    } disabled:cursor-not-allowed`}
                            >
                                {isChecking ? "Checking..." : "Next"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Listing Limit Modal */}
            {showLimitModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
                    <div
                        className={`w-full max-w-md rounded-xl p-6 shadow-xl ${isDark ? "bg-[#1C1C1E] border border-[#38383A]" : "bg-white"
                            }`}
                    >
                        <div className="flex flex-col gap-4">
                            {/* Icon */}
                            <div className="flex justify-center">
                                <div
                                    className={`w-16 h-16 rounded-full flex items-center justify-center ${isDark ? "bg-[#0A84FF]/20" : "bg-[#008CFF]/10"
                                        }`}
                                >
                                    <svg
                                        width="32"
                                        height="32"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M12 9V11M12 15H12.01M5.07183 19H18.9282C20.4678 19 21.4301 17.3333 20.6603 16L13.7321 4C12.9623 2.66667 11.0377 2.66667 10.2679 4L3.33975 16C2.56995 17.3333 3.53223 19 5.07183 19Z"
                                            stroke={isDark ? "#0A84FF" : "#008CFF"}
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                            </div>

                            {/* Title */}
                            <h3
                                className={`text-center font-bold text-xl leading-7 ${isDark ? "text-white" : "text-[#2E2E2E]"
                                    }`}
                            >
                                Listing Limit Reached
                            </h3>

                            {/* Message */}
                            <p
                                className={`min-w-full text-center font-normal text-sm leading-5 ${isDark ? "text-[#8E8E93]" : "text-[#424242]"
                                    }`}
                            >
                                You've already added 3 listings. Upgrade to a Commercial Dealer account to list unlimited vehicles and access more features.
                            </p>

                            {/* Buttons */}
                            <div className="flex flex-col gap-3 mt-2">
                                <button
                                    onClick={() => {
                                        window.location.href = "/auth/signup";
                                    }}
                                    className={`w-full py-3 px-6 rounded-[30px] font-medium text-sm leading-5 text-white transition-all ${isDark
                                            ? "bg-[#0A84FF] hover:bg-[#0077DD]"
                                            : "bg-[#008CFF] hover:bg-[#0077DD]"
                                        }`}
                                >
                                    Upgrade to Commercial Dealer
                                </button>
                                <button
                                    onClick={() => setShowLimitModal(false)}
                                    className={`w-full py-3 px-6 rounded-[30px] font-medium text-sm leading-5 transition-all ${isDark
                                            ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                            : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                                        }`}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
