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
import { Search, Sparkles, ChevronLeft, ChevronRight } from "lucide-react";

const normalize = (s?: string | null) => s?.toLowerCase().trim() ?? "";

function formatMakeLabel(raw: string) {
  const s = raw.trim();
  if (!s) return s;
  const parts = s.split(/([ -])/g);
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

const extractModelName = (fullModelString: string, makeName?: string): string => {
  if (!fullModelString) return fullModelString;
  let cleaned = fullModelString.trim();
  cleaned = cleaned.replace(/^\d{4}\s+/i, '');
  if (makeName) {
    const makePattern = new RegExp(`^${makeName}\\s+`, 'i');
    cleaned = cleaned.replace(makePattern, '');
  }
  return cleaned.trim();
};

const getCreditScoreAPR = (scoreId: string): number => {
  const aprMap: Record<string, number> = {
    "rebuilding": 12.99,
    "fair": 9.49,
    "good": 7.49,
    "excellent": 5.99,
  };
  return aprMap[scoreId] || 7.49;
};

// Affordability Calculator Component
function AffordabilityCalculator() {
  const router = useRouter();

  const [monthlyPayment, setMonthlyPayment] = useState(500);
  const [downPayment, setDownPayment] = useState(5000);
  const [tradeInValue, setTradeInValue] = useState(0);
  const [loanTerm, setLoanTerm] = useState(60);
  const [creditScore, setCreditScore] = useState("good");
  const [zipCode, setZipCode] = useState("");
  const [taxData, setTaxData] = useState<any>(null);
  const [taxLoading, setTaxLoading] = useState(false);

  const [monthlyInput, setMonthlyInput] = useState("500");
  const [downPaymentInput, setDownPaymentInput] = useState("5000");
  const [tradeInInput, setTradeInInput] = useState("0");

  const loanTerms = [48, 60, 72];
  const creditScores = [
    { id: "excellent", label: "Excellent", range: "750+" },
    { id: "good", label: "Good", range: "680-719" },
    { id: "fair", label: "Fair", range: "620-679" },
    { id: "rebuilding", label: "Needs Work", range: "<620" }
  ];

  // Read ZIP code from localStorage on mount
  useEffect(() => {
    const storedZip = localStorage.getItem("userZipCode") || "";
    setZipCode(storedZip);
  }, []);

  // Fetch tax data when zipCode changes
  useEffect(() => {
    const fetchTaxData = async () => {
      if (!zipCode || !/^\d{5}$/.test(zipCode)) {
        setTaxData({
          combinedTaxRate: 0.08,
          registrationFee: 400,
          state: "Unknown",
          city: null,
        });
        return;
      }

      const cacheKey = `taxData_${zipCode}`;
      const cachedTaxData = localStorage.getItem(cacheKey);

      if (cachedTaxData) {
        try {
          setTaxData(JSON.parse(cachedTaxData));
          return;
        } catch {
          // ignore cache parse failure and refetch
        }
      }

      setTaxLoading(true);
      try {
        const response = await fetch(`/api/taxes/by-zip?zipCode=${zipCode}`);
        const result = await response.json();

        if (result?.success) {
          setTaxData(result.data);
          localStorage.setItem(cacheKey, JSON.stringify(result.data));
        } else {
          setTaxData({
            combinedTaxRate: 0.08,
            registrationFee: 400,
            state: "Unknown",
            city: null,
          });
        }
      } catch (error) {
        console.error("Error fetching tax data:", error);
        setTaxData({
          combinedTaxRate: 0.08,
          registrationFee: 400,
          state: "Unknown",
          city: null,
        });
      } finally {
        setTaxLoading(false);
      }
    };

    fetchTaxData();
  }, [zipCode]);

  const apr = getCreditScoreAPR(creditScore);
  const monthlyRate = apr / 100 / 12;

  const maxLoanAmount = monthlyRate === 0
    ? monthlyPayment * loanTerm
    : (monthlyPayment * (Math.pow(1 + monthlyRate, loanTerm) - 1)) /
    (monthlyRate * Math.pow(1 + monthlyRate, loanTerm));

  const affordableListingPrice = maxLoanAmount + downPayment + tradeInValue;
  const salesTax = taxData ? Math.round(affordableListingPrice * taxData.combinedTaxRate) : Math.round(affordableListingPrice * 0.08);
  const registrationFee = taxData?.registrationFee || 400;
  const affordableOTDPrice = Math.round(affordableListingPrice + salesTax + registrationFee);
  const conservativeListingPrice = affordableListingPrice * 0.90;
  const stretchListingPrice = affordableListingPrice * 1.10;

  useEffect(() => {
    setMonthlyInput(monthlyPayment.toFixed(0));
  }, [monthlyPayment]);

  useEffect(() => {
    setDownPaymentInput(downPayment.toFixed(0));
  }, [downPayment]);

  useEffect(() => {
    setTradeInInput(tradeInValue.toFixed(0));
  }, [tradeInValue]);

  const handleMonthlyPaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    setMonthlyInput(value);
    const numValue = parseFloat(value) || 0;
    setMonthlyPayment(numValue);
  };

  const handleDownPaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    setDownPaymentInput(value);
    const numValue = parseFloat(value) || 0;
    setDownPayment(numValue);
  };

  const handleTradeInChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9]/g, "");
    setTradeInInput(value);
    const numValue = parseFloat(value) || 0;
    setTradeInValue(numValue);
  };

  const handlePrevTerm = () => {
    const currentIndex = loanTerms.indexOf(loanTerm);
    if (currentIndex > 0) {
      setLoanTerm(loanTerms[currentIndex - 1]);
    }
  };

  const handleNextTerm = () => {
    const currentIndex = loanTerms.indexOf(loanTerm);
    if (currentIndex < loanTerms.length - 1) {
      setLoanTerm(loanTerms[currentIndex + 1]);
    }
  };

  const handleFindVehicles = () => {
    const filters = [{
      price: {
        min: Math.floor(conservativeListingPrice),
        max: Math.ceil(stretchListingPrice)
      }
    }];

    const searchKeys = encodeURIComponent(JSON.stringify(filters));
    router.push(`/find-your-car?searchKeys=${searchKeys}`, { scroll: false });
  };

  const currentTermIndex = loanTerms.indexOf(loanTerm);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full max-w-5xl mx-auto">
      {/* Left Side - Budget Input */}
      <div className="flex flex-col items-start gap-4 w-full bg-white dark:bg-[#282828] border border-[#E9E9E9] dark:border-[#424242] rounded-lg p-4 sm:p-5">
        <h3
          className="text-lg sm:text-xl font-semibold text-[#070708] dark:text-[#FFFFFF]"
          style={{
            fontFamily: "Satoshi, sans-serif",
            letterSpacing: "-0.5px",
          }}
        >
          Your Budget Details
        </h3>

        {/* Monthly Payment Target */}
        <div className="flex flex-col items-start gap-1.5 w-full">
          <label
            className="text-xs font-medium text-[#424242] dark:text-[#D1D1D1]"
            style={{
              fontFamily: "Satoshi, sans-serif",
            }}
          >
            Monthly Payment Target
          </label>

          <div className="relative w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#737373] dark:text-[#B1B1B1] text-sm">
              $
            </span>
            <input
              type="text"
              value={monthlyInput}
              onChange={handleMonthlyPaymentChange}
              className="w-full pl-7 pr-3 py-2 bg-[#F7F7F7] dark:bg-[#1F1F1F] border border-[#E9E9E9] dark:border-[#424242] rounded-lg text-[#070708] dark:text-[#FFFFFF] text-sm focus:outline-none focus:ring-2 focus:ring-[#008CFF] focus:border-transparent"
              style={{
                fontFamily: "Satoshi, sans-serif",
              }}
            />
          </div>
        </div>

        {/* Down Payment */}
        <div className="flex flex-col items-start gap-1.5 w-full">
          <label
            className="text-xs font-medium text-[#424242] dark:text-[#D1D1D1]"
            style={{
              fontFamily: "Satoshi, sans-serif",
            }}
          >
            Down Payment
          </label>

          <div className="relative w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#737373] dark:text-[#B1B1B1] text-sm">
              $
            </span>
            <input
              type="text"
              value={downPaymentInput}
              onChange={handleDownPaymentChange}
              className="w-full pl-7 pr-3 py-2 bg-[#F7F7F7] dark:bg-[#1F1F1F] border border-[#E9E9E9] dark:border-[#424242] rounded-lg text-[#070708] dark:text-[#FFFFFF] text-sm focus:outline-none focus:ring-2 focus:ring-[#008CFF] focus:border-transparent"
              style={{
                fontFamily: "Satoshi, sans-serif",
              }}
            />
          </div>
        </div>

        {/* Trade-in Value */}
        <div className="flex flex-col items-start gap-1.5 w-full">
          <label
            className="text-xs font-medium text-[#424242] dark:text-[#D1D1D1]"
            style={{
              fontFamily: "Satoshi, sans-serif",
            }}
          >
            Trade-in Value
          </label>

          <div className="relative w-full">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#737373] dark:text-[#B1B1B1] text-sm">
              $
            </span>
            <input
              type="text"
              value={tradeInInput}
              onChange={handleTradeInChange}
              placeholder="0"
              className="w-full pl-7 pr-3 py-2 bg-[#F7F7F7] dark:bg-[#1F1F1F] border border-[#E9E9E9] dark:border-[#424242] rounded-lg text-[#070708] dark:text-[#FFFFFF] text-sm focus:outline-none focus:ring-2 focus:ring-[#008CFF] focus:border-transparent placeholder:text-[#737373] dark:placeholder:text-[#7A7A7A]"
              style={{
                fontFamily: "Satoshi, sans-serif",
              }}
            />
          </div>
        </div>

        {/* Loan Term */}
        <div className="flex flex-col items-start gap-2 w-full">
          <div className="flex justify-between items-center w-full">
            <label
              className="text-xs font-medium text-[#424242] dark:text-[#D1D1D1]"
              style={{
                fontFamily: "Satoshi, sans-serif",
              }}
            >
              Loan Term
            </label>
            <div className="flex gap-1.5">
              <button
                onClick={handlePrevTerm}
                disabled={currentTermIndex === 0}
                className="p-0.5 text-[#737373] dark:text-[#B1B1B1] hover:text-[#424242] dark:hover:text-[#D1D1D1] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label="Previous loan term"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={handleNextTerm}
                disabled={currentTermIndex === loanTerms.length - 1}
                className="p-0.5 text-[#737373] dark:text-[#B1B1B1] hover:text-[#424242] dark:hover:text-[#D1D1D1] disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                aria-label="Next loan term"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1.5 w-full">
            {loanTerms.map((term) => (
              <button
                key={term}
                onClick={() => setLoanTerm(term)}
                className={`py-2.5 rounded-lg text-xs font-medium transition-all ${loanTerm === term
                    ? "bg-[#008CFF] text-white shadow-md"
                    : "bg-[#F7F7F7] dark:bg-[#1F1F1F] text-[#424242] dark:text-[#D1D1D1] border border-[#E9E9E9] dark:border-[#424242] hover:bg-[#E9E9E9] dark:hover:bg-[#282828]"
                  }`}
                style={{
                  fontFamily: "Satoshi, sans-serif",
                }}
              >
                <div className="font-bold text-sm">{term}</div>
                <div className={`text-[10px] mt-0.5 ${loanTerm === term ? "text-white/80" : "text-[#737373] dark:text-[#7A7A7A]"
                  }`}>
                  months ({Math.round(term / 12)}y)
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Credit Score Range */}
        <div className="flex flex-col items-start gap-2 w-full">
          <label
            className="text-xs font-medium text-[#424242] dark:text-[#D1D1D1]"
            style={{
              fontFamily: "Satoshi, sans-serif",
            }}
          >
            Credit Score Range
          </label>

          <div className="grid grid-cols-2 gap-1.5 w-full">
            {creditScores.map((score) => (
              <button
                key={score.id}
                onClick={() => setCreditScore(score.id)}
                className={`relative py-2 px-2 rounded-lg text-[10px] font-medium transition-all ${creditScore === score.id
                    ? "bg-[#008CFF] text-white shadow-md"
                    : "bg-[#F7F7F7] dark:bg-[#1F1F1F] text-[#424242] dark:text-[#D1D1D1] border border-[#E9E9E9] dark:border-[#424242] hover:bg-[#E9E9E9] dark:hover:bg-[#282828]"
                  }`}
                style={{
                  fontFamily: "Satoshi, sans-serif",
                }}
              >
                <div className="font-semibold text-xs">{score.label}</div>
                <div className={`text-[9px] mt-0.5 ${creditScore === score.id ? "text-white/80" : "text-[#737373] dark:text-[#7A7A7A]"
                  }`}>
                  {score.range}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Side - Budget Estimate */}
      <div className="flex flex-col items-start gap-4 w-full bg-[#008CFF]/5 dark:bg-[#008CFF]/10 border border-[#008CFF]/20 dark:border-[#008CFF]/30 rounded-lg p-4 sm:p-5">
        <h3
          className="text-lg sm:text-xl font-semibold text-[#070708] dark:text-[#FFFFFF] text-center w-full"
          style={{
            fontFamily: "Satoshi, sans-serif",
            letterSpacing: "-0.5px",
          }}
        >
          Your Estimated Budget
        </h3>

        {/* Vehicle Price You Can Afford */}
        <div className="flex flex-col items-center justify-center w-full gap-1.5 py-3 bg-white dark:bg-[#282828] rounded-lg">
          <p className="text-[14px] text-[#737373] dark:text-[#B1B1B1] uppercase tracking-wide font-medium">
            Vehicle Price You Can Afford
          </p>
          <p className="text-3xl sm:text-4xl font-bold text-[#008CFF]">
            ${Math.round(affordableListingPrice).toLocaleString()}
          </p>
          <p className="text-[10px] text-[#424242] dark:text-[#D1D1D1] mt-1">
            at {apr}% APR for {loanTerm} months
          </p>
        </div>

        {/* Price Range Estimates */}
        <div className="grid grid-cols-3 gap-2 w-full">
          <div className="flex flex-col items-center bg-white dark:bg-[#282828] rounded-lg p-2.5 border border-[#E9E9E9] dark:border-[#424242]">
            <p className="text-[14px] text-[#737373] dark:text-[#B1B1B1] mb-1 font-medium">Conservative</p>
            <p className="text-sm font-bold text-[#070708] dark:text-[#FFFFFF]">
              ${Math.round(conservativeListingPrice).toLocaleString()}
            </p>
          </div>

          <div className="flex flex-col items-center bg-[#008CFF] rounded-lg p-2.5 shadow-md">
            <p className="text-[14px] text-white/80 mb-1 font-medium">Best Estimate</p>
            <p className="text-sm font-bold text-white">
              ${Math.round(affordableListingPrice).toLocaleString()}
            </p>
          </div>

          <div className="flex flex-col items-center bg-white dark:bg-[#282828] rounded-lg p-2.5 border border-[#E9E9E9] dark:border-[#424242]">
            <p className="text-[14px] text-[#737373] dark:text-[#B1B1B1] mb-1 font-medium">Stretch</p>
            <p className="text-sm font-bold text-[#070708] dark:text-[#FFFFFF]">
              ${Math.round(stretchListingPrice).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Breakdown */}
        <div className="flex flex-col gap-2 w-full bg-white dark:bg-[#282828] rounded-lg p-3 border border-[#E9E9E9] dark:border-[#424242]">
          <div className="flex justify-between items-center">
            <span className="text-xs text-[#424242] dark:text-[#D1D1D1]">Loan Amount</span>
            <span className="text-sm font-semibold text-[#070708] dark:text-[#FFFFFF]">
              ${Math.round(maxLoanAmount).toLocaleString()}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-xs text-[#424242] dark:text-[#D1D1D1]">+ Down Payment</span>
            <span className="text-sm font-semibold text-[#070708] dark:text-[#FFFFFF]">
              ${downPayment.toLocaleString()}
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-xs text-[#424242] dark:text-[#D1D1D1]">+ Trade-in</span>
            <span className="text-sm font-semibold text-[#070708] dark:text-[#FFFFFF]">
              ${tradeInValue.toLocaleString()}
            </span>
          </div>

          <div className="flex justify-between items-center pt-2 border-t border-[#E9E9E9] dark:border-[#424242]">
            <div className="flex flex-col">
              <span className="text-xs text-[#424242] dark:text-[#D1D1D1]">Est. Taxes & Fees</span>
              {taxData && taxData.state !== "Unknown" && (
                <span className="text-[9px] text-[#737373] dark:text-[#7A7A7A] mt-0.5">
                  {taxData.city && `${taxData.city}, `}
                  {taxData.state} ({(taxData.combinedTaxRate * 100).toFixed(2)}%)
                </span>
              )}
            </div>
            <span className="text-sm font-semibold text-[#070708] dark:text-[#FFFFFF]">
              ~${(salesTax + registrationFee).toLocaleString()}
            </span>
          </div>
        </div>

        {/* Find Vehicles Button */}
        <button
          onClick={handleFindVehicles}
          className="w-full py-2.5 bg-[#008CFF] hover:bg-[#0077d9] text-white font-semibold rounded-full transition-all shadow-md text-sm"
          style={{
            fontFamily: "Satoshi, sans-serif",
          }}
        >
          Find Vehicles in My Budget
        </button>

        <p className="text-[9px] text-[#424242] dark:text-[#D1D1D1] text-center w-full">
          Shows vehicles ${Math.round(conservativeListingPrice).toLocaleString()} – ${Math.round(stretchListingPrice).toLocaleString()}
        </p>

        <p className="text-[9px] text-[#737373] dark:text-[#7A7A7A] text-center w-full">
          Estimates only. Subject to lender approval. Taxes & fees vary by state and deal.
        </p>
      </div>
    </div>
  );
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

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    setIsLoadingListings(true);
    fetch('/api/listings', { signal: controller.signal, cache: 'no-store' })
      .then((r) => r.json())
      .then((all) => {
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
      value,
      label: v.label,
      count: v.count,
    }));

    items.sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: "base" }));
    return items;
  }, [allListings]);

  const availableModels = useMemo(() => {
    if (!make) return [];

    const modelMap = new Map<string, { cleanName: string; originalName: string }>();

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

    return Array.from(new Set(models.map(m => normalize(m))))
      .map(normalizedModel => models.find(m => normalize(m) === normalizedModel)!)
      .filter(Boolean);
  }, [allListings, make, availableMakes]);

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

    if (condition && condition !== "any-condition") {
      filters.push({ condition });
    }

    if (make) filters.push({ make });
    if (model) filters.push({ model });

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

  const handleAiSearch = () => {
    if (!aiInput.trim()) return;

    localStorage.removeItem('chatMessages');
    router.push(`/chat?initial=${encodeURIComponent(aiInput)}`);
  };

  const PLACEHOLDER_SUGGESTIONS = [
    "I want a car with less than 50k miles",
    "I want a sports car under $40,000",
    "Show me family SUVs with 3 rows",
    "I need a fuel-efficient hybrid for commuting",
    "Find me a luxury sedan from 2022",
    "Affordable trucks for towing under $30k",
  ];

  const [activeIndex, setActiveIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const startDelay = setTimeout(() => {
      intervalRef.current = setInterval(() => {
        setIsAnimating(true);

        setTimeout(() => {
          setActiveIndex((prev) => (prev + 1) % PLACEHOLDER_SUGGESTIONS.length);
          setIsAnimating(false);
        }, 300);
      }, 3000);
    }, 1000);

    return () => {
      clearTimeout(startDelay);
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <>
      <Header />
      <section className="relative overflow-hidden bg-white dark:bg-background pb-12 pt-20 sm:pt-10 sm:pb-16 lg:pb-10 lg:pt-5 xl:pb-30 xl:pt-5 flex flex-col items-center justify-center min-h-screen gap-8 sm:gap-12">
        <div className="container relative z-10 flex items-center justify-center px-3 sm:px-4 md:px-6 lg:px-8">
          {/* FIRST CARD - Main Search */}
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

                  {/* Make */}
                  <Select
                    value={make}
                    onValueChange={(value) => {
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

                  {/* Model */}
                  <Select
                    value={model}
                    onValueChange={(value) => {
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

                    {!aiInput && (
                      <div className="absolute left-10 right-3 top-0 bottom-0 flex items-center pointer-events-none overflow-hidden">
                        <span
                          className={`block w-full text-sm text-gray-500 dark:text-muted-foreground transition-all duration-300 ease-out ${isAnimating
                              ? 'translate-y-full opacity-0'
                              : '-translate-y-full opacity-0 animate-[slideInFromTop_0.3s_ease-out_forwards]'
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
                      placeholder=" "
                      className="bg-gray-100 dark:bg-muted border-gray-300 dark:border-border pl-10 h-11 sm:h-10 text-base sm:text-sm text-black dark:text-foreground placeholder:text-transparent"
                      onFocus={() => {
                        if (intervalRef.current) {
                          clearInterval(intervalRef.current);
                          intervalRef.current = null;
                        }
                      }}
                      onBlur={() => {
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

        {/* SECOND CARD - Affordability Calculator */}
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
                    id="grid-2"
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
                <rect width="100%" height="100%" fill="url(#grid-2)" />
              </svg>
            </div>

            <div className="relative z-10 mx-auto w-full sm:max-w-[90%] md:max-w-[85%] lg:max-w-[90%] xl:max-w-full">
              <div className="mb-8 sm:mb-12 text-center">
                <div className="inline-flex items-center gap-2 bg-[#007BFF] text-white px-4 py-2 rounded-full text-sm font-medium mb-4">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 2L2 7L12 12L22 7L12 2Z" fill="currentColor" />
                    <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span>Affordability Calculator</span>
                </div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-black dark:text-foreground mb-3">
                  What's Your Purchasing Power?
                </h2>
                <p className="text-base sm:text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
                  Know your budget before you shop. Enter your numbers and see what vehicle you can really afford.
                </p>
              </div>

              <AffordabilityCalculator />
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Hero;
