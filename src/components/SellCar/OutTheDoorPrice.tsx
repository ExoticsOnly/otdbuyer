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
    "flex justify-center items-center py-3 px-6 h-12 rounded-[30px] font-medium text-sm leading-5 tracking-[-0.2px] transition-colors";

export default function OutTheDoorPrice({
    formData,
    updateFormData,
    onNext,
    onBack,
    isDealerFlow = false,
    currentProgressStep = 8,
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

    // Derived values
    const basePrice = listingPrice ? parseFloat(listingPrice) : 0;
    const salesTax = Math.round(basePrice * salesTaxRate);
    const calculatedOtd = basePrice + salesTax + registrationFee;

    const fetchPricingOnce = async () => {
        try {
            setIsLoadingPricing(true);
            const response = await fetch("/api/listings/dealer/calculate-pricing", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData),
            });
            const data = await response.json();

            if (data.success) {
                const p = data.pricing;
                setRecommendedMin(p.listingPriceMin);
                setRecommendedMax(p.listingPriceMax);
                setSalesTaxRate(p.salesTaxRate);
                setRegistrationFee(p.registrationFee);

                if (!listingPrice) {
                    const mid = Math.round(
                        (p.listingPriceMin + p.listingPriceMax) / 2
                    );
                    setListingPrice(mid.toString());
                }
                setOtdPrice(p.otdPrice.toString());
            }
        } finally {
            setIsLoadingPricing(false);
        }
    };

    useEffect(() => {
        fetchPricingOnce();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (listingPrice) setOtdPrice(calculatedOtd.toString());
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
        updateFormData({
            listingPrice: listingPrice ? parseFloat(listingPrice) : undefined,
            otdPrice: otdPrice ? parseFloat(otdPrice) : undefined,
        });

        if (!isDealerFlow) {
            onNext();
            return;
        }

        try {
            setIsSubmitting(true);
            const response = await fetch("/api/listings/dealer/create", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    formData: {
                        ...formData,
                        listingPrice: listingPrice
                            ? parseFloat(listingPrice)
                            : undefined,
                        otdPrice: otdPrice ? parseFloat(otdPrice) : undefined,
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
        } catch {
            alert("An error occurred while creating the listing. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    // Figma-like helpers + dark mode
    const cardOuter = `
    w-[701px] rounded-[12px] flex flex-col justify-center items-start px-6 py-6
    bg-white border border-[#E8E8E8]
    dark:bg-[#191919] dark:border-[#424242]
  `;

    const labelSm = `
    font-medium text-xs leading-[18px] tracking-[-0.1px]
    text-[#060213] dark:text-[#E5E5EA]
  `;

    const labelMdMuted = `
    font-medium text-sm leading-5 tracking-[-0.2px]
    text-[#B1B1B1] dark:text-[#8E8E93]
  `;

    const mutedText = `
    text-xs leading-[18px] tracking-[-0.1px]
    text-[#737373] dark:text-[#B1B1B1]
  `;

    const inputFilled = `
    w-full box-border flex items-center px-[22px] py-3 h-12 rounded-[8px]
    bg-[#F9FAFB] border border-[#E2E2E2] text-sm text-[#424242] placeholder:text-[#B1B1B1]
    dark:bg-[#1C1C1E] dark:border-[#3A3A3C] dark:text-white dark:placeholder:text-[#636366]
    outline-none
  `;

    const inputPlain = `
    w-full box-border flex items-center px-[22px] py-3 h-[46px] rounded-[8px]
    bg-[#F9FAFB] border border-[#E2E2E2] text-sm text-[#424242] placeholder:text-[#B1B1B1]
    dark:bg-[#1C1C1E] dark:border-[#3A3A3C] dark:text-white dark:placeholder:text-[#636366]
    outline-none
  `;

    return (
        <div className="min-h-screen flex items-start justify-center p-4 bg-[#F7F8FA] dark:bg-[#070708] min-w-max">
            <div className="flex flex-row justify-start items-start gap-8 w-full max-w-[1400px] mx-auto">
                {/* Sidebar */}
                <div className="w-[280px] flex-shrink-0">
                    <ProgressSidebar
                        currentStep={currentProgressStep}
                        vehicleInfo={vehicleInfo}
                        onEdit={onBack}
                        isDealerFlow={isDealerFlow}
                    />
                </div>

                {/* Main column from Figma */}
                <div className="flex flex-col justify-center items-start gap-6 w-[701px]">
                    {/* Recommended Listing Price card */}
                    <div className={cardOuter + " h-[182px] gap-6"}>
                        <div className="text-[18px] leading-[28px] font-medium tracking-[-0.2px] text-[#060213] dark:text-white">
                            Recommended Listing Price
                        </div>

                        <div className="flex flex-col gap-[5px] w-full">
                            <span className={labelMdMuted}>Listing price</span>
                            <div className="flex flex-col gap-[10px] w-full">
                                <input
                                    type="text"
                                    readOnly
                                    className={inputFilled}
                                    value={
                                        isLoadingPricing
                                            ? ""
                                            : `$${Math.round(
                                                recommendedMin
                                            ).toLocaleString()}-$${Math.round(
                                                recommendedMax
                                            ).toLocaleString()}`
                                    }
                                    placeholder="$3000-$5000"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Vehicle price card (no button now) */}
                    <div className={cardOuter + " h-[164px] gap-6"}>
                        <div className="flex flex-col gap-1">
                            <span className={labelSm}>Vehicle Price</span>
                            <span className={mutedText}>
                                We estimate the OutTheDoor price based on local taxes and
                                registration costs.
                            </span>
                        </div>

                        <div className="flex flex-col gap-[5px] w-full">
                            <input
                                type="number"
                                value={listingPrice}
                                onChange={(e) => setListingPrice(e.target.value)}
                                disabled={isLoadingPricing}
                                placeholder="$3000"
                                className={inputPlain}
                            />
                        </div>
                    </div>

                    {/* Estimated OTD + breakdown card */}
                    <div className={cardOuter + " h-[360px] gap-4"}>
                        {/* Estimated OTD strip */}
                        <div className="w-full flex flex-col gap-[10px]">
                            <div className="flex flex-col justify-center items-start px-[22px] py-3 gap-[10px] w-full h-[116px] bg-[#F2F9FF] dark:bg-[#15181F] rounded-[8px]">
                                <span className="text-[16px] font-medium text-[#B1B1B1] dark:text-[#E5E5EA] leading-6 tracking-[-0.2px]">
                                    Estimated OutTheDoor Price
                                </span>
                                <span className="text-[20px] font-bold text-[#424242] dark:text-white leading-6 tracking-[-0.16px]">
                                    {isLoadingPricing || !otdPrice
                                        ? "$30,000-$50,000"
                                        : `$${Math.round(
                                            Number(otdPrice)
                                        ).toLocaleString()}`}
                                </span>
                                <span className="text-[16px] text-[#424242] dark:text-[#D1D1D6] leading-6 tracking-[-0.16px]">
                                    This is estimated final price you will pay when purchasing the
                                    vehicle.
                                </span>
                            </div>
                        </div>

                        {/* Taxes */}
                        <div className="w-full flex flex-col gap-[10px]">
                            <div className="w-full h-[82px] box-border flex flex-row justify-between items-center px-[22px] py-3 border border-[#E2E2E2] dark:border-[#3A3A3C] rounded-[8px] bg-white dark:bg-[#15181F]">
                                {/* Left: label + description */}
                                <div className="flex flex-col">
                                    <span className="text-[20px] font-bold text-[#424242] dark:text-[#E5E5EA]">
                                        Taxes
                                    </span>
                                    <span className="text-[16px] text-[#424242] dark:text-[#D1D1D6] leading-6 tracking-[-0.16px]">
                                        Includes state & local vehicle taxes.
                                    </span>
                                </div>

                                {/* Right: price, vertically centered via items-center on parent */}
                                <span className="text-[20px] font-bold text-[#424242] dark:text-[#E5E5EA]">
                                    {salesTax ? `$${salesTax.toLocaleString()}` : "$1850"}
                                </span>
                            </div>
                        </div>


                        {/* Registration fees */}
                        <div className="w-full flex flex-col gap-[10px]">
                            <div className="w-full h-[82px] box-border flex flex-row justify-between items-center px-[22px] py-3 border border-[#E2E2E2] dark:border-[#3A3A3C] rounded-[8px] bg-white dark:bg-[#15181F]">
                                {/* Left: label + description */}
                                <div className="flex flex-col">
                                    <span className="text-[20px] font-bold text-[#424242] dark:text-[#E5E5EA]">
                                        Registration Fees
                                    </span>
                                    <span className="text-[16px] text-[#424242] dark:text-[#D1D1D6] leading-6 tracking-[-0.16px]">
                                        DMV / title / Documentation fees.
                                    </span>
                                </div>

                                {/* Right: price, vertically centered */}
                                <span className="text-[20px] font-bold text-[#424242] dark:text-[#E5E5EA]">
                                    {registrationFee
                                        ? `$${registrationFee.toLocaleString()}`
                                        : "$774"}
                                </span>
                            </div>
                        </div>



                    </div>

                    {/* Bottom buttons row */}
                    <div className="flex flex-row items-start gap-6 w-[701px] h-12">
                        <button
                            type="button"
                            onClick={onBack}
                            className={`${baseBtn} flex-1 ${isDark
                                    ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                    : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                                }`}
                        >
                            Back
                        </button>

                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={!isValid || isSubmitting || isLoadingPricing}
                            className={`${baseBtn} flex-1 ${!isValid || isSubmitting || isLoadingPricing
                                    ? "bg-[#B1B1B1] text-white cursor-not-allowed dark:bg-[#3A3A3C]"
                                    : "bg-[#008CFF] text-white hover:bg-[#0077DD]"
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
            </div>
        </div>
    );
}
