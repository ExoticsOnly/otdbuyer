// components/SellCar/OutTheDoorPrice.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { VehicleFormData } from "@/app/(site)/sell-your-car/page";
import ProgressSidebar from "./ProgressSidebar";
import { cn } from "@/lib/utils";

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
    const { data: session } = useSession();
    const [mounted, setMounted] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoadingPricing, setIsLoadingPricing] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Pricing data
    const [recommendedMin, setRecommendedMin] = useState(0);
    const [recommendedMax, setRecommendedMax] = useState(0);
    const [salesTaxRate, setSalesTaxRate] = useState(0.0);
    const [registrationFee, setRegistrationFee] = useState(0);
    const [dealerFee, setDealerFee] = useState(0);


    // Local state for form inputs
    const [listingPrice, setListingPrice] = useState(
        formData.listingPrice?.toString() || ""
    );
    const [otdPrice, setOtdPrice] = useState(formData.otdPrice?.toString() || "");

    // Get dealer fees from session
    useEffect(() => {
        console.log("dealer company", session?.user?.company)
        if (isDealerFlow && session?.user?.company?.fees) {
            setDealerFee(session.user.company.fees);
        }
    }, [isDealerFlow, session]);

    // Derived values - include dealer fee if dealer flow
    const basePrice = listingPrice ? parseFloat(listingPrice) : 0;
    const salesTax = Math.round(basePrice * salesTaxRate);
    const calculatedOtd = isDealerFlow
        ? basePrice + salesTax + registrationFee + dealerFee
        : basePrice + salesTax + registrationFee;

    const fetchPricingOnce = async () => {
        try {
            setIsLoadingPricing(true);
            const response = await fetch("/api/listings/dealer/calculate-pricing", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...formData, dealerZipCode: session?.user?.company?.zipcode || "" }),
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
    }, [listingPrice, salesTaxRate, registrationFee, dealerFee]);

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

    const userEmail = session?.user?.email || formData.contactEmail || "";

    const handlePayNow = async () => {
        if (!userEmail) {
            setError("Email is required. Please sign in or provide contact information.");
            return;
        }

        // ✅ Calculate actual tax amount in dollars (not rate)
        const taxAmount = Math.round(parseFloat(listingPrice) * salesTaxRate);

        // ✅ Update form data with correct field names
        updateFormData({
            listingPrice: listingPrice ? parseFloat(listingPrice) : undefined,
            otdPrice: otdPrice ? parseFloat(otdPrice) : undefined,
            registrationFees: registrationFee,      // Singular form
            taxes: taxAmount,                      // ✅ Tax amount in dollars 
            dealerFees: isDealerFlow ? dealerFee : undefined,
        });

        if (isDealerFlow) {
            // Dealer flow - create listing directly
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
                            salesTaxRate: salesTaxRate,
                            registrationFee: registrationFee,
                            taxes: taxAmount,
                            registrationFees: registrationFee,
                            dealerFees: dealerFee,
                        },
                    }),
                });
                const data = await response.json();

                if (data.success) {
                    sessionStorage.removeItem("dealer_vehicle_form_data");
                    window.location.href = `/dealer/listings`;
                } else {
                    setError(`Failed to create listing: ${data.error}`);
                }
            } catch {
                setError("An error occurred while creating the listing. Please try again.");
            } finally {
                setIsSubmitting(false);
            }
        } else {
            // Private seller flow - redirect to Stripe checkout
            setIsSubmitting(true);
            setError(null);

            try {
                const response = await fetch("/api/stripe/payment", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        priceId: process.env.NEXT_PUBLIC_HOST_PRIVATE_LISTINGS_PRICE_ID,
                        email: userEmail,
                        successUrl: `/sell-your-car?step=12&session_id={CHECKOUT_SESSION_ID}`,
                        cancelUrl: `/sell-your-car?step=11`,
                        listingData: {
                            vin: formData.vin,
                            year: formData.year,
                            make: formData.make,
                            model: formData.model,
                        },
                    }),
                });

                const data = await response.json();
                if (!response.ok || !data.url) {
                    throw new Error(data.error || "Failed to create checkout session");
                }

                window.location.href = data.url;
            } catch (err) {
                setError(
                    err instanceof Error ? err.message : "Payment failed, please try again."
                );
                setIsSubmitting(false);
            }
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

    // ✅ Calculate dynamic card height based on dealer flow
    const cardHeight = isDealerFlow ? "h-[442px]" : "h-[360px]";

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

                    {/* Vehicle price card */}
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
                    <div className={cn(cardOuter, cardHeight, "gap-4")}>
                        {/* Estimated OTD strip */}
                        <div className="w-full flex flex-col gap-[10px]">
                            <div className="flex flex-col justify-center items-start px-[22px] py-3 gap-[10px] w-full h-[116px] bg-[#F2F9FF] dark:bg-[#15181F] rounded-[8px]">
                                <span className="text-[16px] font-medium text-[#B1B1B1] dark:text-[#E5E5EA] leading-6 tracking-[-0.2px]">
                                    Estimated OutTheDoor Price
                                </span>
                                <span className="text-[20px] font-bold text-[#424242] dark:text-white leading-6 tracking-[-0.16px]">
                                    {isLoadingPricing || !otdPrice
                                        ? "$XXXX-$XXXX"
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
                                <div className="flex flex-col">
                                    <span className="text-[20px] font-bold text-[#424242] dark:text-[#E5E5EA]">
                                        Taxes
                                    </span>
                                    <span className="text-[16px] text-[#424242] dark:text-[#D1D1D6] leading-6 tracking-[-0.16px]">
                                        Includes state & local vehicle taxes.
                                    </span>
                                </div>
                                <span className="text-[20px] font-bold text-[#424242] dark:text-[#E5E5EA]">
                                    {salesTax ? `$${salesTax.toLocaleString()}` : "$0"}
                                </span>
                            </div>
                        </div>

                        {/* Registration fees */}
                        <div className="w-full flex flex-col gap-[10px]">
                            <div className="w-full h-[82px] box-border flex flex-row justify-between items-center px-[22px] py-3 border border-[#E2E2E2] dark:border-[#3A3A3C] rounded-[8px] bg-white dark:bg-[#15181F]">
                                <div className="flex flex-col">
                                    <span className="text-[20px] font-bold text-[#424242] dark:text-[#E5E5EA]">
                                        Registration Fees
                                    </span>
                                    <span className="text-[16px] text-[#424242] dark:text-[#D1D1D6] leading-6 tracking-[-0.16px]">
                                        DMV / title / Documentation fees.
                                    </span>
                                </div>
                                <span className="text-[20px] font-bold text-[#424242] dark:text-[#E5E5EA]">
                                    {registrationFee
                                        ? `$${registrationFee.toLocaleString()}`
                                        : "$0"}
                                </span>
                            </div>
                        </div>

                        {/* ✅ Dealer Fees - Only show for dealer flow */}
                        {isDealerFlow && (
                            <div className="w-full flex flex-col gap-[10px]">
                                <div className="w-full h-[82px] box-border flex flex-row justify-between items-center px-[22px] py-3 border border-[#E2E2E2] dark:border-[#3A3A3C] rounded-[8px] bg-white dark:bg-[#15181F]">
                                    <div className="flex flex-col">
                                        <span className="text-[20px] font-bold text-[#424242] dark:text-[#E5E5EA]">
                                            Dealer Fees
                                        </span>
                                        <span className="text-[16px] text-[#424242] dark:text-[#D1D1D6] leading-6 tracking-[-0.16px]">
                                            Processing & handling fees.
                                        </span>
                                    </div>
                                    <span className="text-[20px] font-bold text-[#424242] dark:text-[#E5E5EA]">
                                        {dealerFee ? `$${dealerFee.toLocaleString()}` : "$0"}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="w-full px-4 py-2 rounded-md bg-red-100 text-red-700 text-sm">
                            {error}
                        </div>
                    )}

                    {/* Bottom buttons row */}
                    <div className="flex flex-row items-start gap-6 w-[701px] h-12">
                        <button
                            type="button"
                            onClick={onBack}
                            disabled={isSubmitting}
                            className={cn(
                                baseBtn,
                                "flex-1",
                                isDark
                                    ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                    : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5",
                                isSubmitting && "opacity-50 cursor-not-allowed"
                            )}
                        >
                            Back
                        </button>

                        <button
                            type="button"
                            onClick={handlePayNow}
                            disabled={!isValid || isSubmitting || isLoadingPricing}
                            className={cn(
                                baseBtn,
                                "flex-1",
                                !isValid || isSubmitting || isLoadingPricing
                                    ? "bg-[#B1B1B1] text-white cursor-not-allowed dark:bg-[#3A3A3C]"
                                    : "bg-[#008CFF] text-white hover:bg-[#0077DD]"
                            )}
                        >
                            {isDealerFlow
                                ? isSubmitting
                                    ? "Publishing..."
                                    : "Publish"
                                : isSubmitting
                                    ? "Processing..."
                                    : "Pay Now"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
