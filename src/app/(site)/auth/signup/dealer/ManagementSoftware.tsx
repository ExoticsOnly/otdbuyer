// app/(fullpage)/signup/ManagementSoftware.tsx
"use client";
import { useState, useEffect } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { putCompany } from "./actions";
import { useTheme } from "next-themes";
import Header from "@/components/Header";
import { Globe, ChevronDown, Loader2 } from "lucide-react";

const mgmtIntegrations = [
  { logo: "/assets/signup/dealercenter.png", name: "DealerCenter", requiresId: true },
  { icon: Globe, name: "Website URL", requiresId: false },
];

const ManagementSoftware = ({ setStep }: { setStep: (value: number) => void }) => {
  const [expandedSections, setExpandedSections] = useState<string[]>([]);
  const [dealerCenterId, setDealerCenterId] = useState("");
  const [dealerWebsiteUrl, setDealerWebsiteUrl] = useState("");
  const [isInitialized, setIsInitialized] = useState(false);
  const [isValidating, setIsValidating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const { theme } = useTheme();

  // Load saved data on mount
  useEffect(() => {
    const savedDealerCenterId = localStorage.getItem('dealerCenterId');
    const savedDealerWebsiteUrl = localStorage.getItem('dealerWebsiteUrl');
    const savedExpandedSections = localStorage.getItem('expandedSections');

    if (savedDealerCenterId) setDealerCenterId(savedDealerCenterId);
    if (savedDealerWebsiteUrl) setDealerWebsiteUrl(savedDealerWebsiteUrl);
    if (savedExpandedSections) {
      try {
        setExpandedSections(JSON.parse(savedExpandedSections));
      } catch (e) {
        setExpandedSections([]);
      }
    }

    setIsInitialized(true);
  }, []);

  // Save dealerCenterId to localStorage
  useEffect(() => {
    if (!isInitialized) return;
    if (dealerCenterId) {
      localStorage.setItem('dealerCenterId', dealerCenterId);
    } else {
      localStorage.removeItem('dealerCenterId');
    }
  }, [dealerCenterId, isInitialized]);

  // Save dealerWebsiteUrl to localStorage
  useEffect(() => {
    if (!isInitialized) return;
    if (dealerWebsiteUrl) {
      localStorage.setItem('dealerWebsiteUrl', dealerWebsiteUrl);
    } else {
      localStorage.removeItem('dealerWebsiteUrl');
    }
  }, [dealerWebsiteUrl, isInitialized]);

  // Save expanded sections to localStorage
  useEffect(() => {
    if (!isInitialized) return;
    if (expandedSections.length > 0) {
      localStorage.setItem('expandedSections', JSON.stringify(expandedSections));
    } else {
      localStorage.removeItem('expandedSections');
    }
  }, [expandedSections, isInitialized]);

  // Function to clean URL - removes https://, http://, and trailing slashes
  const cleanUrl = (url: string): string => {
    return url
      .replace(/^https?:\/\//, '') // Remove http:// or https://
      .replace(/\/$/, '')           // Remove trailing slash
      .trim();
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleanedUrl = cleanUrl(e.target.value);
    setDealerWebsiteUrl(cleanedUrl);
    setValidationError(null); // Clear error when user types
  };

  // Toggle section expansion
  const toggleSection = (name: string) => {
    setExpandedSections(prev => 
      prev.includes(name) 
        ? prev.filter(section => section !== name)
        : [...prev, name]
    );
  };

  // Validate dealer website URL with MarketCheck API
  const validateDealerUrl = async (url: string): Promise<{ success: boolean; dealerId?: string; error?: string }> => {
    try {
      const normalizedUrl = cleanUrl(url);
      const response = await fetch(`/api/marketcheck/validate-dealer?url=${encodeURIComponent(normalizedUrl)}`);
      const data = await response.json();
      
      if (!response.ok) {
        return { success: false, error: data.message || 'Failed to validate dealer URL' };
      }
      
      if (!data.dealerId) {
        return { success: false, error: 'Dealer not found in database. Please contact support.' };
      }
      
      return { success: true, dealerId: data.dealerId };
    } catch (error) {
      return { success: false, error: 'Failed to validate dealer URL. Please try again.' };
    }
  };

  const submit = async () => {
    setIsValidating(true);
    setValidationError(null);

    try {
      let marketCheckDealerId: string | undefined;

      // Validate website URL if provided
      if (dealerWebsiteUrl) {
        const validation = await validateDealerUrl(dealerWebsiteUrl);
        
        if (!validation.success) {
          setValidationError(validation.error || 'Failed to validate dealer URL');
          setIsValidating(false);
          return;
        }
        
        marketCheckDealerId = validation.dealerId;
      }

      // Determine which integration to save based on filled fields
      let integrationDealer = "";
      if (dealerCenterId && dealerWebsiteUrl) {
        integrationDealer = "Both";
      } else if (dealerCenterId) {
        integrationDealer = "DealerCenter";
      } else if (dealerWebsiteUrl) {
        integrationDealer = "Website URL";
      }

      const update = await putCompany({ 
        integrationDealer,
        dealerCenterId: dealerCenterId || undefined,
        dealerWebsiteUrl: dealerWebsiteUrl ? cleanUrl(dealerWebsiteUrl) : undefined,
        marketCheckDealerId
      });
      
      if (update) {
        setStep(5);
      }
    } catch (error) {
      setValidationError('An error occurred. Please try again.');
    } finally {
      setIsValidating(false);
    }
  };

  // Validation: require at least one field to be filled
  const isNextDisabled = (!dealerCenterId && !dealerWebsiteUrl) || isValidating;

  return (
    <div className={cn("min-h-svh flex flex-col", theme === "dark" ? "bg-background" : "bg-[#F7F7F7]")}>
      <Header />

      <main className={cn("flex-1 w-full px-4 sm:px-6 py-10 sm:py-16", theme === "dark" ? "bg-background" : "bg-[#F7F7F7]")}>
        <div className="mx-auto w-full max-w-2xl flex flex-col gap-6 sm:gap-8">
          <h1 className={cn("text-2xl sm:text-3xl md:text-[35px] font-bold leading-tight md:leading-[45px] tracking-[-0.5px] text-center sm:text-left", theme === "dark" ? "text-white" : "text-[#424242]")}>
            Dealer Listing Integration
          </h1>

          <div className={cn("rounded-xl p-4 sm:p-8 flex flex-col gap-6 sm:gap-10 w-full", theme === "dark" ? "bg-[#070708]" : "bg-white")}>
            <h2 className={cn("text-base sm:text-xl font-bold", theme === "dark" ? "text-white" : "text-[#424242]")}>
              Choose Dealer Listing Software
            </h2>

            {/* Validation Error */}
            {validationError && (
              <div className={cn(
                "p-4 rounded-lg border",
                theme === "dark" 
                  ? "bg-red-950/20 border-red-900 text-red-400" 
                  : "bg-red-50 border-red-200 text-red-600"
              )}>
                <p className="text-sm">{validationError}</p>
              </div>
            )}

            <div className="space-y-4 sm:space-y-6">
              {mgmtIntegrations.map((integration, idx) => {
                const isExpanded = expandedSections.includes(integration.name);
                const hasLogo = 'logo' in integration;
                const hasIcon = 'icon' in integration;
                const isFilled = integration.name === "DealerCenter" ? !!dealerCenterId : !!dealerWebsiteUrl;

                return (
                  <div key={idx} className="space-y-4">
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => toggleSection(integration.name)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          toggleSection(integration.name);
                        }
                      }}
                      className={cn(
                        "w-full rounded-lg border cursor-pointer transition-all p-4 sm:p-6",
                        "flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4",
                        isExpanded || isFilled
                          ? theme === "dark" ? "border-[#008CFF] bg-[#282828]" : "border-[#008CFF] bg-white"
                          : theme === "dark" ? "border-[#737373] bg-[#282828] hover:border-[#008CFF]" : "border-[#E2E2E2] bg-white hover:border-[#008CFF]"
                      )}
                    >
                      <div className="flex items-center gap-4 sm:gap-6 min-w-0 flex-1">
                        <div className={cn("w-12 h-12 sm:w-14 sm:h-14 rounded-lg border flex items-center justify-center shrink-0", theme === "dark" ? "border-[#737373] bg-[#282828]" : "border-[#E2E2E2] bg-white")}>
                          {hasLogo && integration.logo && (
                            <Image 
                              src={integration.logo} 
                              alt={integration.name} 
                              width={42} 
                              height={42} 
                              className="object-contain" 
                            />
                          )}
                          {hasIcon && integration.icon && (
                            <integration.icon 
                              className={cn(
                                "w-6 h-6",
                                theme === "dark" ? "text-[#B1B1B1]" : "text-[#596780]"
                              )} 
                            />
                          )}
                        </div>
                        <span className={cn("text-base sm:text-lg font-medium truncate", theme === "dark" ? "text-white" : "text-[#424242]")}>
                          {integration.name}
                        </span>
                      </div>
                      
                      {/* Chevron indicator */}
                      <ChevronDown 
                        className={cn(
                          "w-5 h-5 transition-transform shrink-0",
                          isExpanded ? "rotate-180" : "",
                          theme === "dark" ? "text-[#B1B1B1]" : "text-[#596780]"
                        )}
                      />
                    </div>

                    {/* DealerCenter ID Input */}
                    {isExpanded && integration.name === "DealerCenter" && (
                      <div className="pl-0 sm:pl-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="flex flex-col gap-2">
                          <label htmlFor="dealerCenterId" className={cn("text-sm font-medium", theme === "dark" ? "text-[#B1B1B1]" : "text-[#596780]")}>
                            Enter DealerCenter ID
                          </label>
                          <input
                            id="dealerCenterId"
                            type="text"
                            value={dealerCenterId}
                            onChange={(e) => setDealerCenterId(e.target.value)}
                            placeholder="12345678"
                            className={cn(
                              "w-full px-4 py-3 rounded-lg border transition-all text-base",
                              "focus:outline-none focus:ring-2 focus:ring-[#008CFF] focus:border-transparent",
                              theme === "dark"
                                ? "bg-[#1f1f1f] border-[#737373] text-white placeholder:text-[#737373]"
                                : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
                            )}
                          />
                        </div>
                      </div>
                    )}

                    {/* Website URL Input */}
                    {isExpanded && integration.name === "Website URL" && (
                      <div className="pl-0 sm:pl-4 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="flex flex-col gap-2">
                          <label htmlFor="dealerWebsiteUrl" className={cn("text-sm font-medium", theme === "dark" ? "text-[#B1B1B1]" : "text-[#596780]")}>
                            Enter Your Dealership Website URL
                          </label>
                          <input
                            id="dealerWebsiteUrl"
                            type="text"
                            value={dealerWebsiteUrl}
                            onChange={handleUrlChange}
                            placeholder="my-dealership.com"
                            className={cn(
                              "w-full px-4 py-3 rounded-lg border transition-all text-base",
                              "focus:outline-none focus:ring-2 focus:ring-[#008CFF] focus:border-transparent",
                              theme === "dark"
                                ? "bg-[#1f1f1f] border-[#737373] text-white placeholder:text-[#737373]"
                                : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
                            )}
                          />
                          <p className={cn("text-xs", theme === "dark" ? "text-[#737373]" : "text-[#B1B1B1]")}>
                            Enter your website domain (for example, "muller-honda.com")
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row sm:justify-end gap-3 pt-2 sm:pt-4">
              <Button
                onClick={submit}
                disabled={isNextDisabled}
                className="w-full sm:w-auto px-7 h-12 rounded-[30px] bg-[#008CFF] text-white font-medium text-base hover:bg-[#0077d9] disabled:opacity-50"
              >
                {isValidating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Validating...
                  </>
                ) : (
                  "Next"
                )}
              </Button>
            </div>
          </div>
        </div>
      </main>

      <footer className={cn("w-full border-t px-4 sm:px-10 py-4 sm:py-5", theme === "dark" ? "bg-background border-[#282828]" : "bg-[#F7F7F7] border-gray-200")}>
        <div className="mx-auto max-w-2xl flex flex-col sm:flex-row sm:items-center sm:justify-center gap-2 sm:gap-7 text-center">
          <p className={cn("text-sm sm:text-base font-outfit", theme === "dark" ? "text-[#B1B1B1]" : "text-[#596780]")}>
            Copyright © 2026 OutTheDoor- All Rights Reserved
          </p>
          <div className={cn("hidden sm:block h-7 border-l", theme === "dark" ? "border-[#B1B1B1]" : "border-[#596780]")} />
          <a href="#" className={cn("text-sm sm:text-base font-outfit transition-colors", theme === "dark" ? "text-[#B1B1B1] hover:text-white" : "text-[#596780] hover:text-[#424242]")}>
            Privacy Policy
          </a>
        </div>
      </footer>
    </div>
  );
};

export default ManagementSoftware;
