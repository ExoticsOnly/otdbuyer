// components/SellCar/PaymentSuccess.tsx
"use client";

import { useEffect, useState, useRef } from "react";
import { useSession } from "next-auth/react";
import { useSearchParams, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
    formData: any;
};

const STORAGE_KEY = "vehicle_form_data";

export default function PaymentSuccess({ formData }: Props) {
    const { data: session, status: sessionStatus } = useSession();
    const { theme, resolvedTheme } = useTheme();
    const searchParams = useSearchParams();
    const router = useRouter();

    const [mounted, setMounted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [listingId, setListingId] = useState<number | null>(null);

    // ✅ Use ref to track if API call has been made
    const hasCreatedListing = useRef(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        const createListing = async () => {
            // ✅ Prevent duplicate calls
            if (hasCreatedListing.current) {
                console.log("Listing creation already in progress or completed");
                return;
            }

            // Mark as in progress immediately
            hasCreatedListing.current = true;

            const sessionId = searchParams.get("session_id");

            try {
                console.log("Creating listing with data:", formData);
                console.log("Photos to upload:", formData.photos?.length || 0);

                // Send as JSON (photos are now base64 strings)
                const response = await fetch("/api/listings/private/create", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        formData,
                        stripeSessionId: sessionId,
                    }),
                });

                const contentType = response.headers.get("content-type");
                if (!contentType || !contentType.includes("application/json")) {
                    throw new Error("Server returned invalid response. Please try again.");
                }

                const data = await response.json();

                if (!response.ok) {
                    if (data.code === "DUPLICATE_LISTING" || response.status === 409) {
                        console.log("Listing already exists");
                        setListingId(data.listingId);
                        setLoading(false);
                        sessionStorage.removeItem(STORAGE_KEY);
                        return;
                    }
                    throw new Error(data.error || data.details || "Failed to create listing");
                }

                console.log("Listing created successfully:", data);
                console.log("Photo URLs:", data.photoUrls);

                // Set listing ID and stop loading
                setListingId(data.listingId);
                setLoading(false);

                // Clear session storage
                sessionStorage.removeItem(STORAGE_KEY);

            } catch (err: any) {
                console.error("Error creating listing:", err);
                setError(err.message || "Failed to create listing");
                setLoading(false);
                // Reset on error so user can retry
                hasCreatedListing.current = false;
            }
        };

        // Only call createListing once when component mounts
        if (mounted && !hasCreatedListing.current) {
            createListing();
        }
    }, [mounted]); // Only depend on mounted, not formData or other changing values

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-12 h-12 animate-spin text-[#008CFF]" />
                    <p className={cn(
                        "text-lg",
                        isDark ? "text-white" : "text-[#191919]"
                    )}>
                        Creating your listing...
                    </p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center p-4">
                <div
                    className={cn(
                        "max-w-2xl w-full p-12 rounded-2xl text-center",
                        isDark ? "bg-[#191919]" : "bg-white"
                    )}
                >
                    <div className="flex justify-center mb-6">
                        <div className="w-20 h-20 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                            <span className="text-4xl">⚠️</span>
                        </div>
                    </div>

                    <h1
                        className={cn(
                            "text-4xl font-bold mb-4",
                            isDark ? "text-white" : "text-[#191919]"
                        )}
                    >
                        Something Went Wrong
                    </h1>

                    <p
                        className={cn(
                            "text-xl mb-8",
                            isDark ? "text-[#8E8E93]" : "text-[#737373]"
                        )}
                    >
                        {error}
                    </p>

                    <button
                        onClick={() => {
                            // Reset the ref to allow retry
                            hasCreatedListing.current = false;
                            setError(null);
                            setLoading(true);
                        }}
                        className="w-full h-12 bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-[30px] font-medium transition-all"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div
                className={cn(
                    "max-w-2xl w-full p-12 rounded-2xl text-center",
                    isDark ? "bg-[#191919]" : "bg-white"
                )}
            >
                <div className="flex justify-center mb-6">
                    <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
                        <Check className="w-12 h-12 text-green-600 dark:text-green-400" strokeWidth={3} />
                    </div>
                </div>

                <h1
                    className={cn(
                        "text-4xl font-bold mb-4",
                        isDark ? "text-white" : "text-[#191919]"
                    )}
                >
                    Listing Created Successfully!
                </h1>

                <p
                    className={cn(
                        "text-xl mb-8",
                        isDark ? "text-[#8E8E93]" : "text-[#737373]"
                    )}
                >
                    Your vehicle is now live and visible to potential buyers.
                </p>

                <div
                    className={cn(
                        "p-6 rounded-lg mb-8",
                        isDark ? "bg-[#1C1C1E]" : "bg-gray-50"
                    )}
                >
                    <p
                        className={cn(
                            "text-sm mb-2",
                            isDark ? "text-[#8E8E93]" : "text-[#737373]"
                        )}
                    >
                        Vehicle
                    </p>
                    <p
                        className={cn(
                            "text-2xl font-bold mb-4",
                            isDark ? "text-white" : "text-[#191919]"
                        )}
                    >
                        {formData.year} {formData.make} {formData.model}
                    </p>
                    {listingId && (
                        <p
                            className={cn(
                                "text-sm",
                                isDark ? "text-[#636366]" : "text-[#B1B1B1]"
                            )}
                        >
                            Listing ID: #{listingId}
                        </p>
                    )}
                </div>

                <div className="flex flex-col sm:flex-row gap-4">
                    <button
                        onClick={() => router.push("/user/dashboard/listings")}
                        className="flex-1 h-12 bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-[30px] font-medium transition-all"
                    >
                        Go to Dashboard
                    </button>
                    <button
                        onClick={() => router.push("/sell-your-car")}
                        className={cn(
                            "flex-1 h-12 rounded-[30px] font-medium transition-all",
                            isDark
                                ? "border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                : "border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                        )}
                    >
                        List Another Vehicle
                    </button>
                </div>
            </div>
        </div>
    );
}
