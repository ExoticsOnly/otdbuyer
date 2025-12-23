// components/SellCar/PricingPayment.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { VehicleFormData } from "@/app/(site)/sell-your-car/page";
import { cn } from "@/lib/utils";
import ProgressSidebar from "./ProgressSidebar";

type Props = {
    formData: VehicleFormData;
    updateFormData: (data: Partial<VehicleFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    isFirstStep: boolean;
    isLastStep: boolean;
};

const baseBtn =
    "flex justify-center items-center py-3 px-6 h-12 rounded-[30px] font-medium text-sm leading-5 tracking-[-0.2px] transition-colors";

export default function PricingPayment({
    formData,
    updateFormData,
    onNext,
    onBack,
    isFirstStep,
}: Props) {
    const { theme, resolvedTheme } = useTheme();
    const { data: session, status } = useSession();
    const [mounted, setMounted] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // local fields for payment UI
    const [cvv, setCvv] = useState("");
    const [country, setCountry] = useState("United States");
    const [zip, setZip] = useState("");

    useEffect(() => {
        setMounted(true);
    }, []);

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    const userEmail = session?.user?.email || formData.contactEmail || "";

    // use actual values if present, else fallback range
    const listingPrice = formData.listingPrice || 30000;
    const otdPrice = formData.otdPrice || 50000;
    const rangeText = `$${listingPrice.toLocaleString()}-$${otdPrice.toLocaleString()}`;

    const handlePayNow = async () => {
        if (!userEmail) {
            setError("Email is required. Please sign in or provide contact information.");
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const response = await fetch("/api/stripe/payment", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    priceId: process.env.NEXT_PUBLIC_HOST_PRIVATE_LISTINGS_PRICE_ID,
                    email: userEmail,
                    successUrl: `/sell-your-car?step=13&session_id={CHECKOUT_SESSION_ID}`,
                    cancelUrl: `/sell-your-car?step=12`,
                    billingDetails: {
                        cvv,
                        country,
                        zip,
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
            setLoading(false);
        }
    };

    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-lg text-[#424242] dark:text-white">Loading...</div>
            </div>
        );
    }
    const labelClass =
        "w-full text-[16px] leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#E5E5EA]";

    const inputClass =
        "w-full h-[42px] box-border flex items-center px-4 py-3 rounded-[8px] " +
        "bg-[#F9FAFB] border border-[#E2E2E2] text-sm text-[#424242] placeholder:text-[#B1B1B1] " +
        "dark:bg-[#1C1C1E] dark:border-[#3A3A3C] dark:text-white dark:placeholder:text-[#636366] " +
        "outline-none";

    const vehicleInfo = {
        year: formData.year || "2018",
        make: formData.make || "Hyundai",
        model: formData.model || "Elantra",
    };

    return (
        <div className="min-h-screen flex items-start justify-center p-4 bg-[#F7F8FA] dark:bg-[#070708] min-w-max">
            <div className="flex flex-row justify-start items-start gap-8 w-full max-w-[1400px] mx-auto">
                {/* Progress Sidebar */}
                <div className="w-[280px] flex-shrink-0">
                    <ProgressSidebar currentStep={12} vehicleInfo={vehicleInfo} isGetInstantOfferFlow={formData.listingType === "instant_offer"} />
                </div>

                {/* Main column */}
                <div className="flex flex-col justify-center items-start gap-6 w-[701px]">
                    <div className="w-[701px] min-h-[496px] bg-white dark:bg-background border border-[#E8E8E8] dark:border-[#424242] rounded-[12px] flex flex-col items-start px-6 py-4 gap-4">
                        <h1 className="text-2xl font-semibold text-[#242424] dark:text-white mt-5">
                            Select Payment Method
                        </h1>

                        {/* Payment section */}
                        <div className="w-full flex flex-col gap-4 mt-4">
                            {/* Stripe row */}
                            <div className="flex flex-row items-center">
                                <img
                                    src={"/assets/stripe-check.svg"}
                                    className="cursor-pointer"
                                    alt="Stripe"
                                />
                            </div>

                            {/* CVV */}
                            <div className="flex flex-col gap-2 w-full">
                                <label className={labelClass}>CVV</label>
                                <input
                                    type="text"
                                    placeholder="Write here"
                                    className={inputClass}
                                    value={cvv}
                                    onChange={(e) => setCvv(e.target.value)}
                                />
                            </div>

                            {/* Country */}
                            <div className="flex flex-col gap-2 w-full">
                                <label className={labelClass}>Country</label>
                                <div className="relative">
                                    <select
                                        className={cn(
                                            inputClass,
                                            "appearance-none pr-10 bg-[#F9FAFB]"
                                        )}
                                        value={country}
                                        onChange={(e) => setCountry(e.target.value)}
                                    >
                                        <option>United States</option>
                                        <option>Canada</option>
                                    </select>
                                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#B1B1B1]">
                                        ▼
                                    </span>
                                </div>
                            </div>

                            {/* Zip */}
                            <div className="flex flex-col gap-2 w-full">
                                <label className={labelClass}>Zip</label>
                                <input
                                    type="text"
                                    placeholder="Write here"
                                    className={inputClass}
                                    value={zip}
                                    onChange={(e) => setZip(e.target.value)}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="mt-2 w-full px-4 py-2 rounded-md bg-red-100 text-red-700 text-sm">
                                {error}
                            </div>
                        )}
                    </div>

                    {/* Bottom buttons */}
                    <div className="flex flex-col sm:flex-row justify-center items-stretch sm:items-start gap-3 sm:gap-4 w-full">
                        <button
                            type="button"
                            onClick={handlePayNow}
                            disabled={loading}
                            className={cn(
                                baseBtn,
                                "order-1 flex-1 bg-[#008CFF] text-white hover:bg-[#0077DD]",
                                loading && "opacity-50 cursor-not-allowed"
                            )}
                        >
                            {loading ? "Processing..." : "Pay Now"}
                        </button>

                        {!isFirstStep && (
                            <button
                                type="button"
                                onClick={onBack}
                                disabled={loading}
                                className={`${baseBtn} order-2 flex-1 ${isDark
                                        ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                        : "bg-white border border-[#008CFF] text-[#008CFF]/5"
                                    } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
                            >
                                Back
                            </button>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
}
