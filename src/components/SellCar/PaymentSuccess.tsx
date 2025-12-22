// components/SellCar/PaymentSuccess.tsx
"use client";

import React, { useEffect, useState, useRef } from "react";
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

  // Track if API call has been made
  const hasCreatedListing = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const createListing = async () => {
      // Prevent duplicate calls
      if (hasCreatedListing.current) return;

      hasCreatedListing.current = true;

      const sessionId = searchParams.get("session_id");

      try {
        const response = await fetch("/api/listings/private/create", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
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
            setListingId(data.listingId);
            setLoading(false);
            sessionStorage.removeItem(STORAGE_KEY);
            return;
          }
          throw new Error(data.error || data.details || "Failed to create listing");
        }

        setListingId(data.listingId);
        setLoading(false);
        sessionStorage.removeItem(STORAGE_KEY);
      } catch (err: any) {
        setError(err.message || "Failed to create listing");
        setLoading(false);
        hasCreatedListing.current = false; // allow retry
      }
    };

    if (mounted && !hasCreatedListing.current) {
      createListing();
    }
    // Intentionally only depend on mounted to avoid repeated calls
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted]);

  const currentTheme = mounted ? resolvedTheme || theme : "light";
  const isDark = currentTheme === "dark";

  // Shared card classes (responsive)
  const cardClass = cn(
    "w-full max-w-2xl rounded-2xl text-center",
    "p-6 sm:p-12", // responsive padding
    isDark ? "bg-background" : "bg-white"
  );

  if (loading) {
    return (
      <div className="min-h-dvh flex items-center justify-center px-4 py-6">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-10 h-10 sm:w-12 sm:h-12 animate-spin text-[#008CFF]" />
          <p className={cn("text-base sm:text-lg", isDark ? "text-white" : "text-background")}>
            Creating your listing...
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-dvh flex items-center justify-center px-4 py-6">
        <div className={cardClass}>
          <div className="flex justify-center mb-5 sm:mb-6">
            <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
              <span className="text-3xl sm:text-4xl">⚠️</span>
            </div>
          </div>

          <h1
            className={cn(
              "font-bold mb-3 sm:mb-4",
              "text-2xl sm:text-4xl", // responsive heading
              isDark ? "text-white" : "text-background"
            )}
          >
            Something Went Wrong
          </h1>

          <p
            className={cn(
              "mb-6 sm:mb-8",
              "text-base sm:text-xl", // responsive body
              isDark ? "text-[#8E8E93]" : "text-[#737373]"
            )}
          >
            {error}
          </p>

          <button
            onClick={() => {
              hasCreatedListing.current = false;
              setError(null);
              setLoading(true);
            }}
            className="w-full h-12 bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-[30px] font-medium transition-all"
            type="button"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh flex items-center justify-center px-4 py-6">
      <div className={cardClass}>
        <div className="flex justify-center mb-5 sm:mb-6">
          <div className="w-14 h-14 sm:w-20 sm:h-20 rounded-full bg-green-100 dark:bg-green-900/20 flex items-center justify-center">
            <Check className="w-9 h-9 sm:w-12 sm:h-12 text-green-600 dark:text-green-400" strokeWidth={3} />
          </div>
        </div>

        <h1
          className={cn(
            "font-bold mb-3 sm:mb-4",
            "text-2xl sm:text-4xl",
            isDark ? "text-white" : "text-background"
          )}
        >
          Listing Created Successfully!
        </h1>

        <p
          className={cn(
            "mb-6 sm:mb-8",
            "text-base sm:text-xl",
            isDark ? "text-[#8E8E93]" : "text-[#737373]"
          )}
        >
          Your vehicle is now live and visible to potential buyers.
        </p>

        <div
          className={cn(
            "p-4 sm:p-6 rounded-lg mb-6 sm:mb-8",
            isDark ? "bg-[#1C1C1E]" : "bg-gray-50"
          )}
        >
          <p className={cn("text-sm mb-2", isDark ? "text-[#8E8E93]" : "text-[#737373]")}>
            Vehicle
          </p>

          <p
            className={cn(
              "font-bold mb-3 sm:mb-4",
              "text-lg sm:text-2xl",
              isDark ? "text-white" : "text-background"
            )}
          >
            {formData.year} {formData.make} {formData.model}
          </p>

          {listingId && (
            <p className={cn("text-sm", isDark ? "text-[#636366]" : "text-[#B1B1B1]")}>
              Listing ID: #{listingId}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <button
            onClick={() => router.push("/user/dashboard/listings")}
            className="flex-1 h-12 bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-[30px] font-medium transition-all"
            type="button"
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
            type="button"
          >
            List Another Vehicle
          </button>
        </div>
      </div>
    </div>
  );
}
