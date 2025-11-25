// components/SellCar/OutTheDoorPrice.tsx
"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { VehicleFormData } from "@/app/(site)/dealer/listings/add/page";
import ProgressSidebar from "./ProgressSidebar";

type Props = {
    formData: VehicleFormData;
    updateFormData: (data: Partial<VehicleFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    isFirstStep: boolean;
    isLastStep: boolean;
    isDealerFlow?: boolean;
    currentProgressStep?: number;
};

export default function OutTheDoorPrice({
    formData,
    updateFormData,
    onBack,
    isDealerFlow = false,
    currentProgressStep = 7,
}: Props) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoadingPricing, setIsLoadingPricing] = useState(true);

    // Pricing data from AI
    const [recommendedMin, setRecommendedMin] = useState(0);
    const [recommendedMax, setRecommendedMax] = useState(0);
    const [salesTaxRate, setSalesTaxRate] = useState(0.0725);
    const [registrationFee, setRegistrationFee] = useState(450);

    // Local state for form inputs
    const [listingPrice, setListingPrice] = useState(
        formData.listingPrice?.toString() || ""
    );
    const [otdPrice, setOtdPrice] = useState(
        formData.otdPrice?.toString() || ""
    );

    // Calculate taxes and fees based on listing price
    const basePrice = listingPrice ? parseFloat(listingPrice) : 0;
    const salesTax = Math.round(basePrice * salesTaxRate);
    const calculatedOtd = basePrice + salesTax + registrationFee;

    // Fetch AI-generated pricing on component mount
    useEffect(() => {
        const fetchPricing = async () => {
            try {
                setIsLoadingPricing(true);

                const response = await fetch("/api/listings/dealer/calculate-pricing", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify(formData),
                });

                const data = await response.json();

                if (data.success) {
                    setRecommendedMin(data.pricing.listingPriceMin);
                    setRecommendedMax(data.pricing.listingPriceMax);
                    setSalesTaxRate(data.pricing.salesTaxRate);
                    setRegistrationFee(data.pricing.registrationFee);

                    if (!listingPrice) {
                        const midPrice = Math.round((data.pricing.listingPriceMin + data.pricing.listingPriceMax) / 2);
                        setListingPrice(midPrice.toString());
                    }

                    if (!otdPrice) {
                        setOtdPrice(data.pricing.otdPrice.toString());
                    }

                    console.log("AI Pricing:", data.pricing);
                    console.log("Justification:", data.pricing.justification);
                } else {
                    console.error("Error fetching pricing:", data.error);
                    setRecommendedMin(basePrice * 0.9);
                    setRecommendedMax(basePrice * 1.1);
                }
            } catch (error) {
                console.error("Error fetching pricing:", error);
                setRecommendedMin(basePrice * 0.9);
                setRecommendedMax(basePrice * 1.1);
            } finally {
                setIsLoadingPricing(false);
            }
        };

        fetchPricing();
    }, []);

    // Update OTD price when listing price changes
    useEffect(() => {
        if (listingPrice) {
            setOtdPrice(calculatedOtd.toString());
        }
    }, [listingPrice, salesTaxRate, registrationFee]);

    useEffect(() => {
        setMounted(true);
    }, []);

    const isDark = mounted && resolvedTheme === "dark";

    const vehicleInfo = {
        year: formData.year || "2018",
        make: formData.make || "Hyundai",
        model: formData.model || "Elantra",
    };

    const handleSubmit = async () => {
        updateFormData({
            listingPrice: listingPrice ? parseFloat(listingPrice) : undefined,
            otdPrice: otdPrice ? parseFloat(otdPrice) : undefined,
        });

        try {
            setIsSubmitting(true);

            const response = await fetch("/api/listings/dealer/create", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    formData: {
                        ...formData,
                        listingPrice: listingPrice ? parseFloat(listingPrice) : undefined,
                        otdPrice: otdPrice ? parseFloat(otdPrice) : undefined,
                    },
                }),
            });

            const data = await response.json();

            if (data.success) {
                sessionStorage.removeItem("dealer_vehicle_form_data");
                window.location.href = `/dealer/listings`;
            } else {
                console.error("Error creating listing:", data.error);
                alert(`Failed to create listing: ${data.error}`);
            }
        } catch (error) {
            console.error("Error submitting listing:", error);
            alert("An error occurred while creating the listing. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const isValid = listingPrice && otdPrice;

    const inputClass = `w-full px-4 py-2 rounded-md transition-all ${isDark
            ? "bg-[#1C1C1E] border border-[#38383A] focus-within:border-[#0A84FF]"
            : "bg-[#F9FAFB] border border-[#E2E2E2] focus-within:border-[#008CFF]"
        }`;

    const inputFieldClass = `w-full font-normal text-sm leading-5 tracking-tight bg-transparent border-none outline-none disabled:opacity-50 ${isDark
            ? "text-white placeholder:text-[#636366]"
            : "text-[#424242] placeholder:text-[#B1B1B1]"
        }`;

    const labelClass = `font-medium text-sm leading-5 tracking-tight ${isDark ? "text-white" : "text-[#B1B1B1]"
        }`;

    const baseBtn = "flex-1 flex justify-center items-center py-2 px-5 h-9 rounded-full font-medium text-sm transition-all";

    return (
        <div className="min-h-screen flex items-start justify-center p-4">
            <div className="flex flex-row justify-start items-start p-5 gap-6 w-full bg-transparent max-w-[1400px]">
                {/* Progress Sidebar */}
                <div className="w-[280px] flex-shrink-0">
                    <ProgressSidebar
                        currentStep={currentProgressStep}
                        vehicleInfo={vehicleInfo}
                        onEdit={onBack}
                        isDealerFlow={isDealerFlow}
                    />
                </div>

                {/* Main Form */}
                <div
                    className={`flex flex-col justify-center items-start p-6 gap-5 flex-1 min-w-0 border rounded-xl ${isDark ? "border-[#424242] bg-[#191919]" : "border-[#E8E8E8] bg-white"
                        }`}
                >
                    {/* Title */}
                    <h3
                        className={`font-bold text-xl leading-7 tracking-tight ${isDark ? "text-white" : "text-[#060213]"
                            }`}
                    >
                        Set Price
                    </h3>

                    {/* Recommended Price Label */}
                    <div className="w-full">
                        {isLoadingPricing ? (
                            <div className="flex items-center gap-2">
                                <div className="w-4 h-4 border-2 border-t-transparent border-blue-500 rounded-full animate-spin"></div>
                                <p
                                    className={`font-medium text-xs leading-4 tracking-tight ${isDark ? "text-[#8E8E93]" : "text-[#737373]"
                                        }`}
                                >
                                    Calculating recommended pricing...
                                </p>
                            </div>
                        ) : (
                            <p
                                className={`font-medium text-xs leading-4 tracking-tight ${isDark ? "text-[#8E8E93]" : "text-[#737373]"
                                    }`}
                            >
                                Recommended Listing Price: ${Math.round(recommendedMin).toLocaleString()} - $
                                {Math.round(recommendedMax).toLocaleString()}
                            </p>
                        )}
                    </div>

                    {/* Listing Price Input */}
                    <div className="flex flex-col items-start gap-2 w-full">
                        <label className={labelClass}>Listing Price</label>
                        <div className={inputClass}>
                            <input
                                type="number"
                                value={listingPrice}
                                onChange={(e) => setListingPrice(e.target.value)}
                                placeholder="$3000"
                                disabled={isLoadingPricing}
                                className={inputFieldClass}
                            />
                        </div>
                    </div>

                    {/* Out the Door Price Input */}
                    <div className="flex flex-col items-start gap-2 w-full">
                        <label className={labelClass}>Out the door price</label>
                        <div className={inputClass}>
                            <input
                                type="number"
                                value={otdPrice}
                                onChange={(e) => setOtdPrice(e.target.value)}
                                placeholder="$30,640"
                                disabled={isLoadingPricing}
                                className={inputFieldClass}
                            />
                        </div>
                        <p
                            className={`font-normal text-xs leading-4 tracking-tight ${isDark ? "text-[#636366]" : "text-[#737373]"
                                }`}
                        >
                            We estimate the OutTheDoor price based on local taxes and registration costs
                        </p>

                        {/* Tax and Fee Breakdown */}
                        {listingPrice && !isLoadingPricing && (
                            <div className="w-full mt-2 space-y-2">
                                {/* Sales Tax */}
                                <div
                                    className={`flex justify-between items-center py-2 px-3 rounded-lg ${isDark ? "bg-[#1C1C1E]" : "bg-[#F9FAFB]"
                                        }`}
                                >
                                    <span
                                        className={`font-normal text-xs leading-4 tracking-tight ${isDark ? "text-[#8E8E93]" : "text-[#737373]"
                                            }`}
                                    >
                                        Sales Tax ({(salesTaxRate * 100).toFixed(2)}%)
                                    </span>
                                    <span
                                        className={`font-medium text-xs leading-4 tracking-tight ${isDark ? "text-white" : "text-[#424242]"
                                            }`}
                                    >
                                        ${salesTax.toLocaleString()}
                                    </span>
                                </div>

                                {/* Registration Fee */}
                                <div
                                    className={`flex justify-between items-center py-2 px-3 rounded-lg ${isDark ? "bg-[#1C1C1E]" : "bg-[#F9FAFB]"
                                        }`}
                                >
                                    <span
                                        className={`font-normal text-xs leading-4 tracking-tight ${isDark ? "text-[#8E8E93]" : "text-[#737373]"
                                            }`}
                                    >
                                        Registration Fee
                                    </span>
                                    <span
                                        className={`font-medium text-xs leading-4 tracking-tight ${isDark ? "text-white" : "text-[#424242]"
                                            }`}
                                    >
                                        ${registrationFee.toLocaleString()}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-row justify-center items-start gap-4 w-full">
                        <button
                            onClick={onBack}
                            disabled={isSubmitting}
                            className={`${baseBtn} ${isDark
                                    ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10 disabled:opacity-50"
                                    : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5 disabled:opacity-50"
                                } disabled:cursor-not-allowed`}
                        >
                            Back
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={!isValid || isSubmitting || isLoadingPricing}
                            className={`${baseBtn} text-white ${isValid && !isSubmitting && !isLoadingPricing
                                    ? isDark
                                        ? "bg-[#0A84FF] hover:bg-[#0077DD]"
                                        : "bg-[#008CFF] hover:bg-[#0077DD]"
                                    : isDark
                                        ? "bg-[#636366] cursor-not-allowed"
                                        : "bg-[#B1B1B1] cursor-not-allowed"
                                }`}
                        >
                            {isSubmitting ? "Publishing..." : "Publish Listing"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
