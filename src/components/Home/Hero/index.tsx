"use client"

import { useRouter } from 'next/navigation';
import { useState } from 'react';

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

const Hero = () => {

  const [aiInput, setAiInput] = useState('');
  const router = useRouter();

  console.log("AI Input:", aiInput);

  const handleAiSearch = () => {
    console.log("Here")
    if (!aiInput.trim()) return;
    router.push(`/chat?initial=${encodeURIComponent(aiInput.trim())}`);
  };

  return (
    <>
      <Header />
      <section className="relative overflow-hidden bg-white dark:bg-background pb-20 pt-5 lg:pb-10 lg:pt-5 xl:pb-30 xl:pt-5 flex items-center justify-center min-h-screen">
        <div className="container relative z-10 flex items-center justify-center px-4 md:px-6 lg:px-8">
          {/* Main Container */}
          <div className="relative w-[95vw] min-w-[95vw] rounded-[24px] bg-[#F7F7F7] dark:bg-card px-8 pb-[80px] pt-8 shadow-xl md:px-12 lg:px-16 xl:pb-[120px] overflow-hidden">

            {/* Background grid pattern - Inside inner component */}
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

            {/* Top Section - Half Width */}
            <div className="relative z-10 mx-auto max-w-[70%] mb-8 mt-45">
              {/* Heading */}
              <h1 className="mb-[35px] text-center font-satoshi text-4xl font-bold leading-tight tracking-tight text-black dark:text-foreground md:text-5xl lg:text-6xl xl:text-[58px] xl:leading-[1.12]">
                Drive Into a Better Future
              </h1>

              {/* Search Card - First Row */}
              <div className="mb-4 rounded-lg bg-white dark:bg-secondary p-4 md:p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Select>
                    <SelectTrigger className="w-full bg-gray-100 dark:bg-muted border-gray-300 dark:border-gray-400 text-black dark:text-foreground">
                      <SelectValue placeholder="Condition" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="new">New</SelectItem>
                      <SelectItem value="used">Used</SelectItem>
                      <SelectItem value="certified">Certified Pre-Owned</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select>
                    <SelectTrigger className="w-full bg-gray-100 dark:bg-muted border-gray-300 dark:border-gray-400 text-black dark:text-foreground">
                      <SelectValue placeholder="Any Makes" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="toyota">Toyota</SelectItem>
                      <SelectItem value="honda">Honda</SelectItem>
                      <SelectItem value="ford">Ford</SelectItem>
                      <SelectItem value="chevrolet">Chevrolet</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select>
                    <SelectTrigger className="w-full bg-gray-100 dark:bg-muted border-gray-300 dark:border-gray-400 text-black dark:text-foreground">
                      <SelectValue placeholder="Any Models" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Models</SelectItem>
                      <SelectItem value="sedan">Sedan</SelectItem>
                      <SelectItem value="suv">SUV</SelectItem>
                      <SelectItem value="truck">Truck</SelectItem>
                    </SelectContent>
                  </Select>

                  <Select>
                    <SelectTrigger className="w-full bg-gray-100 dark:bg-muted border-gray-300 dark:border-gray-400 text-black dark:text-foreground">
                      <SelectValue placeholder="Price" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="0-10000">Under $10,000</SelectItem>
                      <SelectItem value="10000-20000">$10,000 - $20,000</SelectItem>
                      <SelectItem value="20000-30000">$20,000 - $30,000</SelectItem>
                      <SelectItem value="30000+">$30,000+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button className="mt-4 w-full bg-[#008CFF] hover:bg-[#0077d9] text-white" size="lg">
                  <Search className="mr-2 h-5 w-5" />
                  Search
                </Button>
              </div>

              {/* AI Recommendations Card - Second Row */}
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

            {/* Car Image - Full Width */}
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
