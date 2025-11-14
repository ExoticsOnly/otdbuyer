// components/ChooseListingType.tsx
"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { VehicleFormData } from "@/app/(site)/sell-your-car/page";

type Props = {
    formData: VehicleFormData;
    updateFormData: (data: Partial<VehicleFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    isFirstStep: boolean;
    isLastStep: boolean;
};

export default function ChooseListingType({
    formData,
    updateFormData,
    onNext,
}: Props) {
    const { theme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    // Ensure component is mounted to avoid hydration issues
    useEffect(() => {
        setMounted(true);
    }, []);

    const handleSelect = (type: "instant_offer" | "list_for_sale") => {
        updateFormData({ listingType: type });
    };

    const handleNext = () => {
        if (formData.listingType) {
            onNext();
        }
    };

    // Get current theme (system, light, or dark)
    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    return (
        <div className="mt-20 flex flex-col justify-center items-center p-6 sm:p-8 md:py-6 md:px-8 gap-10 w-full max-w-[606px] mx-auto rounded-xl bg-white dark:bg-[#070708] border border-border">
            {/* Get Instant Offer Option */}
            <label
                htmlFor="instant_offer"
                className={`flex flex-col justify-center items-start p-8 gap-4 w-full border rounded-xl cursor-pointer transition-all ${formData.listingType === "instant_offer"
                        ? isDark
                            ? "bg-[#1C3A52] border-[#0A84FF]"
                            : "bg-[rgba(0,140,255,0.15)] border-[#008CFF]"
                        : isDark
                            ? "bg-[#1C1C1E] border-[#38383A] hover:border-[#0A84FF]"
                            : "bg-white border-[#E2E2E2] hover:border-[#008CFF]"
                    }`}
            >
                <div className="flex flex-row items-center gap-4 w-full">
                    {/* Custom Radio Button */}
                    <div className="relative flex-shrink-0">
                        <input
                            type="radio"
                            id="instant_offer"
                            name="listing_type"
                            value="instant_offer"
                            checked={formData.listingType === "instant_offer"}
                            onChange={() => handleSelect("instant_offer")}
                            className="peer sr-only"
                        />
                        <div
                            className={`w-6 h-6 rounded-full border transition-all ${formData.listingType === "instant_offer"
                                    ? isDark
                                        ? "border-[5px] border-[#0A84FF] bg-transparent"
                                        : "border-[5px] border-[#008CFF] bg-white"
                                    : isDark
                                        ? "border border-[#636366] bg-transparent"
                                        : "border border-[#D1D5DB] bg-white"
                                }`}
                        />
                    </div>

                    {/* Icon */}
                    <div className="flex-shrink-0 mx-2">
                        <img
                            src={
                                isDark
                                    ? "/assets/sellCar/moneyOnHand/dark.svg"
                                    : "/assets/sellCar/moneyOnHand/light.svg"
                            }
                            alt="Get Instant Offer"
                            width={56}
                            height={56}
                        />
                    </div>

                    {/* Content */}
                    <div className="flex flex-col items-start gap-2 flex-1 min-w-0">
                        <h3
                            className={`font-bold text-[19px] leading-[30px] tracking-[-0.3px] ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            Get Instant Offer
                        </h3>
                        <p
                            className={`font-normal text-[18px] leading-[28px] tracking-[-0.3px] ${isDark ? "text-[#EBEBF5]/60" : "text-[#424242]"
                                }`}
                        >
                            The goal is to allow users to instantly receive a price offer
                            for their car by providing the necessary details.
                        </p>
                    </div>
                </div>
            </label>

            {/* List Your Car For Sale Option */}
            <label
                htmlFor="list_for_sale"
                className={`flex flex-col justify-center items-start p-6 gap-3 w-full border rounded-xl cursor-pointer transition-all ${formData.listingType === "list_for_sale"
                        ? isDark
                            ? "bg-[#1C3A52] border-[#0A84FF]"
                            : "bg-[rgba(0,140,255,0.15)] border-[#008CFF]"
                        : isDark
                            ? "bg-[#1C1C1E] border-[#38383A] hover:border-[#0A84FF]"
                            : "bg-white border-[#E2E2E2] hover:border-[#008CFF]"
                    }`}
            >
                <div className="flex flex-row items-center gap-4 w-full">
                    {/* Custom Radio Button */}
                    <div className="relative flex-shrink-0">
                        <input
                            type="radio"
                            id="list_for_sale"
                            name="listing_type"
                            value="list_for_sale"
                            checked={formData.listingType === "list_for_sale"}
                            onChange={() => handleSelect("list_for_sale")}
                            className="peer sr-only"
                        />
                        <div
                            className={`w-6 h-6 rounded-full border transition-all ${formData.listingType === "list_for_sale"
                                    ? isDark
                                        ? "border-[5px] border-[#0A84FF] bg-transparent"
                                        : "border-[5px] border-[#008CFF] bg-white"
                                    : isDark
                                        ? "border border-[#636366] bg-transparent"
                                        : "border border-[#D1D5DB] bg-white"
                                }`}
                        />
                    </div>

                    {/* Icon */}
                    <div className="flex-shrink-0 mx-2">
                        <img
                            src={
                                isDark
                                    ? "/assets/sellCar/listYourCar/dark.svg"
                                    : "/assets/sellCar/listYourCar/light.svg"
                            }
                            alt="List Your Car For Sale"
                            width={56}
                            height={56}
                        />
                    </div>

                    {/* Content */}
                    <div className="flex flex-col items-start gap-2 flex-1 min-w-0">
                        <h3
                            className={`font-bold text-[19px] leading-[30px] tracking-[-0.3px] ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            List Your Car For Sale
                        </h3>
                        <p
                            className={`font-normal text-[18px] leading-[28px] tracking-[-0.3px] ${isDark ? "text-[#EBEBF5]/60" : "text-[#424242]"
                                }`}
                        >
                            The goal is to enable users to create a listing for their car,
                            making it visible to potential buyers on the platform.
                        </p>
                    </div>
                </div>
            </label>

            {/* Next Button */}
            <button
                onClick={handleNext}
                disabled={!formData.listingType}
                className={`flex flex-row justify-center items-center py-3 px-7 gap-2.5 w-full h-12 rounded-[30px] disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-base leading-6 text-center tracking-[-0.2px] ${isDark
                        ? "bg-[#0A84FF] hover:bg-[#0077DD] text-white"
                        : "bg-[#008CFF] hover:bg-[#0077DD] text-white"
                    }`}
            >
                Next
            </button>
        </div>
    );
}
