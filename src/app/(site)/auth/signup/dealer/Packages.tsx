"use client";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CarIcon } from "./components/Car";
import { IPackages } from "./types";
import { cn } from "@/lib/utils";
import Header from "@/components/Header";

export const mockPackages = [
  {
    listings: "Basic",
    count: "10",
    monthly: 90.0,
    yearly: 900.0,
    features: [
      "Access to analytics dashboard",
      "OutTheDoor pricing",
      "Basic lead generation",
      "0-20 active listing",
    ],
  },
  {
    listings: "Standard",
    count: "50",
    monthly: 299.0,
    yearly: 2990.0,
    popular: true,
    features: [
      "Access to analytics dashboard",
      "Enhanced OutTheDoor pricing",
      "Priority lead generation",
      "Basic customer support",
      "21-50 active listing",
    ],
  },
  {
    listings: "Professional",
    count: "100",
    monthly: 599.0,
    yearly: 5990.0,
    features: [
      "Full analytics suite",
      "Advanced out-the-door pricing",
      "Premium lead generation",
      "Priority customer support",
      "51-99 active listing",
    ],
  },
];

const Packages = ({ setPlan, setStep }: IPackages) => {
  return (
    <>
    <Header />
    <div className="mt-20 flex min-h-screen items-center justify-center bg-[#F7F7F7] dark:bg-background p-8">
      <Card className="w-full max-w-[1280px] rounded-2xl bg-white dark:bg-card p-10 shadow-lg">
        {/* Header */}
        <div className="mb-10">
          <h1 className="mb-2 font-satoshi text-[35px] font-bold leading-[45px] tracking-[-0.5px] text-[#424242] dark:text-foreground">
            Become a Dealer
          </h1>
          <p className="font-satoshi text-base leading-6 tracking-[-0.2px] text-[#696D8C] dark:text-muted-foreground">
            You will be charged at the end of the period based on the maximum
            number of listings you had active at once.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {mockPackages.map((p, idx) => (
            <Card
              key={idx}
              className={cn(
                "relative flex flex-col justify-between rounded-[20px] p-8 shadow-md transition-all hover:shadow-xl",
                p.popular
                  ? "bg-[#008CFF] text-white"
                  : "bg-white dark:bg-card border border-gray-100 dark:border-border"
              )}
            >
              {/* Popular Badge */}
              {p.popular && (
                <div className="absolute right-[17px] top-[18px] rounded-[5px] bg-white/10 px-3 py-1">
                  <span className="font-satoshi text-base font-medium text-white">
                    Popular
                  </span>
                </div>
              )}

              {/* Top Section */}
              <div className="space-y-6">
                {/* Icon and Title */}
                <div className="flex items-center gap-5">
                  <div
                    className={cn(
                      "flex h-[72px] w-[72px] items-center justify-center rounded-2xl",
                      p.popular ? "bg-white/25" : "bg-[#008CFF]/10"
                    )}
                  >
                    <CarIcon inverted={p.popular} />
                  </div>
                  <div>
                    <p
                      className={cn(
                        "font-satoshi text-lg font-medium leading-7 tracking-[-0.2px]",
                        p.popular ? "text-[#E5E7EB]" : "text-[#737373]"
                      )}
                    >
                      For individuals
                    </p>
                    <p
                      className={cn(
                        "font-satoshi text-[22px] font-bold leading-[30px] tracking-[-0.3px]",
                        p.popular ? "text-white" : "text-[#424242] dark:text-foreground"
                      )}
                    >
                      {p.listings}
                    </p>
                  </div>
                </div>

                {/* Divider */}
                <hr
                  className={cn(
                    "border-t",
                    p.popular ? "border-white/30" : "border-[#E8E8E8] dark:border-border"
                  )}
                />

                {/* Pricing */}
                <div className="space-y-[18px]">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "font-satoshi text-5xl font-bold leading-[58px] tracking-[-0.5px]",
                        p.popular ? "text-white" : "text-[#191919] dark:text-foreground"
                      )}
                    >
                      ${p.monthly}
                    </span>
                    <span
                      className={cn(
                        "font-satoshi text-xl font-medium leading-7 tracking-[-0.3px]",
                        p.popular ? "text-[#E5E7EB]" : "text-[#737373] dark:text-muted-foreground"
                      )}
                    >
                      /monthly
                    </span>
                  </div>
                  <p
                    className={cn(
                      "font-satoshi text-base font-bold leading-6 tracking-[-0.2px]",
                      p.popular ? "text-white" : "text-[#424242] dark:text-foreground"
                    )}
                  >
                    What's included
                  </p>
                </div>

                {/* Features */}
                <div className="space-y-3">
                  {p.features.map((feature, idx2) => (
                    <div key={idx2} className="flex items-center gap-3">
                      <div className="flex-shrink-0">
                        <Check
                          className={cn(
                            "h-5.5 w-5.5",
                            p.popular ? "text-white" : "text-[#008CFF]"
                          )}
                          strokeWidth={2.5}
                        />
                      </div>
                      <span
                        className={cn(
                          "font-satoshi text-base leading-6 tracking-[-0.2px]",
                          p.popular ? "text-white" : "text-[#424242] dark:text-foreground"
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
                variant={p.popular ? "secondary" : "default"}
                className={cn(
                  "mt-6 h-[52px] w-full rounded-[30px] font-satoshi text-base font-medium leading-6 tracking-[-0.2px]",
                  p.popular
                    ? "bg-white text-[#424242] hover:bg-white/90"
                    : "bg-[#008CFF] text-white hover:bg-[#0077d9]"
                )}
                onClick={() => {
                  setPlan(p);
                  setStep(1);
                }}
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
