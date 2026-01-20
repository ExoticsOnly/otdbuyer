"use client"

import { useRouter } from 'next/navigation';
import { useState, useEffect, useMemo, useRef } from 'react';
import Image from "next/image";
import React from "react";
import Header from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { Search, Sparkles } from "lucide-react";

// Helper function to normalize strings for comparison
const normalize = (s?: string | null) => s?.toLowerCase().trim() ?? "";

function formatMakeLabel(raw: string) {
  const s = raw.trim();
  if (!s) return s;

  const parts = s.split(/([ -])/g); // keep spaces/hyphens
  return parts
    .map((p) => {
      if (p === " " || p === "-") return p;
      const token = p.trim();
      if (!token) return p;

      if (/^[a-z0-9]+$/i.test(token) && token.length <= 3) return token.toUpperCase();
      return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
    })
    .join("");
}

// Helper function to extract model name from full string
const extractModelName = (fullModelString: string, makeName?: string): string => {
  if (!fullModelString) return fullModelString;

  let cleaned = fullModelString.trim();

  // Remove leading year (4 digits at the start)
  cleaned = cleaned.replace(/^\d{4}\s+/i, '');

  // Remove make name if provided
  if (makeName) {
    const makePattern = new RegExp(`^${makeName}\\s+`, 'i');
    cleaned = cleaned.replace(makePattern, '');
  }

  return cleaned.trim();
};

