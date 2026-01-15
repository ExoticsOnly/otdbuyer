"use client";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CarIcon } from "./components/Car";
import { IPackages } from "./types";
import { cn } from "@/lib/utils";
import Header from "@/components/Header";
import { pricingData } from "@/pricing/dealer/pricingData";

const Packages = ({ setPlan, setStep }: any) => {
  const handleSelectPlan = (p: any) => {
    // Save plan to localStorage
    localStorage.setItem('selectedDealerPlan', JSON.stringify(p));
    
    setPlan(p);
    // Use setTimeout to ensure setPlan completes before setStep
    setTimeout(() => {
      setStep(3);
    }, 0);
  };

  return (
    <>
      <Header />
      <div className="pt-30 flex min-h-screen items-center justify-center bg-[#F7F7F7] dark:bg-background p-6">
        <Card className="w-full max-w-[1100px] rounded-2xl bg-white dark:bg-card p-8 shadow-lg">
          {/* Header */}
          <div className="mb-8">
            <h1 className="mb-1.5 font-satoshi text-[28px] font-bold leading-[36px] tracking-[-0.5px] text-[#424242] dark:text-foreground">
              Become a Dealer
            </h1>
            <p className="font-satoshi text-sm leading-5 tracking-[-0.2px] text-[#696D8C] dark:text-muted-foreground">
              You will be charged at the end of the period based on the maximum
              number of listings you had active at once.
            </p>
          </div>

          {/* Pricing Cards */}
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            {pricingData.map((p) => (
              <Card
                key={p.priceId}
                className={cn(
                  "relative flex flex-col justify-between rounded-[16px] p-6 shadow-md transition-all hover:shadow-xl",
                  p.active
                    ? "bg-[#008CFF] text-white"
                    : "bg-white dark:bg-card border border-gray-100 dark:border-border"
                )}
              >
                {/* Popular Badge */}
                {p.active && (
                  <div className="absolute right-[14px] top-[14px] rounded-[5px] bg-white/10 px-2.5 py-0.5">
                    <span className="font-satoshi text-sm font-medium text-white">
                      Popular
                    </span>
                  </div>
                )}

                {/* Top Section */}
                <div className="space-y-5">
                  {/* Icon and Title */}
                  <div className="flex items-center gap-4">
                    <div
                      className={cn(
                        "flex h-[56px] w-[56px] items-center justify-center rounded-xl",
                        p.active ? "bg-white/25" : "bg-[#008CFF]/10"
                      )}
                    >
                      <CarIcon inverted={p.active} />
                    </div>
                    <div>
                      <p
                        className={cn(
                          "font-satoshi text-sm font-medium leading-5 tracking-[-0.2px]",
                          p.active ? "text-[#E5E7EB]" : "text-[#737373]"
                        )}
                      >
                        {p.subtitle}
                      </p>
                      <p
                        className={cn(
                          "font-satoshi text-lg font-bold leading-6 tracking-[-0.3px]",
                          p.active ? "text-white" : "text-[#424242] dark:text-foreground"
                        )}
                      >
                        {p.nickname}
                      </p>
                    </div>
                  </div>

                  {/* Divider */}
                  <hr
                    className={cn(
                      "border-t",
                      p.active ? "border-white/30" : "border-[#E8E8E8] dark:border-border"
                    )}
                  />

                  {/* Pricing */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "font-satoshi text-4xl font-bold leading-[44px] tracking-[-0.5px] text-black dark:text-white",
                          p.active ? "text-white" : "text-black dark:text-white"
                        )}
                      >
                        ${p.unit_amount}
                      </span>
                      <span
                        className={cn(
                          "font-satoshi text-base font-medium leading-6 tracking-[-0.3px]",
                          p.active ? "text-[#E5E7EB]" : "text-[#737373] dark:text-muted-foreground"
                        )}
                      >
                        /monthly
                      </span>
                    </div>
                    <p
                      className={cn(
                        "font-satoshi text-sm font-bold leading-5 tracking-[-0.2px]",
                        p.active ? "text-white" : "text-[#424242] dark:text-foreground"
                      )}
                    >
                      What's included
                    </p>
                  </div>

                  {/* Features */}
                  <div className="space-y-2.5">
                    {p.includes.map((feature, idx) => (
                      <div key={idx} className="flex items-center gap-2.5">
                        <div className="flex-shrink-0">
                          <Check
                            className={cn(
                              "h-4.5 w-4.5",
                              p.active ? "text-white" : "text-[#008CFF]"
                            )}
                            strokeWidth={2.5}
                          />
                        </div>
                        <span
                          className={cn(
                            "font-satoshi text-sm leading-5 tracking-[-0.2px]",
                            p.active ? "text-white" : "text-[#424242] dark:text-foreground"
                          )}
                        >
                          {feature}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Button */}
                <Button
                  variant={p.active ? "secondary" : "default"}
                  className={cn(
                    "mt-5 h-[46px] w-full rounded-[30px] font-satoshi text-sm font-medium leading-5 tracking-[-0.2px]",
                    p.active
                      ? "bg-white text-[#424242] hover:bg-white/90"
                      : "bg-[#008CFF] text-white hover:bg-[#0077d9]"
                  )}
                  onClick={() => handleSelectPlan(p)}
                >
                  Get Started
                </Button>
              </Card>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
};

export default Packages;
