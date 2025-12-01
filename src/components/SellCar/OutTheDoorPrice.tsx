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

const baseBtn =
    "flex-1 flex justify-center items-center py-2 px-5 h-9 rounded-full font-medium text-sm transition-all";

export default function OutTheDoorPrice({
    formData,
    updateFormData,
    onNext,
    onBack,
    isDealerFlow = false,
    currentProgressStep = 7,
}: Props) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoadingPricing, setIsLoadingPricing] = useState(true);

    // Pricing data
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

    useEffect(() => {
        const fetchPricing = async () => {
            try {
                setIsLoadingPricing(true);
                const response = await fetch(
                    "/api/listings/dealer/calculate-pricing",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                        },
                        body: JSON.stringify(formData),
                    }
                );
                const data = await response.json();
                if (data.success) {
                    setRecommendedMin(data.pricing.listingPriceMin);
                    setRecommendedMax(data.pricing.listingPriceMax);
                    setSalesTaxRate(data.pricing.salesTaxRate);
                    setRegistrationFee(data.pricing.registrationFee);

                    if (!listingPrice) {
                        const midPrice = Math.round(
                            (data.pricing.listingPriceMin +
                                data.pricing.listingPriceMax) /
                            2
                        );
                        setListingPrice(midPrice.toString());
                    }
                    if (!otdPrice) {
                        setOtdPrice(data.pricing.otdPrice.toString());
                    }
                } else {
                    setRecommendedMin(basePrice * 0.9);
                    setRecommendedMax(basePrice * 1.1);
                }
            } catch (error) {
                setRecommendedMin(basePrice * 0.9);
                setRecommendedMax(basePrice * 1.1);
            } finally {
                setIsLoadingPricing(false);
            }
        };
        fetchPricing();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (listingPrice) {
            setOtdPrice(calculatedOtd.toString());
        }
    }, [listingPrice, salesTaxRate, registrationFee]);

    useEffect(() => {
        setMounted(true);
    }, []);

    const isDark = mounted && resolvedTheme === "dark";
    const isValid = listingPrice && otdPrice;

    const vehicleInfo = {
        year: formData.year || "2018",
        make: formData.make || "Hyundai",
        model: formData.model || "Elantra",
    };

    const handleSubmit = async () => {
        // Persist prices into formData for both flows
        updateFormData({
            listingPrice: listingPrice ? parseFloat(listingPrice) : undefined,
            otdPrice: otdPrice ? parseFloat(otdPrice) : undefined,
        });

        if (!isDealerFlow) {
            // 🔹 Private seller flow:
            // Do NOT create listing here; just move to next step (PricingPayment).
            // /api/listings/private/create will read listingPrice + otdPrice from formData.
            onNext();
            return;
        }

        // 🔹 Dealer flow: create listing immediately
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
                        listingPrice: listingPrice
                            ? parseFloat(listingPrice)
                            : undefined,
                        otdPrice: otdPrice
                            ? parseFloat(otdPrice)
                            : undefined,
                    },
                }),
            });
            const data = await response.json();

            if (data.success) {
                sessionStorage.removeItem("dealer_vehicle_form_data");
                window.location.href = `/dealer/listings`;
            } else {
                alert(`Failed to create listing: ${data.error}`);
            }
        } catch (error) {
            alert(
                "An error occurred while creating the listing. Please try again."
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    // Style shortcuts
    const cardBase = `w-full max-w-[700px] px-6 py-7 rounded-xl border transition-colors ${isDark ? "bg-[#191919] border-[#424242]" : "bg-white border-[#E2E2E2]"
        }`;

    const inputBase = `w-full px-4 py-3 rounded-md transition-all outline-none text-sm font-medium ${isDark
            ? "bg-[#232325] border-[#38383A] text-white placeholder:text-[#636366]"
            : "bg-[#F9FAFB] border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
        }`;

    const labelBase = `block font-medium text-sm ${isDark ? "text-[#B1B1B1]" : "text-[#B1B1B1]"
        } mb-1`;

    const valueText = isDark ? "text-white" : "text-[#060213]";

    return (
        <div className="min-h-screen flex items-start justify-center p-4 bg-[#F7F8FA] dark:bg-[#070708]">
            <div className="flex flex-row justify-start items-start gap-8 w-full max-w-[1400px] mx-auto">
                {/* Progress Sidebar */}
                <div className="w-[280px] flex-shrink-0">
                    <ProgressSidebar
                        currentStep={8}
                        vehicleInfo={vehicleInfo}
                        onEdit={onBack}
                        isDealerFlow={isDealerFlow}
                    />
                </div>

                {/* Main Section */}
                <div className="flex flex-col items-start gap-6 flex-1 min-w-0">
                    {/* Recommended Listing Price */}
                    <div className={cardBase}>
                        <div className={`font-bold text-sm mb-2 ${valueText}`}>
                            Recommended Listing Price
                        </div>
                        <label className={labelBase}>Price Range</label>
                        <input
                            type="text"
                            readOnly
                            className={inputBase + " cursor-not-allowed mb-2"}
                            value={
                                isLoadingPricing
                                    ? ""
                                    : `$${Math.round(
                                        recommendedMin
                                    ).toLocaleString()}-$${Math.round(
                                        recommendedMax
                                    ).toLocaleString()}`
                            }
                            placeholder="Loading..."
                        />
                    </div>

                    {/* OutTheDoor Price */}
                    <div className={cardBase}>
                        <div className="font-bold text-sm mb-2 text-[#060213] dark:text-white">
                            OutTheDoor Price
                        </div>
                        <p className="text-xs mb-2 text-[#737373] dark:text-[#B1B1B1]">
                            We estimate the OutTheDoor price based on local
                            taxes and registration costs.
                        </p>

                        <label className={labelBase}>Listing Price</label>
                        <input
                            type="number"
                            value={listingPrice}
                            onChange={(e) => setListingPrice(e.target.value)}
                            placeholder="Listing Price"
                            disabled={isLoadingPricing}
                            className={inputBase + " mb-2"}
                        />

                        <label className={labelBase}>
                            Out the door price
                        </label>
                        <input
                            type="number"
                            value={otdPrice}
                            onChange={(e) => setOtdPrice(e.target.value)}
                            placeholder="Out The Door Price"
                            disabled={isLoadingPricing}
                            className={inputBase}
                        />

                        <div className="flex flex-row justify-center gap-4 mt-5 w-full">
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
                                onClick={handleSubmit}
                                disabled={
                                    !isValid ||
                                    isSubmitting ||
                                    isLoadingPricing
                                }
                                className={`${baseBtn} text-white ${isValid &&
                                        !isSubmitting &&
                                        !isLoadingPricing
                                        ? isDark
                                            ? "bg-[#0A84FF] hover:bg-[#0077DD]"
                                            : "bg-[#008CFF] hover:bg-[#0077DD]"
                                        : isDark
                                            ? "bg-[#636366] cursor-not-allowed"
                                            : "bg-[#B1B1B1] cursor-not-allowed"
                                    }`}
                            >
                                {isDealerFlow
                                    ? isSubmitting
                                        ? "Publishing..."
                                        : "Publish"
                                    : "Next"}
                            </button>
                        </div>
                    </div>

                    {/* Price Breakdown */}
                    <div className={cardBase}>
                        <div>
                            <span
                                className={`font-medium text-sm ${valueText}`}
                            >
                                Vehicle Price
                            </span>
                            <div
                                className={`font-bold text-sm mt-2 ${valueText}`}
                            >
                                {basePrice
                                    ? `$${basePrice.toLocaleString()}`
                                    : "—"}
                            </div>
                        </div>

                        <div
                            className={`${isDark ? "bg-[#15181F]" : "bg-[#F2F9FF]"
                                } rounded-lg p-4 mt-2 mb-2`}
                        >
                            <span className="text-[#4c4b4b] dark:text-white text-sm font-medium">
                                Estimated OutTheDoor Price
                            </span>
                            <div
                                className={`text-md font-bold ${valueText}`}
                            >
                                {isLoadingPricing
                                    ? "—"
                                    : `$${Math.round(
                                        Number(otdPrice)
                                    ).toLocaleString()}`}
                            </div>
                            <span className="text-xs text-[#424242] dark:text-[#B1B1B1]">
                                This is estimated final price you will pay when
                                purchasing the vehicle.
                            </span>
                        </div>

                        <div
                            className={`${isDark ? "bg-[#15181F]" : "bg-[#F9FAFB]"
                                } rounded-lg p-4 mt-2`}
                        >
                            <div className="flex justify-between items font-bold text-md text-[#424242] dark:text-[#E2E2E2]">
                                <span>Taxes</span>
                                <span>
                                    {salesTax
                                        ? `$${salesTax.toLocaleString()}`
                                        : "—"}
                                </span>
                            </div>
                            <span className="text-xs text-[#424242] dark:text-[#B1B1B1]">
                                Includes state & local vehicle taxes
                            </span>
                        </div>

                        <div
                            className={`${isDark ? "bg-[#15181F]" : "bg-[#F9FAFB]"
                                } rounded-lg p-4 mt-2`}
                        >
                            <div className="flex justify-between font-bold text-md text-[#424242] dark:text-[#E2E2E2]">
                                <span>Registration Fees</span>
                                <span>
                                    {registrationFee
                                        ? `$${registrationFee.toLocaleString()}`
                                        : "—"}
                                </span>
                            </div>
                            <span className="text-xs text-[#424242] dark:text-[#B1B1B1]">
                                DMV / title / Documentation fees
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
