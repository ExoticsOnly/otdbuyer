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

const ManagementSoftware = ({
  setStep,
}: {
  setStep: (value: number) => void;
}) => {
  const [integrationDealer, setIntegrationDealer] = useState("");
  const { theme } = useTheme();

  const submit = async () => {
    const update = await putCompany({ integrationDealer });
    if (update) {
      setStep(4);
    }
  };

  return (
    <div className={cn(
      "min-h-screen flex flex-col",
      theme === "dark" ? "bg-[#191919]" : "bg-[#F7F7F7]"
    )}>
      <Header />

      {/* Main Content - Centered */}
      <div className={cn(
        "flex-1 flex flex-col items-center justify-center px-4 py-16 gap-8",
        theme === "dark" ? "bg-[#191919]" : "bg-[#F7F7F7]"
      )}>
        {/* Title */}
        <h1 className={cn(
          "text-[35px] font-bold leading-[45px] tracking-[-0.5px]",
          theme === "dark" ? "text-white" : "text-[#424242]"
        )}>
          Dealer Listing Integration
        </h1>

        {/* Form Container - Max Width Centered */}
        <div className={cn(
          "rounded-xl p-8 gap-10 flex flex-col w-full max-w-2xl",
          theme === "dark" ? "bg-[#070708]" : "bg-white"
        )}>
          {/* Subtitle */}
          <h2 className={cn(
            "text-xl font-bold",
            theme === "dark" ? "text-white" : "text-[#424242]"
          )}>
            Choose Dealer Listing Software
          </h2>

          {/* Integration Options */}
          <div className="space-y-6">
            {mgmtIntegrations.map(({ logo, name }, idx) => (
              <div
                key={idx}
                className={cn(
                  "flex items-center justify-between p-6 border rounded-lg cursor-pointer transition-all",
                  integrationDealer === name
                    ? theme === "dark"
                      ? "border-[#008CFF] bg-[#282828]"
                      : "border-[#008CFF] bg-white"
                    : theme === "dark"
                      ? "border-[#737373] bg-[#282828] hover:border-[#008CFF]"
                      : "border-[#E2E2E2] bg-white hover:border-[#008CFF]"
                )}
                onClick={() => setIntegrationDealer(name)}
              >
                {/* Left: Logo and Name */}
                <div className="flex items-center gap-6">
                  <div className={cn(
                    "w-14 h-14 rounded-lg border flex items-center justify-center",
                    theme === "dark"
                      ? "border-[#737373] bg-[#282828]"
                      : "border-[#E2E2E2] bg-white"
                  )}>
                    <Image
                      src={logo}
                      alt={name}
                      width={42}
                      height={42}
                      className="object-contain"
                    />
                  </div>
                  <span className={cn(
                    "text-lg font-medium",
                    theme === "dark" ? "text-white" : "text-[#424242]"
                  )}>
                    {name}
                  </span>
                </div>

                {/* Right: Connect Button */}
                <button className={cn(
                  "flex items-center gap-2 px-6 py-3 rounded-full border-2 font-medium text-base transition-all",
                  integrationDealer === name
                    ? "border-[#008CFF] text-[#008CFF]"
                    : theme === "dark"
                      ? "border-[#008CFF] text-[#008CFF] bg-transparent hover:bg-[#282828]"
                      : "border-[#008CFF] text-[#008CFF] bg-white hover:bg-blue-50"
                )}>
                  <Link className="w-5 h-5" />
                  Connect via OAuth
                </button>
              </div>
            ))}
          </div>

          {/* Next Button */}
          <div className="flex justify-end pt-4">
            <Button
              onClick={submit}
              disabled={!integrationDealer}
              className="px-7 h-12 rounded-[30px] bg-[#008CFF] text-white font-medium text-base hover:bg-[#0077d9] disabled:opacity-50"
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className={cn(
        "flex justify-center items-center px-10 py-5 gap-7 border-t",
        theme === "dark"
          ? "bg-[#191919] border-[#282828]"
          : "bg-[#F7F7F7] border-gray-200"
      )}>
        <p className={cn(
          "text-base font-outfit",
          theme === "dark" ? "text-[#B1B1B1]" : "text-[#596780]"
        )}>
          Copyright © 2024 OutTheDoor- All Rights Reserved
        </p>
        <div className={cn(
          "h-7 border-l",
          theme === "dark" ? "border-[#B1B1B1]" : "border-[#596780]"
        )} />
        <a href="#" className={cn(
          "text-base font-outfit transition-colors",
          theme === "dark"
            ? "text-[#B1B1B1] hover:text-white"
            : "text-[#596780] hover:text-[#424242]"
        )}>
          Privacy Policy
        </a>
      </footer>
    </div>
  );
};

export default ManagementSoftware;