const Hero = () => {
  const [aiInput, setAiInput] = useState('');
  const [condition, setCondition] = useState('');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [price, setPrice] = useState('');
  const [allListings, setAllListings] = useState<any[]>([]);
  const [isLoadingListings, setIsLoadingListings] = useState(false);
  const router = useRouter();

  // Fetch all listings on mount
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    setIsLoadingListings(true);
    fetch('/api/listings', { signal: controller.signal, cache: 'no-store' })
      .then((r) => r.json())
      .then((all) => {
        console.log('API Response:', all);
        console.log('Is Array?', Array.isArray(all));

        // Extract the actual array from the response
        const listingsArray = all.listings || all.data || all.results || [];

        if (!cancelled) setAllListings(listingsArray);
      })


      .catch((e) => {
        if (!cancelled && e.name !== 'AbortError') {
          console.error('Failed to load listings:', e);
        }
      })
      .finally(() => {
        if (!cancelled) setIsLoadingListings(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  // Compute dynamic makes (deduped case-insensitively)
  const availableMakes = useMemo(() => {
    const makeAgg = new Map<string, { label: string; count: number }>();

    allListings && allListings.forEach((item) => {
      if (!item.make) return;

      const key = normalize(item.make);
      if (!key) return;

      const prev = makeAgg.get(key);
      if (!prev) {
        makeAgg.set(key, { label: formatMakeLabel(item.make), count: 1 });
      } else {
        makeAgg.set(key, { ...prev, count: prev.count + 1 });
      }
    });

    const items = Array.from(makeAgg.entries()).map(([value, v]) => ({
      value,          // normalized make, e.g. "mercedes-benz"
      label: v.label, // display label, e.g. "Mercedes-Benz"
      count: v.count,
    }));

    items.sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: "base" }));
    return items;
  }, [allListings]);

  // Compute dynamic models based on selected make
  const availableModels = useMemo(() => {
    if (!make) return [];

    const modelMap = new Map<string, { cleanName: string; originalName: string }>();

    // Find the display label for the selected make
    const selectedMake = availableMakes.find(m => m.value === normalize(make));
    const makeDisplayName = selectedMake?.label || make;

    allListings && allListings.forEach((item) => {
      if (normalize(item.make) === normalize(make) && item.model) {
        const originalModelName = item.model;
        const cleanedModelName = extractModelName(originalModelName, makeDisplayName);

        if (cleanedModelName) {
          const key = normalize(cleanedModelName);
          if (!modelMap.has(key)) {
            modelMap.set(key, {
              cleanName: cleanedModelName,
              originalName: originalModelName
            });
          }
        }
      }
    });

    const models = Array.from(modelMap.values())
      .map(m => m.cleanName)
      .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));

    // Remove duplicates (case-insensitive)
    return Array.from(new Set(models.map(m => normalize(m))))
      .map(normalizedModel => models.find(m => normalize(m) === normalizedModel)!)
      .filter(Boolean);
  }, [allListings, make, availableMakes]);

  // Reset model when make changes
  useEffect(() => {
    if (make) {
      const isModelValid = availableModels.length > 0 &&
        availableModels.some(m => normalize(m) === normalize(model));

      if (!isModelValid) {
        setModel('');
      }
    } else {
      setModel('');
    }
  }, [make, availableModels]);



  const handleSearch = () => {
    const filters = [];

    // Only add condition filter if a specific condition is selected (not "any-condition")
    if (condition && condition !== "any-condition") {
      filters.push({ condition });
    }

    if (make) filters.push({ make });
    if (model) filters.push({ model });

    // Only add price filter if a specific range is selected (not "any-price")
    if (price && price !== "any-price") {
      const [min, max] = price.split('-').map(Number);
      filters.push({
        price: {
          min: min || 0,
          max: max || 999999
        }
      });
    }

    if (filters.length === 0) {
      router.push('/find-your-car', { scroll: false });
      return;
    }

    const searchKeys = encodeURIComponent(JSON.stringify(filters));
    router.push(`/find-your-car?searchKeys=${searchKeys}`, { scroll: false });
  };



  // In the component with the Sparkles input
  const handleAiSearch = () => {
    if (!aiInput.trim()) return;

    // Clear any existing chat history
    localStorage.removeItem('chatMessages');

    // Navigate to chat with initial message
    router.push(`/chat?initial=${encodeURIComponent(aiInput)}`);
  };

  // Placeholder suggestions
  const PLACEHOLDER_SUGGESTIONS = [
    "I want a car with less than 50k miles",
    "I want a sports car under $40,000",
    "Show me family SUVs with 3 rows",
    "I need a fuel-efficient hybrid for commuting",
    "Find me a luxury sedan from 2022",
    "Affordable trucks for towing under $30k",
  ];

  // State variables
  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Animation effect
  useEffect(() => {
    // Start after 1 second
    const startDelay = setTimeout(() => {
      intervalRef.current = setInterval(() => {
        setIsAnimating(true);

        // After animation completes, update index
        setTimeout(() => {
          setActiveIndex((prev) => (prev + 1) % PLACEHOLDER_SUGGESTIONS.length);
          setIsAnimating(false);
        }, 300); // Animation duration
      }, 3000); // Change every 3 seconds
    }, 1000);

    return () => {
      clearTimeout(startDelay);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <>
      <Header />
      <section className="relative overflow-hidden bg-white dark:bg-background pb-12 pt-20 sm:pt-10 sm:pb-16 lg:pb-10 lg:pt-5 xl:pb-30 xl:pt-5 flex items-center justify-center min-h-screen">
        <div className="container relative z-10 flex items-center justify-center px-3 sm:px-4 md:px-6 lg:px-8">
          <div className="relative w-full max-w-[95vw] rounded-2xl sm:rounded-[24px] bg-[#F7F7F7] dark:bg-card px-4 sm:px-6 md:px-8 lg:px-12 xl:px-16 pb-12 sm:pb-16 md:pb-20 lg:pb-[80px] xl:pb-[120px] pt-6 sm:pt-8 shadow-xl overflow-hidden">
            {/* Background grid pattern */}
            <div className="absolute inset-0 pointer-events-none opacity-30">
              <svg
                width="100%"
                height="100%"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full"
                preserveAspectRatio="none"
              >
                <defs>
                  <pattern
                    id="grid"
                    width="80"
                    height="80"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 80 0 L 0 0 0 80"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1"
                      className="text-gray-300 dark:text-muted"
                    />
                  </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#grid)" />
              </svg>
            </div>

            <div className="relative z-10 mx-auto w-full sm:max-w-[90%] md:max-w-[85%] lg:max-w-[75%] xl:max-w-[70%] mb-6 sm:mb-8 mt-4 sm:mt-8 md:mt-16 lg:mt-25">
              <h1 className="mb-6 sm:mb-8 md:mb-[35px] text-center font-satoshi text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-[58px] font-bold leading-tight tracking-tight text-black dark:text-foreground xl:leading-[1.12]">
                Drive Into a Better Future
              </h1>

              <div className="mb-3 sm:mb-4 rounded-lg bg-white dark:bg-secondary p-3 sm:p-4 md:p-6">
                <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {/* Condition */}
                  {/* Condition */}
                  <Select
                    value={condition}
                    onValueChange={(value) => {
                      if (value === "any-condition") {
                        setCondition('');
                      } else {
                        setCondition(value);
                      }
                    }}
                  >
                    <SelectTrigger className="w-full h-11 sm:h-10 bg-gray-100 dark:bg-muted border-gray-300 dark:border-gray-400 text-black dark:text-foreground text-base sm:text-sm">
                      <SelectValue placeholder="Any Condition" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any-condition">Any Condition</SelectItem>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="used">Used</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Make - Dynamic */}
                  <Select
                    value={make}
                    onValueChange={(value) => {
                      // If "all-makes" is selected, clear the make
                      if (value === "all-makes") {
                        setMake('');
                      } else {
                        setMake(value);
                      }
                    }}
                    disabled={isLoadingListings}
                  >
                    <SelectTrigger className="w-full h-11 sm:h-10 bg-gray-100 dark:bg-muted border-gray-300 dark:border-gray-400 text-black dark:text-foreground text-base sm:text-sm">
                      <SelectValue placeholder={isLoadingListings ? "Loading..." : "All Makes"} />
                    </SelectTrigger>

                    <SelectContent className="max-h-[300px]">
                      {/* Add "All Makes" option at the top */}
                      <SelectItem value="all-makes">All Makes</SelectItem>

                      {availableMakes.length > 0 ? (
                        availableMakes.map((m) => (
                          <SelectItem key={m.value} value={m.value}>
                            {m.label}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-makes" disabled>
                          No makes available
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>

                  {/* Model - Dynamic and dependent on Make */}
                  <Select
                    value={model}
                    onValueChange={(value) => {
                      // If "all-models" is selected, clear the model
                      if (value === "all-models") {
                        setModel('');
                      } else {
                        setModel(value);
                      }
                    }}
                    disabled={isLoadingListings}
                  >
                    <SelectTrigger className="w-full h-11 sm:h-10 bg-gray-100 dark:bg-muted border-gray-300 dark:border-gray-400 text-black dark:text-foreground text-base sm:text-sm">
                      <SelectValue
                        placeholder={
                          isLoadingListings
                            ? "Loading..."
                            : !make && availableModels.length === 0
                              ? "All Models"
                              : make && availableModels.length === 0
                                ? "No models available"
                                : "All Models"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
                      {/* Add "All Models" option at the top when make is selected */}
                      {make && availableModels.length > 0 && (
                        <SelectItem value="all-models">All Models</SelectItem>
                      )}

                      {availableModels.length > 0 ? (
                        availableModels.map((modelName) => (
                          <SelectItem key={modelName} value={modelName}>
                            {modelName}
                          </SelectItem>
                        ))
                      ) : (
                        <SelectItem value="no-models" disabled>
                          {!make ? "Select a make first" : "No models available"}
                        </SelectItem>
                      )}
                    </SelectContent>
                  </Select>


                  {/* Price */}
                  {/* Price */}
                  <Select value={price} onValueChange={setPrice}>
                    <SelectTrigger className="w-full h-11 sm:h-10 bg-gray-100 dark:bg-muted border-gray-300 dark:border-gray-400 text-black dark:text-foreground text-base sm:text-sm">
                      <SelectValue placeholder="Any Price" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="any-price">Any Price</SelectItem>
                      <SelectItem value="0-10000">Under $10,000</SelectItem>
                      <SelectItem value="10000-20000">$10,000 - $20,000</SelectItem>
                      <SelectItem value="20000-30000">$20,000 - $30,000</SelectItem>
                      <SelectItem value="30000-50000">$30,000 - $50,000</SelectItem>
                      <SelectItem value="50000-75000">$50,000 - $75,000</SelectItem>
                      <SelectItem value="75000-100000">$75,000 - $100,000</SelectItem>
                      <SelectItem value="100000-999999">$100,000+</SelectItem>
                    </SelectContent>
                  </Select>

                </div>

                <Button
                  className="mt-3 sm:mt-4 w-full h-11 sm:h-10 bg-[#008CFF] hover:bg-[#0077d9] text-white text-base sm:text-sm"
                  size="lg"
                  onClick={handleSearch}
                  disabled={isLoadingListings}
                >
                  <Search className="mr-2 h-5 w-5" />
                  {isLoadingListings ? "Loading..." : "Search"}
                </Button>
              </div>

              {/* AI Search Card */}
              <div className="rounded-lg bg-white dark:bg-secondary p-3 sm:p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center">

                  <div className="relative flex-1">
                    <Sparkles className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 dark:text-muted-foreground z-10" />

                    {/* Animated placeholder container - ONLY show when input is empty */}
                    {!aiInput && (
                      <div className="absolute left-10 right-3 top-0 bottom-0 flex items-center pointer-events-none overflow-hidden">
                        <span
                          className={`block w-full text-sm text-gray-500 dark:text-muted-foreground transition-all duration-300 ease-out ${isAnimating
                            ? 'translate-y-full opacity-0'  // Old text slides DOWN
                            : '-translate-y-full opacity-0 animate-[slideInFromTop_0.3s_ease-out_forwards]'  // New text comes from ABOVE
                            }`}
                        >
                          {PLACEHOLDER_SUGGESTIONS[activeIndex]}
                        </span>
                      </div>
                    )}

                    <Input
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAiSearch())}
                      placeholder=" " // Empty placeholder since we show our own
                      className="bg-gray-100 dark:bg-muted border-gray-300 dark:border-border pl-10 h-11 sm:h-10 text-base sm:text-sm text-black dark:text-foreground placeholder:text-transparent"
                      onFocus={() => {
                        // Pause animation on focus
                        if (intervalRef.current) {
                          clearInterval(intervalRef.current);
                          intervalRef.current = null;
                        }
                      }}
                      onBlur={() => {
                        // Resume animation on blur if empty
                        if (!intervalRef.current && !aiInput) {
                          intervalRef.current = setInterval(() => {
                            setIsAnimating(true);
                            setTimeout(() => {
                              setActiveIndex((prev) => (prev + 1) % PLACEHOLDER_SUGGESTIONS.length);
                              setIsAnimating(false);
                            }, 300);
                          }, 3000);
                        }
                      }}
                    />
                  </div>

                  <style jsx global>{`
  @keyframes slideInFromTop {
    from {
      transform: translateY(-100%);
      opacity: 0;
    }
    to {
      transform: translateY(0);
      opacity: 1;
    }
  }
`}</style>

                  <Button
                    className="bg-[#008CFF] hover:bg-[#0077d9] text-white w-full md:w-auto h-11 sm:h-10 text-base sm:text-sm shrink-0"
                    onClick={handleAiSearch}
                  >
                    <Search className="mr-2 h-5 w-5" />
                    Search
                  </Button>
                </div>
              </div>
            </div>

            {/* Car Image */}
            <div className="relative z-10 mt-6 sm:mt-8 flex justify-center items-center overflow-hidden rounded-lg bg-[#F7F7F7] dark:bg-card">
              <div className="relative flex justify-center items-center w-full translate-x-8 sm:translate-x-16 md:translate-x-24 lg:translate-x-32 xl:translate-x-36 py-4 sm:py-6 md:py-8">
                <Image
                  src="/images/hero/car.png"
                  alt="Luxury Sports Car"
                  width={1100}
                  height={600}
                  className="object-contain max-w-full h-auto dark:mix-blend-lighten dark:opacity-90"
                  style={{ objectPosition: 'center' }}
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Hero;
