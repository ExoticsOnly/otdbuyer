// components/SellCar/PricingPayment.tsx
"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { VehicleFormData } from "@/app/(site)/sell-your-car/page";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { CarIcon } from "@/app/components/Car";
import { pricingData } from "@/pricing/private/pricingData";


type Props = {
    formData: VehicleFormData;
    updateFormData: (data: Partial<VehicleFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    isFirstStep: boolean;
    isLastStep: boolean;
};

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
    const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    // Get user email from session or formData
    const userEmail = session?.user?.email || formData.contactEmail || "";

    const handlePayNow = async (priceId: string) => {
        if (!priceId) {
            setError("No pricing plan selected");
            return;
        }

        // Check if user email is available
        if (!userEmail) {
            setError("Email is required. Please sign in or provide contact information.");
            return;
        }

        setLoading(true);
        setError(null);
        setSelectedPlan(priceId);

        try {
            const response = await fetch("/api/stripe/payment", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    priceId: priceId,
                    email: userEmail,
                    successUrl: `/sell-your-car?step=12&session_id={CHECKOUT_SESSION_ID}`,
                    cancelUrl: `/sell-your-car?step=11`,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || "Failed to create checkout session");
            }

            if (data.url) {
                // Save selected plan before redirecting
                updateFormData({ selectedPriceId: priceId });
                // Redirect to Stripe Checkout
                window.location.href = data.url;
            } else {
                throw new Error("No checkout URL received");
            }
        } catch (err) {
            console.error("Payment error:", err);
            setError(err instanceof Error ? err.message : "Payment failed");
            setLoading(false);
        }
    };

    // Show loading state while checking session
    if (status === "loading") {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-lg text-foreground">Loading...</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-2">
            <div className="w-full max-w-[1400px] mx-auto">
                {/* Header */}
                <div className="text-center mb-12">
                    <h1
                        className={cn(
                            "font-bold text-4xl md:text-5xl leading-tight tracking-[-0.5px] mb-4",
                            isDark ? "text-white" : "text-[#191919]"
                        )}
                    >
                        Publish your listing.
                    </h1>
                    <p
                        className={cn(
                            "text-lg md:text-xl",
                            isDark ? "text-[#8E8E93]" : "text-[#737373]"
                        )}
                    >
                        Pay the vehicle hosting monthly fee to publish your listing
                    </p>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="mb-6 p-4 bg-red-100 dark:bg-red-900/20 border border-red-400 dark:border-red-800 rounded-lg text-red-700 dark:text-red-400 text-center">
                        {error}
                    </div>
                )}

                {/* Pricing Card - Single Card centered */}
                <div className="flex justify-center mb-8">
                    {pricingData.map((plan: any) => (
                        <div
                            key={plan.priceId}
                            className={cn(
                                "relative flex flex-col justify-between rounded-[20px] p-8 shadow-md transition-all hover:shadow-xl w-full max-w-[450px]",
                                "bg-[#008CFF] text-white"
                            )}
                        >
                            {/* Popular Badge */}
                            <div className="absolute right-[17px] top-[18px] rounded-[5px] bg-white/10 px-3 py-1">
                                <span className="font-satoshi text-base font-medium text-white">
                                    Required
                                </span>
                            </div>

                            {/* Top Section */}
                            <div className="space-y-6">
                                {/* Icon and Title */}
                                <div className="flex items-center gap-5">
                                    <div
                                        className={cn(
                                            "flex h-[72px] w-[72px] items-center justify-center rounded-2xl",
                                            "bg-white/25"
                                        )}
                                    >
                                        <CarIcon inverted={true} />
                                    </div>
                                    <div>
                                        <p className="font-satoshi text-lg font-medium leading-7 tracking-[-0.2px] text-[#E5E7EB]">
                                            {plan.subtitle}
                                        </p>
                                        <p className="font-satoshi text-[22px] font-bold leading-[30px] tracking-[-0.3px] text-white">
                                            {plan.nickname}
                                        </p>
                                    </div>
                                </div>

                                {/* Divider */}
                                <hr className="border-t border-white/30" />

                                {/* Pricing */}
                                <div className="space-y-[18px]">
                                    <div className="flex items-baseline gap-2">
                                        <span className="font-satoshi text-5xl font-bold leading-[58px] tracking-[-0.5px] text-white">
                                            ${plan.unit_amount}
                                        </span>
                                        <span className="font-satoshi text-xl font-medium leading-7 tracking-[-0.3px] text-[#E5E7EB]">
                                            / month
                                        </span>
                                    </div>
                                    {plan.description && (
                                        <p className="font-satoshi text-sm leading-5 text-[#E5E7EB]">
                                            {plan.description}
                                        </p>
                                    )}
                                    <p className="font-satoshi text-base font-bold leading-6 tracking-[-0.2px] text-white">
                                        What's included
                                    </p>
                                </div>

                                {/* Features */}
                                <div className="space-y-3">
                                    {plan.includes.map((feature: any, idx: any) => (
                                        <div key={idx} className="flex items-center gap-3">
                                            <div className="flex-shrink-0">
                                                <Check
                                                    className="h-5.5 w-5.5 text-white"
                                                    strokeWidth={2.5}
                                                />
                                            </div>
                                            <span className="font-satoshi text-base leading-6 tracking-[-0.2px] text-white">
                                                {feature}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Button */}
                            <button
                                onClick={() => handlePayNow(plan.priceId)}
                                disabled={loading && selectedPlan === plan.priceId}
                                className={cn(
                                    "mt-6 h-[52px] w-full rounded-[30px] font-satoshi text-base font-medium leading-6 tracking-[-0.2px] transition-all",
                                    "bg-white text-[#424242] hover:bg-white/90",
                                    loading &&
                                    selectedPlan === plan.priceId &&
                                    "opacity-50 cursor-not-allowed"
                                )}
                            >
                                {loading && selectedPlan === plan.priceId
                                    ? "Processing..."
                                    : "Pay Now"}
                            </button>
                        </div>
                    ))}
                </div>

                {/* Back Button */}
                {!isFirstStep && (
                    <div className="flex justify-center">
                        <button
                            onClick={onBack}
                            disabled={loading}
                            className={cn(
                                "px-8 py-3 rounded-[30px] font-medium text-base transition-all",
                                isDark
                                    ? "border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                    : "border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5",
                                loading && "opacity-50 cursor-not-allowed"
                            )}
                        >
                            Back
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
