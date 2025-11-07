// @ts-nocheck
"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search } from "lucide-react";

import { manufacturerOptions } from "./utils";
import RangeSlider from "./RangeSlider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

export default function Sidebar() {
  const [search, setSearch] = useState({});
  const pathname = usePathname();
  const router = useRouter();

  const submit = () => {
    const searchKeys = Object.entries(search).map(([key, val]) => {
      return { [key]: val };
    });

    const queryString = `searchKeys=${encodeURIComponent(
      JSON.stringify(searchKeys)
    )}&searchType=AND`;

    router.push(`${pathname}?${queryString}`);
  };

  const resetFilters = () => {
    setSearch({});
    router.push(pathname);
  };

  // Single handler for all range changes
  const handleRangeChange = (filterName, min, max) => {
    setSearch({
      ...search,
      [filterName]: { min, max },
    });
  };

  return (
    <div className="w-full p-8 bg-white dark:bg-slate-900">
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-xl font-bold text-gray-900 dark:text-slate-50 mb-1">
            Filter Vehicles
          </h2>
          <p className="text-sm text-gray-600 dark:text-slate-400">
            Refine your search to find the perfect car
          </p>
        </div>

        <Separator className="bg-[#E8E8E8] dark:bg-slate-800" />

        {/* Make Selection */}
        <div className="space-y-2">
          <Label
            htmlFor="make"
            className="text-sm font-medium text-gray-900 dark:text-slate-50"
          >
            Make
          </Label>
          <Select
            value={search.make || ""}
            onValueChange={(value) => setSearch({ ...search, make: value })}
          >
            <SelectTrigger
              id="make"
              className="w-full h-12 border border-[#E8E8E8] dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-50"
            >
              <SelectValue placeholder="Choose a Make" />
            </SelectTrigger>
            <SelectContent className="bg-white dark:bg-slate-900 border border-[#E8E8E8] dark:border-slate-700">
              {manufacturerOptions.map(({ key, text, value }) => (
                <SelectItem
                  key={key}
                  value={value}
                  className="text-gray-900 dark:text-slate-50 dark:focus:bg-slate-800"
                >
                  {text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Model Input */}
        <div className="space-y-2">
          <Label
            htmlFor="model"
            className="text-sm font-medium text-gray-900 dark:text-slate-50"
          >
            Model
          </Label>
          <Input
            id="model"
            placeholder="Enter model name"
            value={search.model || ""}
            onChange={(e) => setSearch({ ...search, model: e.target.value })}
            className="h-12 border border-[#E8E8E8] dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-50 placeholder:text-gray-500 dark:placeholder:text-slate-500"
          />
        </div>

        {/* Trim Input */}
        <div className="space-y-2">
          <Label
            htmlFor="trim"
            className="text-sm font-medium text-gray-900 dark:text-slate-50"
          >
            Trim
          </Label>
          <Input
            id="trim"
            placeholder="Enter trim"
            value={search.trim || ""}
            onChange={(e) => setSearch({ ...search, trim: e.target.value })}
            className="h-12 border border-[#E8E8E8] dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-50 placeholder:text-gray-500 dark:placeholder:text-slate-500"
          />
        </div>

        <Separator className="bg-[#E8E8E8] dark:bg-slate-800" />

        {/* Price Range */}
        <div className="space-y-3">
          <Label className="text-base font-semibold text-gray-900 dark:text-slate-50">
            Price Range
          </Label>
          <RangeSlider
            label="Price"
            max={1000000}
            maxLabel="$1,000,000"
            min={0}
            minLabel="$0"
            minVal={search?.price?.min || 0}
            maxVal={search?.price?.max || 1000000}
            onChange={(min, max) => handleRangeChange("price", min, max)}
          />
        </div>

        <Separator className="bg-[#E8E8E8] dark:bg-slate-800" />

        {/* Mileage Range */}
        <div className="space-y-3">
          <Label className="text-base font-semibold text-gray-900 dark:text-slate-50">
            Mileage Range
          </Label>
          <RangeSlider
            label="Mileage"
            max={500000}
            maxLabel="500,000"
            min={0}
            minLabel="0"
            minVal={search?.mileage?.min || 0}
            maxVal={search?.mileage?.max || 500000}
            onChange={(min, max) => handleRangeChange("mileage", min, max)}
          />
        </div>

        <Separator className="bg-[#E8E8E8] dark:bg-slate-800" />

        {/* Year Range */}
        <div className="space-y-3">
          <Label className="text-base font-semibold text-gray-900 dark:text-slate-50">
            Year Range
          </Label>
          <RangeSlider
            label="Year"
            max={new Date().getFullYear()}
            maxLabel={new Date().getFullYear()}
            min={1940}
            minLabel={1940}
            minVal={search?.year?.min || 1940}
            maxVal={search?.year?.max || new Date().getFullYear()}
            onChange={(min, max) => handleRangeChange("year", min, max)}
          />
        </div>

        <Separator className="bg-[#E8E8E8] dark:bg-slate-800" />

        {/* Zip Code */}
        <div className="space-y-2">
          <Label
            htmlFor="zipcode"
            className="text-sm font-medium text-gray-900 dark:text-slate-50"
          >
            Zip Code
          </Label>
          <Input
            id="zipcode"
            placeholder="Enter zip code"
            value={search.zipcode || ""}
            onChange={(e) => setSearch({ ...search, zipcode: e.target.value })}
            className="h-12 border border-[#E8E8E8] dark:border-slate-700 rounded-lg text-sm bg-white dark:bg-slate-800 text-gray-900 dark:text-slate-50 placeholder:text-gray-500 dark:placeholder:text-slate-500"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button
            className="flex-1 h-12 bg-[#008CFF] hover:bg-[#0078DD] dark:bg-blue-600 dark:hover:bg-blue-700 text-white font-medium rounded-lg"
            onClick={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <Search className="mr-2 h-4 w-4" />
            Search
          </Button>
          <Button
            variant="outline"
            className="flex-1 h-12 border border-[#E8E8E8] dark:border-slate-700 text-gray-700 dark:text-slate-50 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-slate-800 dark:bg-slate-900"
            onClick={(e) => {
              e.preventDefault();
              resetFilters();
            }}
          >
            Reset
          </Button>
        </div>
      </div>
    </div>
  );
}
