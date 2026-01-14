"use client";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import ThemeToggler from "@/components/Common/Dashboard/Header/ThemeToggler";
import AccountButton from "@/components/Common/Dashboard/Header/AccountButton";

interface ChooseYourPurposeProps {
  onChoose?: (purpose: "sell" | "buy" | "dealer") => void;
  setSteps?: (steps: number) => void;
}

export default function ChooseYourPurpose({ onChoose, setSteps }: ChooseYourPurposeProps) {
  const router = useRouter();
  const { theme } = useTheme();

  const handleChoice = (purpose: "sell" | "buy" | "dealer") => {
    if (onChoose) {
      onChoose(purpose);
    } else {
      // Default navigation logic
      switch (purpose) {
        case "sell":
          router.push("/sell-your-car");
          break;
        case "buy":
          router.push("/find-your-car");
          break;
        case "dealer":
          router.push("/auth/signup");
          break;
      }
    }
  };

  return (
    <div className="flex min-h-screen w-full bg-white dark:bg-background">
      {/* Left Side - Car Image */}
      <div className="hidden h-screen w-1/2 overflow-hidden lg:block lg:fixed lg:left-0 lg:top-0">
        <img
          src="/images/signin/car.png"
          alt="Car"
          className="h-full w-full object-cover"
        />
      </div>

      {/* Right Side - Purpose Selection */}
      <div className="flex w-full flex-col bg-white dark:bg-background px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10 lg:w-1/2 lg:ml-auto min-h-screen">
        {/* Header */}
        <div className="flex items-center justify-between mb-6 sm:mb-8">
          <img
            src={`/images/logo/${theme === "dark" ? "logo" : "logo-light"}.svg`}
            alt="OutTheDoor Logo"
            className="h-[22px] sm:h-[26px]"
          />
          <div className="flex items-center gap-4">
            <ThemeToggler />
            <AccountButton />
          </div>
        </div>

        {/* Main Content - Centered */}
        <section className="flex flex-1 flex-col items-center justify-center gap-8 sm:gap-10 md:gap-12 px-2 sm:px-4">
          {/* Header Section */}
          <div className="text-center space-y-3 sm:space-y-4 max-w-2xl w-full">
            <div className="inline-flex items-center justify-center w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-r from-[#008CFF] to-emerald-600 rounded-full mb-3 sm:mb-4">
              <svg
                className="w-8 h-8 sm:w-10 sm:h-10 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M13 10V3L4 14h7v7l9-11h-7z"
                />
              </svg>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 bg-clip-text text-transparent font-satoshi px-4">
              Choose Your Purpose
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-300 leading-relaxed font-satoshi px-4">
              Tell us what brings you here today
            </p>
          </div>

          {/* Purpose Selection Buttons */}
          <div className="flex flex-col gap-4 sm:gap-5 md:gap-6 w-full max-w-2xl">
            {/* Sell Car Button */}
            <button
              onClick={() => handleChoice("sell")}
              className="group relative overflow-hidden rounded-2xl sm:rounded-3xl font-bold text-lg sm:text-xl
                         bg-white dark:bg-background text-black dark:text-white
                         border border-[#008CFF]
                         hover:bg-blue-50 dark:hover:bg-blue-950/20
                         transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 ease-out
                         shadow-lg hover:shadow-xl hover:shadow-blue-500/10
                         min-h-[120px] sm:min-h-[140px] md:min-h-[160px]"
            >
              <div className="relative z-10 flex items-center justify-between h-full px-4 sm:px-6 md:px-8 py-4 sm:py-5 md:py-6">
                <div className="flex items-center gap-3 sm:gap-4 md:gap-6 flex-1 min-w-0">
                  {/* Icon */}
                  <div className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-[#008CFF]/10 rounded-full group-hover:bg-[#008CFF]/20 transition-all duration-300 flex-shrink-0">
                    <svg
                      className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-[#008CFF]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>

                  {/* Text */}
                  <div className="text-left flex-1 min-w-0">
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-0.5 sm:mb-1 font-satoshi">I Want to Sell My Car</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm font-satoshi truncate sm:whitespace-normal">
                      List your vehicle and get the best offers
                    </p>
                  </div>
                </div>

                {/* Arrow Indicator */}
                <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-[#008CFF]/10 rounded-full group-hover:translate-x-2 transition-transform duration-300 flex-shrink-0 ml-2">
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 text-[#008CFF]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            </button>

            {/* Buy Cars Button */}
            <button
              onClick={() => handleChoice("buy")}
              className="group relative overflow-hidden rounded-2xl sm:rounded-3xl font-bold text-lg sm:text-xl
                         bg-white dark:bg-background text-black dark:text-white
                          border border-[#008CFF]
                         hover:bg-blue-50 dark:hover:bg-blue-950/20
                         transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 ease-out
                         shadow-lg hover:shadow-xl hover:shadow-blue-500/10
                         min-h-[120px] sm:min-h-[140px] md:min-h-[160px]"
            >
              <div className="relative z-10 flex items-center justify-between h-full px-4 sm:px-6 md:px-8 py-4 sm:py-5 md:py-6">
                <div className="flex items-center gap-3 sm:gap-4 md:gap-6 flex-1 min-w-0">
                  {/* Icon */}
                  <div className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-[#008CFF]/10 rounded-full group-hover:bg-[#008CFF]/20 transition-all duration-300 flex-shrink-0">
                    <svg
                      className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-[#008CFF]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </div>

                  {/* Text */}
                  <div className="text-left flex-1 min-w-0">
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-0.5 sm:mb-1 font-satoshi">I Want to Buy Cars</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm font-satoshi truncate sm:whitespace-normal">
                      Browse thousands of quality vehicles
                    </p>
                  </div>
                </div>

                {/* Arrow Indicator */}
                <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-[#008CFF]/10 rounded-full group-hover:translate-x-2 transition-transform duration-300 flex-shrink-0 ml-2">
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 text-[#008CFF]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            </button>

            {/* Authorized Dealer Button */}
            <button
              onClick={() => handleChoice("dealer")}
              className="group relative overflow-hidden rounded-2xl sm:rounded-3xl font-bold text-lg sm:text-xl
                         bg-white dark:bg-background text-black dark:text-white
                         border border-[#008CFF]
                         hover:bg-blue-50 dark:hover:bg-blue-950/20
                         transform hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 ease-out
                         shadow-lg hover:shadow-xl hover:shadow-blue-500/10
                         min-h-[120px] sm:min-h-[140px] md:min-h-[160px]"
            >
              <div className="relative z-10 flex items-center justify-between h-full px-4 sm:px-6 md:px-8 py-4 sm:py-5 md:py-6">
                <div className="flex items-center gap-3 sm:gap-4 md:gap-6 flex-1 min-w-0">
                  {/* Icon */}
                  <div className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 md:w-16 md:h-16 bg-[#008CFF]/10 rounded-full group-hover:bg-[#008CFF]/20 transition-all duration-300 flex-shrink-0">
                    <svg
                      className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 text-[#008CFF]"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2.5}
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-1 4h1m-1 4h1"
                      />
                    </svg>
                  </div>

                  {/* Text */}
                  <div className="text-left flex-1 min-w-0">
                    <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-0.5 sm:mb-1 font-satoshi">I am an Authorized Dealer</h3>
                    <p className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm font-satoshi truncate sm:whitespace-normal">
                      Manage inventory, listings, and sales team
                    </p>
                  </div>
                </div>

                {/* Arrow Indicator */}
                <div className="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 bg-[#008CFF]/10 rounded-full group-hover:translate-x-2 transition-transform duration-300 flex-shrink-0 ml-2">
                  <svg
                    className="w-4 h-4 sm:w-5 sm:h-5 text-[#008CFF]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            </button>
          </div>
        </section>

        {/* Footer */}
        <p className="mt-6 sm:mt-8 text-center font-satoshi text-xs font-normal leading-4 tracking-[-0.1px] text-gray-600 dark:text-muted-foreground px-4">
          Copyright © 2026 OutTheDoor- All Rights Reserved
        </p>
      </div>
    </div>
  );
}
