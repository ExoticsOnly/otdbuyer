// components/SellCar/PaymentSuccess.tsx
"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
    formData: any;
};

export default function PaymentSuccess({ formData }: Props) {
    const { theme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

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
                    Payment Successful!
                </h1>

                <p
                    className={cn(
                        "text-xl mb-8",
                        isDark ? "text-[#8E8E93]" : "text-[#737373]"
                    )}
                >
                    Your vehicle listing has been submitted successfully.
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
                            "text-2xl font-bold",
                            isDark ? "text-white" : "text-[#191919]"
                        )}
                    >
                        {formData.year} {formData.make} {formData.model}
                    </p>
                </div>

                <button
                    onClick={() => (window.location.href = "/dashboard")}
                    className="w-full h-12 bg-[#008CFF] hover:bg-[#0077d9] text-white rounded-[30px] font-medium transition-all"
                >
                    Go to Dashboard
                </button>
            </div>
        </div>
    );
}
