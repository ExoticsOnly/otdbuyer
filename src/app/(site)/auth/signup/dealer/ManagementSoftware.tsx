"use client";
import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { putCompany } from "./actions";
import { useTheme } from "next-themes";
import { Link } from "lucide-react";
import Header from "@/components/Header";

const mgmtIntegrations = [
  { logo: "/assets/signup/dealercenter.png", name: "DealerCenter" },
  { logo: "/assets/signup/carsforsale.png", name: "carforsale.com" },
];

const ManagementSoftware = ({ setStep }: { setStep: (value: number) => void }) => {
  const [integrationDealer, setIntegrationDealer] = useState("");
  const { theme } = useTheme();

  const submit = async () => {
    const update = await putCompany({ integrationDealer });
    if (update) setStep(5);
  };

  return (
    <div
      className={cn(
        "min-h-svh flex flex-col", // better on mobile than min-h-screen
        theme === "dark" ? "bg-background" : "bg-[#F7F7F7]"
      )}
    >
      <Header />

      {/* Main */}
      <main
        className={cn(
          "flex-1 w-full px-4 sm:px-6 py-10 sm:py-16",
          theme === "dark" ? "bg-background" : "bg-[#F7F7F7]"
        )}
      >
        <div className="mx-auto w-full max-w-2xl flex flex-col gap-6 sm:gap-8">
          {/* Title */}
          <h1
            className={cn(
              "text-2xl sm:text-3xl md:text-[35px] font-bold leading-tight md:leading-[45px] tracking-[-0.5px] text-center sm:text-left",
              theme === "dark" ? "text-white" : "text-[#424242]"
            )}
          >
            Dealer Listing Integration
          </h1>

          {/* Card */}
          <div
            className={cn(
              "rounded-xl p-4 sm:p-8 flex flex-col gap-6 sm:gap-10 w-full",
              theme === "dark" ? "bg-[#070708]" : "bg-white"
            )}
          >
            <h2
              className={cn(
                "text-base sm:text-xl font-bold",
                theme === "dark" ? "text-white" : "text-[#424242]"
              )}
            >
              Choose Dealer Listing Software
            </h2>

            {/* Options */}
            <div className="space-y-4 sm:space-y-6">
              {mgmtIntegrations.map(({ logo, name }, idx) => {
                const selected = integrationDealer === name;

                return (
                  <div
                    key={idx}
                    role="button"
                    tabIndex={0}
                    onClick={() => setIntegrationDealer(name)}
                    onKeyDown={(e) => e.key === "Enter" && setIntegrationDealer(name)}
                    className={cn(
                      "w-full rounded-lg border cursor-pointer transition-all",
                      "p-4 sm:p-6",
                      "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4",
                      selected
                        ? theme === "dark"
                          ? "border-[#008CFF] bg-[#282828]"
                          : "border-[#008CFF] bg-white"
                        : theme === "dark"
                          ? "border-[#737373] bg-[#282828] hover:border-[#008CFF]"
                          : "border-[#E2E2E2] bg-white hover:border-[#008CFF]"
                    )}
                  >
                    {/* Left */}
                    <div className="flex items-center gap-4 sm:gap-6 min-w-0">
                      <div
                        className={cn(
                          "w-12 h-12 sm:w-14 sm:h-14 rounded-lg border flex items-center justify-center shrink-0",
                          theme === "dark"
                            ? "border-[#737373] bg-[#282828]"
                            : "border-[#E2E2E2] bg-white"
                        )}
                      >
                        <Image
                          src={logo}
                          alt={name}
                          width={42}
                          height={42}
                          className="object-contain"
                        />
                      </div>

                      <span
                        className={cn(
                          "text-base sm:text-lg font-medium truncate",
                          theme === "dark" ? "text-white" : "text-[#424242]"
                        )}
                      >
                        {name}
                      </span>
                    </div>

                    {/* Right button */}
                    <button
                      type="button"
                      className={cn(
                        "w-full sm:w-auto",
                        "flex items-center justify-center gap-2",
                        "px-4 sm:px-6 py-3 rounded-full border-2 font-medium text-sm sm:text-base transition-all",
                        selected
                          ? "border-[#008CFF] text-[#008CFF]"
                          : theme === "dark"
                            ? "border-[#008CFF] text-[#008CFF] bg-transparent hover:bg-[#1f1f1f]"
                            : "border-[#008CFF] text-[#008CFF] bg-white hover:bg-blue-50"
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        setIntegrationDealer(name);
                        // if you later add OAuth redirect, do it here
                      }}
                    >
                      <Link className="w-4 h-4 sm:w-5 sm:h-5" />
                      Connect via OAuth
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Next */}
            <div className="flex flex-col sm:flex-row sm:justify-end gap-3 pt-2 sm:pt-4">
              <Button
                onClick={submit}
                disabled={!integrationDealer}
                className="w-full sm:w-auto px-7 h-12 rounded-[30px] bg-[#008CFF] text-white font-medium text-base hover:bg-[#0077d9] disabled:opacity-50"
              >
                Next
              </Button>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer
        className={cn(
          "w-full border-t px-4 sm:px-10 py-4 sm:py-5",
          theme === "dark" ? "bg-background border-[#282828]" : "bg-[#F7F7F7] border-gray-200"
        )}
      >
        <div className="mx-auto max-w-2xl flex flex-col sm:flex-row sm:items-center sm:justify-center gap-2 sm:gap-7 text-center">
          <p className={cn("text-sm sm:text-base font-outfit", theme === "dark" ? "text-[#B1B1B1]" : "text-[#596780]")}>
            Copyright © 2026 OutTheDoor- All Rights Reserved
          </p>

          <div className={cn("hidden sm:block h-7 border-l", theme === "dark" ? "border-[#B1B1B1]" : "border-[#596780]")} />

          <a
            href="#"
            className={cn(
              "text-sm sm:text-base font-outfit transition-colors",
              theme === "dark" ? "text-[#B1B1B1] hover:text-white" : "text-[#596780] hover:text-[#424242]"
            )}
          >
            Privacy Policy
          </a>
        </div>
      </footer>
    </div>
  );
};

export default ManagementSoftware;
