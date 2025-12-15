"use client"

import { useRouter } from 'next/navigation';
import { useState, useEffect, useMemo } from 'react';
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
        if (!cancelled) setAllListings(all);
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

  // Compute dynamic makes
  // Compute dynamic makes (deduped case-insensitively)
  const availableMakes = useMemo(() => {
    const makeAgg = new Map<string, { label: string; count: number }>();

    allListings.forEach((item) => {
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

    const modelMap = new Map<string, number>();

    allListings.forEach((item) => {
      if (normalize(item.make) === normalize(make) && item.model) {
        // Extract model name (item.model might be "YYYY Make Model")
        const modelName = item.model;
        if (modelName) {
          modelMap.set(modelName, (modelMap.get(modelName) ?? 0) + 1);
        }
      }
    });

    return Array.from(modelMap.keys()).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" })
    );
  }, [allListings, make]);

  // Reset model when make changes
  useEffect(() => {
    if (make) {
      // Check if current model is still valid for the new make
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

    if (condition) filters.push({ condition });
    if (make) filters.push({ make });
    if (model) filters.push({ model });

    if (price) {
      const [min, max] = price.split('-').map(Number);
      filters.push({
        price: {
          min: min || 0,
          max: max || 200000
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

  const handleAiSearch = () => {
    if (!aiInput.trim()) return;
    router.push(`/chat?initial=${encodeURIComponent(aiInput.trim())}`);
  };

  return (
    <>
      <Header />
      <section className="relative overflow-hidden bg-white dark:bg-background pb-20 pt-5 lg:pb-10 lg:pt-5 xl:pb-30 xl:pt-5 flex items-center justify-center min-h-screen">
        <div className="container relative z-10 flex items-center justify-center px-4 md:px-6 lg:px-8">
          <div className="relative w-[95vw] min-w-[95vw] rounded-[24px] bg-[#F7F7F7] dark:bg-card px-8 pb-[80px] pt-8 shadow-xl md:px-12 lg:px-16 xl:pb-[120px] overflow-hidden">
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

            <div className="relative z-10 mx-auto max-w-[70%] mb-8 mt-25">
              <h1 className="mb-[35px] text-center font-satoshi text-4xl font-bold leading-tight tracking-tight text-black dark:text-foreground md:text-5xl lg:text-6xl xl:text-[58px] xl:leading-[1.12]">
                Drive Into a Better Future
              </h1>

              <div className="mb-4 rounded-lg bg-white dark:bg-secondary p-4 md:p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {/* Condition */}
                  <Select value={condition} onValueChange={setCondition}>
                    <SelectTrigger className="w-full bg-gray-100 dark:bg-muted border-gray-300 dark:border-gray-400 text-black dark:text-foreground">
                      <SelectValue placeholder="Condition" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="used">Used</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Make - Dynamic */}
                  <Select
                    value={make}
                    onValueChange={(value) => {
                      setMake(value); // now this will be normalized like "bmw"
                    }}
                    disabled={isLoadingListings}
                  >
                    <SelectTrigger className="w-full bg-gray-100 dark:bg-muted border-gray-300 dark:border-gray-400 text-black dark:text-foreground">
                      <SelectValue placeholder={isLoadingListings ? "Loading..." : "Any Makes"} />
                    </SelectTrigger>

                    <SelectContent className="max-h-[300px]">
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
                    onValueChange={setModel}
                    disabled={!make || isLoadingListings || availableModels.length === 0}
                  >
                    <SelectTrigger className="w-full bg-gray-100 dark:bg-muted border-gray-300 dark:border-gray-400 text-black dark:text-foreground">
                      <SelectValue
                        placeholder={
                          !make
                            ? "Select Make first"
                            : isLoadingListings
                              ? "Loading..."
                              : availableModels.length === 0
                                ? "No models available"
                                : "Any Models"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent className="max-h-[300px]">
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
                  <Select value={price} onValueChange={setPrice}>
                    <SelectTrigger className="w-full bg-gray-100 dark:bg-muted border-gray-300 dark:border-gray-400 text-black dark:text-foreground">
                      <SelectValue placeholder="Price" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0-10000">Under $10,000</SelectItem>
                      <SelectItem value="10000-20000">$10,000 - $20,000</SelectItem>
                      <SelectItem value="20000-30000">$20,000 - $30,000</SelectItem>
                      <SelectItem value="30000-200000">$30,000+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  className="mt-4 w-full bg-[#008CFF] hover:bg-[#0077d9] text-white"
                  size="lg"
                  onClick={handleSearch}
                  disabled={isLoadingListings}
                >
                  <Search className="mr-2 h-5 w-5" />
                  {isLoadingListings ? "Loading..." : "Search"}
                </Button>
              </div>

              {/* AI Search Card */}
              <div className="rounded-lg bg-white dark:bg-secondary p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center">
                  <div className="relative flex-1">
                    <Sparkles className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500 dark:text-muted-foreground" />
                    <Input
                      value={aiInput}
                      onChange={(e) => setAiInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAiSearch())}
                      placeholder="Not sure what your looking for? Get Ai recommendations"
                      className="bg-gray-100 dark:bg-muted border-gray-300 dark:border-border pl-10 text-black dark:text-foreground placeholder:text-gray-500 dark:placeholder:text-muted-foreground"
                    />
                  </div>
                  <Button className="bg-[#008CFF] hover:bg-[#0077d9] text-white md:w-auto shrink-0" onClick={handleAiSearch}>
                    <Search className="mr-2 h-5 w-5" />
                    Search
                  </Button>
                </div>
              </div>
            </div>

            {/* Car Image */}
            <div className="relative z-10 mt-8 flex justify-center items-center overflow-hidden rounded-lg bg-[#F7F7F7] dark:bg-card">
              <div className="relative flex justify-center items-center w-full translate-x-28 md:translate-x-32 lg:translate-x-36 py-8">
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
