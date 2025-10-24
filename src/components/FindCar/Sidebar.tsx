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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Filter Vehicles</CardTitle>
        <CardDescription>Refine your search to find the perfect car</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Make Selection */}
        <div className="space-y-2">
          <Label htmlFor="make">Make</Label>
          <Select
            value={search.make || ""}
            onValueChange={(value) => setSearch({ ...search, make: value })}
          >
            <SelectTrigger id="make">
              <SelectValue placeholder="Choose a Make" />
            </SelectTrigger>
            <SelectContent>
              {manufacturerOptions.map(({ key, text, value }) => (
                <SelectItem key={key} value={value}>
                  {text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Model Input */}
        <div className="space-y-2">
          <Label htmlFor="model">Model</Label>
          <Input
            id="model"
            placeholder="Enter model name"
            value={search.model || ""}
            onChange={(e) => setSearch({ ...search, model: e.target.value })}
          />
        </div>

        <Separator />

        {/* Price Range */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Price Range</Label>
          <RangeSlider
            label="Price"
            max={1000000}
            maxLabel="$1,000,000"
            maxVal={search?.price?.max || 1000000}
            min={0}
            minLabel="$0"
            minVal={search?.price?.min || 0}
            onChangeMin={(e) => {
              setSearch({
                ...search,
                price: { ...search.price, min: e.target.value },
              });
            }}
            onChangeMax={(e) => {
              setSearch({
                ...search,
                price: { ...search.price, max: e.target.value },
              });
            }}
          />
        </div>

        <Separator />

        {/* Mileage Range */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Mileage Range</Label>
          <RangeSlider
            label="Mileage"
            max={500000}
            maxLabel="500,000"
            maxVal={search?.mileage?.max || 500000}
            min={0}
            minLabel="0"
            minVal={search?.mileage?.min || 0}
            onChangeMin={(e) => {
              setSearch({
                ...search,
                mileage: { ...search.mileage, min: e.target.value },
              });
            }}
            onChangeMax={(e) => {
              setSearch({
                ...search,
                mileage: { ...search.mileage, max: e.target.value },
              });
            }}
          />
        </div>

        <Separator />

        {/* Year Range */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Year Range</Label>
          <RangeSlider
            label="Year"
            max={new Date().getFullYear()}
            maxLabel={new Date().getFullYear()}
            maxVal={search?.year?.max || new Date().getFullYear()}
            min={1940}
            minLabel={1940}
            minVal={search?.year?.min || 1940}
            onChangeMin={(e) => {
              setSearch({
                ...search,
                year: { ...search.year, min: e.target.value },
              });
            }}
            onChangeMax={(e) => {
              setSearch({
                ...search,
                year: { ...search.year, max: e.target.value },
              });
            }}
          />
        </div>

        <Separator />

        {/* Zip Code */}
        <div className="space-y-2">
          <Label htmlFor="zipcode">Zip Code</Label>
          <Input
            id="zipcode"
            placeholder="Enter zip code"
            value={search.zipcode || ""}
            onChange={(e) => setSearch({ ...search, zipcode: e.target.value })}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <Button
            className="flex-1"
            size="lg"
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
            size="lg"
            onClick={(e) => {
              e.preventDefault();
              resetFilters();
            }}
          >
            Reset
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
