// @ts-nocheck
"use client";

import { useState, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, Filter, Search, X } from "lucide-react";
import Image from "next/image";

import RangeSlider from "./RangeSlider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CircularCheckbox } from "@/components/ui/circular-checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

// Import car hierarchy
import { carHierarchy, getModelsForMake, getTrimsForModel } from "./carHierarchy";

// Complete data from Figma
const fuelTypes = ["Gasoline", "Primary", "Diesel", "Hybrid", "Electric"];
const driveTypes = ["FWD", "RWD", "AWD", "4WD"];
const transmissionTypes = ["Automatic", "Manual", "CVT"];

const bodyTypes = [
  { label: "Van (10)", value: "van" },
  { label: "SUV (12)", value: "suv" },
  { label: "Sedan (8)", value: "sedan" },
  { label: "Coupe (5)", value: "coupe" },
  { label: "Hatchback (14)", value: "hatchback" },
  { label: "Convertible (14)", value: "convertible" },
];

const exteriorFeatures = [
  { label: "Keyless Entry (18,894)", value: "keyless_entry" },
  { label: "Premium Wheels (16,926)", value: "premium_wheels" },
  { label: "Roof Rack (3,568)", value: "roof_rack" },
  { label: "Trailer Hitch (623)", value: "trailer_hitch" },
  { label: "Dual Rear Wheels (0)", value: "dual_rear_wheels" },
];

const interiorFeatures = [
  { label: "3rd Row Seats (3,416)", value: "3rd_row_seats" },
  { label: "Heated Seats (10,634)", value: "heated_seats" },
  { label: "Leather Seats (5,313)", value: "leather_seats" },
  { label: "Memory Seats (4,851)", value: "memory_seats" },
  { label: "Power Seats (17,689)", value: "power_seats" },
  { label: "Cooled Seats (5,213)", value: "cooled_seats" },
  { label: "Sunroof/Moonroof (10,156)", value: "sunroof" },
];

const otherFeatures = [
  { label: "Disability Equipped (18,894)", value: "disability_equipped" },
];

const technologyFeatures = [
  { label: "Android Auto (18,894)", value: "android_auto" },
  { label: "Apple CarPlay (16,926)", value: "apple_carplay" },
  { label: "Bluetooth, Hands-Free (18,371)", value: "bluetooth" },
  { label: "Cruise Control (18,775)", value: "cruise_control" },
  { label: "DVD Player (257)", value: "dvd_player" },
  { label: "Navigation (6,321)", value: "navigation" },
  { label: "Portable Audio Connection (12,659)", value: "portable_audio" },
  { label: "Premium Audio (5,487)", value: "premium_audio" },
  { label: "Satellite Radio (15,456)", value: "satellite_radio" },
  { label: "Steering Wheel Controls (18,656)", value: "steering_wheel_controls" },
  { label: "Rear Entertainment System (2,567)", value: "rear_entertainment" },
  { label: "Remote Engine Start (12,529)", value: "remote_engine_start" },
  { label: "Adaptive Cruise Control (11,800)", value: "adaptive_cruise_control" },
  { label: "WiFi Hotspot (9,295)", value: "wifi_hotspot" },
  { label: "Night Vision (4)", value: "night_vision" },
  { label: "Lane Departure Warning (15,016)", value: "lane_departure_warning" },
  { label: "Blind Spot Monitor (14,031)", value: "blind_spot_monitor" },
  { label: "Cross Traffic Alert (0)", value: "cross_traffic_alert" },
  { label: "Brake Assist (19,113)", value: "brake_assist" },
  { label: "Stability Control (18,974)", value: "stability_control" },
  { label: "Traction Control (19,089)", value: "traction_control" },
  { label: "Security System (18,950)", value: "security_system" },
  { label: "Keyless Start (15,172)", value: "keyless_start" },
  { label: "Head-Up Display (0)", value: "head_up_display" },
  { label: "Rain Sensing Wipers (0)", value: "rain_sensing_wipers" },
  { label: "Automatic Parking (10,448)", value: "automatic_parking" },
];

const safetyFeatures = [
  { label: "Brake Assist (19,113)", value: "brake_assist" },
  { label: "Stability Control (18,974)", value: "stability_control" },
  { label: "Traction Control (19,089)", value: "traction_control" },
  { label: "Security System (18,950)", value: "security_system" },
];

const cylinders = [
  { label: "3 Cylinders (10)", value: "3" },
  { label: "4 Cylinders (10)", value: "4" },
  { label: "5 Cylinders (10)", value: "5" },
  { label: "6 Cylinders (10)", value: "6" },
  { label: "8 Cylinders (10)", value: "8" },
  { label: "10 Cylinders (10)", value: "10" },
  { label: "12 Cylinders (10)", value: "12" },
  { label: "16 Cylinders (10)", value: "16" },
  { label: "Rotary Engine (10)", value: "rotary" },
];

// Update the color constants with comprehensive color lists
const exteriorColors = [
  { name: "Black", value: "#000000" },
  { name: "White", value: "#FFFFFF" },
  { name: "Silver", value: "#C0C0C0" },
  { name: "Gray", value: "#808080" },
  { name: "Red", value: "#FF0000" },
  { name: "Blue", value: "#0000FF" },
  { name: "Green", value: "#008000" },
  { name: "Yellow", value: "#FFFF00" },
  { name: "Orange", value: "#FFA500" },
  { name: "Brown", value: "#8B4513" },
  { name: "Beige", value: "#F5F5DC" },
  { name: "Gold", value: "#FFD700" },
  { name: "Bronze", value: "#CD7F32" },
  { name: "Burgundy", value: "#800020" },
  { name: "Maroon", value: "#800000" },
  { name: "Purple", value: "#800080" },
  { name: "Navy", value: "#000080" },
  { name: "Teal", value: "#008080" },
  { name: "Turquoise", value: "#40E0D0" },
  { name: "Charcoal", value: "#36454F" },
  { name: "Pearl White", value: "#F8F6F0" },
  { name: "Champagne", value: "#F7E7CE" },
  { name: "Tan", value: "#D2B48C" },
  { name: "Copper", value: "#B87333" },
];

const interiorColors = [
  { name: "Black", value: "#000000" },
  { name: "White", value: "#FFFFFF" },
  { name: "Gray", value: "#808080" },
  { name: "Beige", value: "#F5F5DC" },
  { name: "Tan", value: "#D2B48C" },
  { name: "Brown", value: "#8B4513" },
  { name: "Red", value: "#FF0000" },
  { name: "Blue", value: "#0000FF" },
  { name: "Cream", value: "#FFFDD0" },
  { name: "Charcoal", value: "#36454F" },
  { name: "Saddle", value: "#8B4513" },
  { name: "Burgundy", value: "#800020" },
  { name: "Navy", value: "#000080" },
  { name: "Camel", value: "#C19A6B" },
  { name: "Ivory", value: "#FFFFF0" },
  { name: "Graphite", value: "#383428" },
  { name: "Espresso", value: "#4E312D" },
  { name: "Cocoa", value: "#875D3A" },
];


interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
  listings?: any[]; // Add this
}

export default function Sidebar({ isOpen = true, onClose }: SidebarProps) {
  const currentYear = new Date().getFullYear();

  const [search, setSearch] = useState({
    year: { min: 1980, max: currentYear },
    mileage: { min: 0, max: 250000 },
    price: { min: 0, max: 250000 },
    seats: { min: 2, max: 10 },
    distanceMeter: { min: 0, max: 500 },
  });



  const [expandedSections, setExpandedSections] = useState({
    year: true,
    make: true,
    model: true,
    trim: true,
    mileage: true,
    priceRange: true,
    seats: false,
    zipCode: false,
    dealerMaker: false,
    fuelType: false,
    driveType: false,
    transmission: false,
    bodyType: false,
    cylinders: false,
    features: false,
    sellerType: false,
    exteriorColor: false,
    interiorColor: false,
  });


  // Add state for dynamic model and trim options
  const [availableModels, setAvailableModels] = useState<Array<{ value: string; label: string }>>([]);
  const [availableTrims, setAvailableTrims] = useState<Array<{ value: string; label: string }>>([]);

  const pathname = usePathname();
  const router = useRouter();

  // Update available models when make changes
  useEffect(() => {
    if (search.make) {
      const models = getModelsForMake(search.make);
      setAvailableModels(models);

      // Reset model and trim if the selected make changes
      if (search.model && !models.find(m => m.value === search.model)) {
        setSearch(prev => ({ ...prev, model: undefined, trim: undefined }));
      }
    } else {
      setAvailableModels([]);
      setAvailableTrims([]);
    }
  }, [search.make]);

  // Update available trims when model changes
  useEffect(() => {
    if (search.make && search.model) {
      const trims = getTrimsForModel(search.make, search.model);
      setAvailableTrims(trims);

      // Reset trim if the selected model changes
      if (search.trim && !trims.find(t => t.value === search.trim)) {
        setSearch(prev => ({ ...prev, trim: undefined }));
      }
    } else {
      setAvailableTrims([]);
    }
  }, [search.make, search.model]);


  // In your Sidebar component - Update the useEffect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      const searchKeys = Object.entries(search)
        .filter(([key, val]) => {
          if (!val) return false;
          if (key === 'year' && val.min === 1980 && val.max === currentYear) return false;
          if (key === 'mileage' && val.min === 0 && val.max === 250000) return false;
          if (key === 'price' && val.min === 0 && val.max === 250000) return false;
          if (key === 'seats' && val.min === 2 && val.max === 10) return false;
          if (key === 'distanceMeter' && val.min === 0 && val.max === 500) return false;
          if (Array.isArray(val) && val.length === 0) return false;
          return true;
        })
        .map(([key, val]) => {
          return { [key]: val };
        });

      if (searchKeys.length === 0) {
        router.push(pathname, { scroll: false }); // Add scroll: false here
        return;
      }

      const queryString = `searchKeys=${encodeURIComponent(
        JSON.stringify(searchKeys)
      )}&searchType=AND`;

      // Add scroll: false option here
      router.push(`${pathname}?${queryString}`, { scroll: false });
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [search, pathname, router, currentYear]);



  // const submit = () => {
  //   const searchKeys = Object.entries(search)
  //     .filter(([key, val]) => {
  //       if (!val) return false;
  //       if (key === 'year' && val.min === 1980 && val.max === currentYear) return false;
  //       if (key === 'mileage' && val.min === 0 && val.max === 250000) return false;
  //       if (key === 'price' && val.min === 0 && val.max === 200000) return false;
  //       if (key === 'seats' && val.min === 2 && val.max === 10) return false;
  //       if (key === 'distanceMeter' && val.min === 0 && val.max === 500) return false;
  //       if (Array.isArray(val) && val.length === 0) return false;
  //       return true;
  //     })
  //     .map(([key, val]) => {
  //       return { [key]: val };
  //     });
  //   if (searchKeys.length === 0) {
  //     router.push(pathname);
  //     return;
  //   }

  //   const queryString = `searchKeys=${encodeURIComponent(
  //     JSON.stringify(searchKeys)
  //   )}&searchType=AND`;

  //   router.push(`${pathname}?${queryString}`);
  // };

  const resetFilters = () => {
    setSearch({
      year: { min: 1980, max: currentYear },
      mileage: { min: 0, max: 250000 },
      price: { min: 0, max: 250000 },
      seats: { min: 2, max: 10 },
      distanceMeter: { min: 0, max: 500 },
    });
    router.push(pathname, { scroll: false });
  };


  const handleRangeChange = (filterName, min, max) => {
    setSearch({
      ...search,
      [filterName]: { min, max },
    });
  };

  const toggleSection = (section) => {
    setExpandedSections({
      ...expandedSections,
      [section]: !expandedSections[section],
    });
  };

  const handleCheckboxChange = (category, value) => {
    const current = search[category] || [];
    const updated = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];
    setSearch({ ...search, [category]: updated });
  };

  const SectionHeader = ({ title, section }) => (
    <button
      onClick={() => toggleSection(section)}
      className="flex flex-row justify-between items-center w-full rounded-xl z-999999"
    >
      <span
        className="text-[#424242] dark:text-slate-50"
        style={{
          fontFamily: "Satoshi, sans-serif",
          fontWeight: 500,
          fontSize: "16px",
          lineHeight: "24px",
          letterSpacing: "-0.2px",
        }}
      >
        {title}
      </span>
      {expandedSections[section] ? (
        <ChevronUp className="w-[18px] h-[18px] text-[#737373]" />
      ) : (
        <ChevronDown className="w-[18px] h-[18px] text-[#737373]" />
      )}
    </button>
  );

  const CategoryLabel = ({ text }) => (
    <span
      className="dark:text-white text-[#424242]"
      style={{
        fontFamily: "Satoshi, sans-serif",
        fontWeight: 500,
        fontSize: "14px",
        lineHeight: "20px",
        letterSpacing: "-0.1px",
        color: "",
      }}
    >
      {text}
    </span>
  );

  if (!isOpen) return null;

  return (
    <div className="w-[350px] z-[100] h-full overflow-y-auto bg-white dark:bg-slate-900 rounded-xl border border-[#E8E8E8] dark:border-slate-800">
      <div
        className="flex flex-col justify-center items-start p-8 rounded-xl"
        style={{ gap: "40px" }}
      >
        {/* Header with Close Button */}
        <div className="flex flex-row justify-between items-start w-full">
          <div className="flex flex-row items-center" style={{ gap: "8px" }}>
            <Filter className="w-5 h-5 text-[#424242] dark:text-slate-50" />
            <h2
              className="text-[#424242] dark:text-slate-50"
              style={{
                fontFamily: "Satoshi, sans-serif",
                fontWeight: 700,
                fontSize: "22px",
                lineHeight: "30px",
                letterSpacing: "-0.3px",
              }}
            >
              Filters
            </h2>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-md transition-colors"
              aria-label="Close filters"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="text-gray-800 dark:text-white"
              >
                <path
                  d="M0.243923 9.19648C0.0885175 9.33856 -4.3539e-07 9.53943 -4.26186e-07 9.75C-4.16982e-07 9.96057 0.0885174 10.1614 0.243923 10.3035L4.61892 14.3035C4.92462 14.583 5.39902 14.5618 5.67852 14.2561C5.95802 13.9504 5.93678 13.476 5.63108 13.1965L2.6818 10.5L13.75 10.5C14.1642 10.5 14.5 10.1642 14.5 9.75C14.5 9.33578 14.1642 9 13.75 9L2.6818 9L5.63108 6.30352C5.93678 6.02402 5.95802 5.54962 5.67852 5.24392C5.39902 4.93822 4.92462 4.91698 4.61892 5.19648L0.243923 9.19648Z"
                  fill="currentColor"
                />
                <path
                  d="M12.75 18C12.3358 18 12 18.3358 12 18.75C12 19.1642 12.3358 19.5 12.75 19.5L12.8049 19.5C14.1725 19.5 15.2748 19.5 16.1418 19.3835C17.0419 19.2625 17.7997 19.0036 18.4016 18.4016C19.0036 17.7997 19.2625 17.0419 19.3835 16.1417C19.5 15.2748 19.5 14.1725 19.5 12.8049L19.5 6.69513C19.5 5.32754 19.5 4.22522 19.3835 3.35825C19.2625 2.45814 19.0036 1.70026 18.4016 1.09835C17.7997 0.496431 17.0419 0.237537 16.1417 0.116521C15.2748 -4.0722e-05 14.1725 -2.35077e-05 12.8049 -2.46707e-06L12.75 -2.46467e-06C12.3358 -2.44656e-06 12 0.335784 12 0.749998C12 1.16421 12.3358 1.5 12.75 1.5C14.1854 1.5 15.1865 1.50159 15.9419 1.60314C16.6757 1.7018 17.0642 1.88224 17.341 2.15901C17.6178 2.43577 17.7982 2.82434 17.8969 3.55812C17.9984 4.31347 18 5.31458 18 6.75L18 12.75C18 14.1854 17.9984 15.1865 17.8969 15.9419C17.7982 16.6757 17.6178 17.0642 17.341 17.341C17.0642 17.6178 16.6757 17.7982 15.9419 17.8969C15.1865 17.9984 14.1854 18 12.75 18Z"
                  fill="currentColor"
                />
              </svg>
            </button>
          )}
        </div>

        {/* Year Range */}
        <div className="flex flex-col items-start w-full" style={{ gap: "12px" }}>
          <SectionHeader title="Year" section="year" />
          {expandedSections.year && (
            <RangeSlider
              label="Year"
              max={currentYear}
              maxLabel={`${currentYear}+`}
              min={1980}
              minLabel="1980"
              minVal={search?.year?.min || 1980}
              maxVal={search?.year?.max || currentYear}
              onRangeChange={(min, max) => handleRangeChange("year", min, max)}
              formatMax={(val) => val >= currentYear ? `${val}+` : val.toString()}
              formatMin={(val) => val.toString()}
            />
          )}
        </div>

        {/* Make Dropdown */}
        <div className="flex flex-col items-start w-full" style={{ gap: "12px" }}>
          <SectionHeader title="Make" section="make" />
          {expandedSections.make && (
            <Select
              value={search.make || ""}
              onValueChange={(value) => {
                setSearch({ ...search, make: value, model: undefined, trim: undefined });
              }}
            >
              <SelectTrigger
                className="w-full h-12 bg-white dark:bg-slate-800 text-[#737373] dark:text-slate-50"
                style={{
                  border: "1.5px solid #008CFF",
                  borderRadius: "6px",
                  fontFamily: "Satoshi, sans-serif",
                  fontSize: "16px",
                  lineHeight: "24px",
                  letterSpacing: "-0.2px",
                }}
              >
                <SelectValue placeholder="Choose a Make" />
              </SelectTrigger>
              <SelectContent
                className="bg-[#F9FAFB] dark:bg-slate-900"
                style={{
                  border: "1px solid #E8E8E8",
                  borderRadius: "6px",
                  boxShadow: "0px 1px 2px rgba(166, 175, 195, 0.25)",
                }}
              >
                {carHierarchy.map((make) => (
                  <SelectItem
                    key={make.value}
                    value={make.value}
                    className="text-[#737373] dark:text-slate-50"
                    style={{
                      padding: "7px 16px",
                      fontFamily: "Satoshi, sans-serif",
                      fontSize: "16px",
                      lineHeight: "24px",
                      letterSpacing: "-0.2px",
                    }}
                  >
                    {make.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Model Dropdown */}
        <div className="flex flex-col items-start w-full" style={{ gap: "12px" }}>
          <SectionHeader title="Model" section="model" />
          {expandedSections.model && (
            <Select
              value={search.model || ""}
              onValueChange={(value) => {
                setSearch({ ...search, model: value, trim: undefined });
              }}
              disabled={!search.make || availableModels.length === 0}
            >
              <SelectTrigger
                className="w-full h-12 bg-white dark:bg-slate-800 text-[#737373] dark:text-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  border: "1.5px solid #008CFF",
                  borderRadius: "6px",
                  fontFamily: "Satoshi, sans-serif",
                  fontSize: "16px",
                  lineHeight: "24px",
                  letterSpacing: "-0.2px",
                }}
              >
                <SelectValue placeholder={search.make ? "Choose a Model" : "Select a Make first"} />
              </SelectTrigger>
              <SelectContent
                className="bg-[#F9FAFB] dark:bg-slate-900"
                style={{
                  border: "1px solid #E8E8E8",
                  borderRadius: "6px",
                  boxShadow: "0px 1px 2px rgba(166, 175, 195, 0.25)",
                }}
              >
                {availableModels.map((model) => (
                  <SelectItem
                    key={model.value}
                    value={model.value}
                    className="text-[#737373] dark:text-slate-50"
                    style={{
                      padding: "7px 16px",
                      fontFamily: "Satoshi, sans-serif",
                      fontSize: "16px",
                      lineHeight: "24px",
                      letterSpacing: "-0.2px",
                    }}
                  >
                    {model.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Trim Dropdown */}
        <div className="flex flex-col items-start w-full" style={{ gap: "12px" }}>
          <SectionHeader title="Trim" section="trim" />
          {expandedSections.trim && (
            <Select
              value={search.trim || ""}
              onValueChange={(value) => setSearch({ ...search, trim: value })}
              disabled={!search.model || availableTrims.length === 0}
            >
              <SelectTrigger
                className="w-full h-12 bg-white dark:bg-slate-800 text-[#737373] dark:text-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  border: "1.5px solid #008CFF",
                  borderRadius: "6px",
                  fontFamily: "Satoshi, sans-serif",
                  fontSize: "16px",
                  lineHeight: "24px",
                  letterSpacing: "-0.2px",
                }}
              >
                <SelectValue placeholder={search.model ? "Choose a Trim" : "Select a Model first"} />
              </SelectTrigger>
              <SelectContent
                className="bg-[#F9FAFB] dark:bg-slate-900"
                style={{
                  border: "1px solid #E8E8E8",
                  borderRadius: "6px",
                  boxShadow: "0px 1px 2px rgba(166, 175, 195, 0.25)",
                }}
              >
                {availableTrims.map((trim) => (
                  <SelectItem
                    key={trim.value}
                    value={trim.value}
                    className="text-[#737373] dark:text-slate-50"
                    style={{
                      padding: "7px 16px",
                      fontFamily: "Satoshi, sans-serif",
                      fontSize: "16px",
                      lineHeight: "24px",
                      letterSpacing: "-0.2px",
                    }}
                  >
                    {trim.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>


        {/* Mileage Range */}
        <div className="flex flex-col items-start w-full" style={{ gap: "12px" }}>
          <SectionHeader title="Mileage" section="mileage" />
          {expandedSections.mileage && (
            <RangeSlider
              label="Mileage"
              max={250000}
              maxLabel="250,000+"
              min={0}
              minLabel="0"
              minVal={search?.mileage?.min || 0}
              maxVal={search?.mileage?.max || 250000}
              onRangeChange={(min, max) => handleRangeChange("mileage", min, max)}
            />
          )}
        </div>


        {/* Price Range */}
        <div className="flex flex-col items-start w-full" style={{ gap: "12px" }}>
          <SectionHeader title="Price Range" section="priceRange" />
          {expandedSections.priceRange && (
            <RangeSlider
              label="Price"
              max={250000}
              maxLabel="$250,000+"
              min={0}
              minLabel="$0"
              minVal={search?.price?.min || 0}
              maxVal={search?.price?.max || 250000}
              onRangeChange={(min, max) => handleRangeChange("price", min, max)}
              formatMax={(val) => val >= 200000 ? `$${val.toLocaleString()}+` : `$${val.toLocaleString()}`}
              formatMin={(val) => `$${val.toLocaleString()}`}
            />
          )}
        </div>


        {/* Seats */}
        <div className="flex flex-col items-start w-full" style={{ gap: "12px" }}>
          <SectionHeader title="Seats" section="seats" />
          {expandedSections.seats && (
            <RangeSlider
              label="Seats"
              max={10}
              maxLabel="10"
              min={2}
              minLabel="2"
              minVal={search?.seats?.min || 2}
              maxVal={search?.seats?.max || 10}
              onRangeChange={(min, max) => handleRangeChange("seats", min, max)}
            />
          )}
        </div>

        {/* Zip Code */}
        <div className="flex flex-col items-start w-full" style={{ gap: "12px" }}>
          <SectionHeader title="Zip Code" section="zipCode" />
          {expandedSections.zipCode && (
            <Input
              placeholder="Enter zip code"
              value={search.zipcode || ""}
              type="number"
              onChange={(e) => setSearch({ ...search, zipcode: e.target.value })}
              className="h-12 w-full bg-white dark:bg-slate-800 text-[#424242] dark:text-slate-50 placeholder:text-[#B1B1B1]"
              style={{
                border: "1px solid #E8E8E8",
                borderRadius: "8px",
                padding: "12px 16px 12px 22px",
                fontFamily: "Satoshi, sans-serif",
                fontSize: "16px",
                lineHeight: "24px",
                letterSpacing: "-0.2px",
              }}
            />
          )}
        </div>

        {/* Distance Meter Range */}
        <div className="flex flex-col items-start w-full" style={{ gap: "12px" }}>
          <SectionHeader title="Distance Meter" section="distanceMeter" />
          {expandedSections.distanceMeter && (
            <RangeSlider
              label="Distance"
              max={500}
              maxLabel="Nationwide"
              min={0}
              minLabel="0"
              minVal={search?.distanceMeter?.min || 0}
              maxVal={search?.distanceMeter?.max || 500}
              onRangeChange={(min, max) => handleRangeChange("distanceMeter", min, max)}
              formatMax={(val) => val >= 500 ? "Nationwide" : `${val.toLocaleString()} mi`}
              formatMin={(val) => `${val.toLocaleString()} mi`}
            />
          )}
        </div>


        {/* Fuel Type - Multiple Selection Tags */}
        <div className="flex flex-col items-start w-full" style={{ gap: "16px" }}>
          <SectionHeader title="Fuel Type" section="fuelType" />
          {expandedSections.fuelType && (
            <div
              className="flex flex-row flex-wrap items-start w-full"
              style={{ gap: "10px" }}
            >
              {fuelTypes.map((type) => {
                const isSelected = (search.fuelType || []).includes(type);
                return (
                  <button
                    key={type}
                    onClick={() => {
                      const currentTypes = search.fuelType || [];
                      const updatedTypes = isSelected
                        ? currentTypes.filter((t) => t !== type)
                        : [...currentTypes, type];
                      setSearch({
                        ...search,
                        fuelType: updatedTypes.length > 0 ? updatedTypes : undefined,
                      });
                    }}
                    className="flex flex-row items-center transition-all"
                    style={{
                      padding: "5px 14px",
                      gap: "8px",
                      background: isSelected ? "#008CFF" : "#E9ECEF",
                      opacity: isSelected ? 1 : 0.4,
                      borderRadius: "50px",
                      fontFamily: "Satoshi, sans-serif",
                      fontSize: "16px",
                      lineHeight: "24px",
                      letterSpacing: "-0.2px",
                      color: isSelected ? "#FFFFFF" : "#212529",
                    }}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Drive Type - Multiple Selection Tags */}
        <div className="flex flex-col items-start w-full" style={{ gap: "16px" }}>
          <SectionHeader title="Drive Type" section="driveType" />
          {expandedSections.driveType && (
            <div
              className="flex flex-row flex-wrap items-start w-full"
              style={{ gap: "10px" }}
            >
              {driveTypes.map((type) => {
                const isSelected = (search.driveType || []).includes(type);
                return (
                  <button
                    key={type}
                    onClick={() => {
                      const currentTypes = search.driveType || [];
                      const updatedTypes = isSelected
                        ? currentTypes.filter((t) => t !== type)
                        : [...currentTypes, type];
                      setSearch({
                        ...search,
                        driveType: updatedTypes.length > 0 ? updatedTypes : undefined,
                      });
                    }}
                    className="flex flex-row items-center transition-all"
                    style={{
                      padding: "5px 14px",
                      gap: "8px",
                      background: isSelected ? "#008CFF" : "#E9ECEF",
                      opacity: isSelected ? 1 : 0.4,
                      borderRadius: "50px",
                      fontFamily: "Satoshi, sans-serif",
                      fontSize: "16px",
                      lineHeight: "24px",
                      letterSpacing: "-0.2px",
                      color: isSelected ? "#FFFFFF" : "#212529",
                    }}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Transmission - Multiple Selection Tags */}
        <div className="flex flex-col items-start w-full" style={{ gap: "16px" }}>
          <SectionHeader title="Transmission" section="transmission" />
          {expandedSections.transmission && (
            <div
              className="flex flex-row flex-wrap items-start w-full"
              style={{ gap: "10px" }}
            >
              {transmissionTypes.map((type) => {
                const isSelected = (search.transmission || []).includes(type);
                return (
                  <button
                    key={type}
                    onClick={() => {
                      const currentTypes = search.transmission || [];
                      const updatedTypes = isSelected
                        ? currentTypes.filter((t) => t !== type)
                        : [...currentTypes, type];
                      setSearch({
                        ...search,
                        transmission: updatedTypes.length > 0 ? updatedTypes : undefined,
                      });
                    }}
                    className="flex flex-row items-center transition-all"
                    style={{
                      padding: "5px 14px",
                      gap: "8px",
                      background: isSelected ? "#008CFF" : "#E9ECEF",
                      opacity: isSelected ? 1 : 0.4,
                      borderRadius: "50px",
                      fontFamily: "Satoshi, sans-serif",
                      fontSize: "16px",
                      lineHeight: "24px",
                      letterSpacing: "-0.2px",
                      color: isSelected ? "#FFFFFF" : "#212529",
                    }}
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        {/* Body Type - Checkboxes */}
        <div className="flex flex-col items-start w-full" style={{ gap: "16px" }}>
          <SectionHeader title="Body Type" section="bodyType" />
          {expandedSections.bodyType && (
            <div
              className="flex flex-col items-start w-full"
              style={{ padding: "12px", gap: "16px" }}
            >
              {bodyTypes.map((feature) => (
                <div
                  key={feature.value}
                  className="flex items-center gap-3 shrink-0"
                >
                  <CircularCheckbox
                    id={feature.value}
                    checked={(search.bodyType || []).includes(feature.value)}
                    onCheckedChange={() =>
                      handleCheckboxChange("bodyType", feature.value)
                    }
                  />
                  <label
                    htmlFor={feature.value}
                    className="cursor-pointer text-[#737373] dark:text-slate-50"
                    style={{
                      fontFamily: "Satoshi, sans-serif",
                      fontSize: "16px",
                      lineHeight: "24px",
                      letterSpacing: "-0.2px",
                    }}
                  >
                    {feature.label}
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Features Section with ALL Subcategories */}
        <div className="flex flex-col items-start w-full" style={{ gap: "16px" }}>
          <SectionHeader title="Features" section="features" />
          {expandedSections.features && (
            <div className="flex flex-col items-start w-full">
              {/* Exterior Features */}
              <div
                className="flex flex-col items-start w-full"
                style={{ padding: "12px", gap: "16px" }}
              >
                <CategoryLabel text="Exterior Features" className="dark:text-white" />
                {exteriorFeatures.map((feature) => (
                  <div
                    key={feature.value}
                    className="flex items-center gap-3 shrink-0"
                  >
                    <CircularCheckbox
                      id={feature.value}
                      checked={(search.exteriorFeatures || []).includes(
                        feature.value
                      )}
                      onCheckedChange={() =>
                        handleCheckboxChange("exteriorFeatures", feature.value)
                      }
                    />
                    <label
                      htmlFor={feature.value}
                      className="cursor-pointer text-[#737373] dark:text-slate-50"
                      style={{
                        fontFamily: "Satoshi, sans-serif",
                        fontSize: "16px",
                        lineHeight: "24px",
                        letterSpacing: "-0.2px",
                      }}
                    >
                      {feature.label}
                    </label>
                  </div>
                ))}
              </div>

              {/* Other Features */}
              <div
                className="flex flex-col items-start w-full"
                style={{ padding: "12px", gap: "16px" }}
              >
                <CategoryLabel text="Other Features" />
                {otherFeatures.map((feature) => (
                  <div
                    key={feature.value}
                    className="flex items-center gap-3 shrink-0"
                  >
                    <CircularCheckbox
                      id={feature.value}
                      checked={(search.otherFeatures || []).includes(
                        feature.value
                      )}
                      onCheckedChange={() =>
                        handleCheckboxChange("otherFeatures", feature.value)
                      }
                    />
                    <label
                      htmlFor={feature.value}
                      className="cursor-pointer text-[#737373] dark:text-slate-50"
                      style={{
                        fontFamily: "Satoshi, sans-serif",
                        fontSize: "16px",
                        lineHeight: "24px",
                        letterSpacing: "-0.2px",
                      }}
                    >
                      {feature.label}
                    </label>
                  </div>
                ))}
              </div>

              {/* Technology Features */}
              <div
                className="flex flex-col items-start w-full"
                style={{ padding: "12px", gap: "16px" }}
              >
                <CategoryLabel text="Technology Features" />
                {technologyFeatures.map((feature) => (
                  <div
                    key={feature.value}
                    className="flex items-center gap-3 shrink-0"
                  >
                    <CircularCheckbox
                      id={feature.value}
                      checked={(search.technologyFeatures || []).includes(
                        feature.value
                      )}
                      onCheckedChange={() =>
                        handleCheckboxChange("technologyFeatures", feature.value)
                      }
                    />
                    <label
                      htmlFor={feature.value}
                      className="cursor-pointer text-[#737373] dark:text-slate-50"
                      style={{
                        fontFamily: "Satoshi, sans-serif",
                        fontSize: "16px",
                        lineHeight: "24px",
                        letterSpacing: "-0.2px",
                      }}
                    >
                      {feature.label}
                    </label>
                  </div>
                ))}
              </div>

              {/* Interior Features */}
              <div
                className="flex flex-col items-start w-full"
                style={{ padding: "12px", gap: "16px" }}
              >
                <CategoryLabel text="Interior Features" />
                {interiorFeatures.map((feature) => (
                  <div
                    key={feature.value}
                    className="flex items-center gap-3 shrink-0"
                  >
                    <CircularCheckbox
                      id={feature.value}
                      checked={(search.interiorFeatures || []).includes(
                        feature.value
                      )}
                      onCheckedChange={() =>
                        handleCheckboxChange("interiorFeatures", feature.value)
                      }
                    />
                    <label
                      htmlFor={feature.value}
                      className="cursor-pointer text-[#737373] dark:text-slate-50"
                      style={{
                        fontFamily: "Satoshi, sans-serif",
                        fontSize: "16px",
                        lineHeight: "24px",
                        letterSpacing: "-0.2px",
                      }}
                    >
                      {feature.label}
                    </label>
                  </div>
                ))}
              </div>

              {/* Safety Features */}
              <div
                className="flex flex-col items-start w-full"
                style={{ padding: "12px", gap: "16px" }}
              >
                <CategoryLabel text="Safety Features" />
                {safetyFeatures.map((feature) => (
                  <div
                    key={feature.value}
                    className="flex items-center gap-3 shrink-0"
                  >
                    <CircularCheckbox
                      id={feature.value}
                      checked={(search.safetyFeatures || []).includes(
                        feature.value
                      )}
                      onCheckedChange={() =>
                        handleCheckboxChange("safetyFeatures", feature.value)
                      }
                    />
                    <label
                      htmlFor={feature.value}
                      className="cursor-pointer text-[#737373] dark:text-slate-50"
                      style={{
                        fontFamily: "Satoshi, sans-serif",
                        fontSize: "16px",
                        lineHeight: "24px",
                        letterSpacing: "-0.2px",
                      }}
                    >
                      {feature.label}
                    </label>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Cylinders - Checkboxes */}
        <div className="flex flex-col items-start w-full" style={{ gap: "16px" }}>
          <SectionHeader title="Cylinders" section="cylinders" />
          {expandedSections.cylinders && (
            <div
              className="flex flex-col items-start w-full"
              style={{ padding: "12px", gap: "16px" }}
            >
              {cylinders.map((feature) => (
                <div
                  key={feature.value}
                  className="flex items-center gap-3 shrink-0"
                >
                  <CircularCheckbox
                    id={feature.value}
                    checked={(search.cylinders || []).includes(feature.value)}
                    onCheckedChange={() =>
                      handleCheckboxChange("cylinders", feature.value)
                    }
                  />
                  <label
                    htmlFor={feature.value}
                    className="cursor-pointer text-[#737373] dark:text-slate-50"
                    style={{
                      fontFamily: "Satoshi, sans-serif",
                      fontSize: "16px",
                      lineHeight: "24px",
                      letterSpacing: "-0.2px",
                    }}
                  >
                    {feature.label}
                  </label>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Seller Type - Radio */}
        <div className="flex flex-col items-start w-full" style={{ gap: "16px" }}>
          <SectionHeader title="Seller Type" section="sellerType" />
          {expandedSections.sellerType && (
            <div
              className="flex flex-col items-start w-full"
              style={{ padding: "12px", gap: "16px" }}
            >
              <div className="flex items-center gap-3 shrink-0">
                <CircularCheckbox
                  id="private-seller"
                  checked={search.sellerType === "private"}
                  onCheckedChange={() => {
                    setSearch({
                      ...search,
                      sellerType: search.sellerType === "private" ? undefined : "private",
                    });
                  }}
                />
                <label
                  htmlFor="private-seller"
                  className="cursor-pointer text-[#737373] dark:text-slate-50"
                  style={{
                    fontFamily: "Satoshi, sans-serif",
                    fontSize: "16px",
                    lineHeight: "24px",
                    letterSpacing: "-0.2px",
                  }}
                >
                  Private
                </label>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <CircularCheckbox
                  id="dealer-seller"
                  checked={search.sellerType === "dealer"}
                  onCheckedChange={() => {
                    setSearch({
                      ...search,
                      sellerType: search.sellerType === "dealer" ? undefined : "dealer",
                    });
                  }}
                />
                <label
                  htmlFor="dealer-seller"
                  className="cursor-pointer text-[#737373] dark:text-slate-50"
                  style={{
                    fontFamily: "Satoshi, sans-serif",
                    fontSize: "16px",
                    lineHeight: "24px",
                    letterSpacing: "-0.2px",
                  }}
                >
                  Dealer
                </label>
              </div>
            </div>
          )}
        </div>
        {/* Exterior Color - Multiple Color Checkboxes with Selected Tags */}
        <div className="flex flex-col items-start w-full" style={{ gap: "16px" }}>
          <SectionHeader title="Exterior Color" section="exteriorColor" />
          {expandedSections.exteriorColor && (
            <>
              {/* Selected Colors Tags - Always visible */}
              {(search.exteriorColor || []).length > 0 && (
                <div
                  className="grid grid-cols-3 w-full gap-4"
                  style={{ gap: "6px" }}
                >
                  {(search.exteriorColor || []).map((selectedColor) => {
                    const colorObj = exteriorColors.find(
                      (c) => c.value === selectedColor
                    );
                    return (
                      <div
                        key={selectedColor}
                        className="flex flex-row items-center justify-between gap-2 bg-gray-200 dark:bg-slate-700"
                        style={{ padding: "6px 12px", borderRadius: "50px" }}
                      >
                        <span
                          className="text-gray-900 dark:text-slate-100"
                          style={{
                            fontFamily: "Satoshi, sans-serif",
                            fontSize: "12px",
                            lineHeight: "20px",
                            letterSpacing: "-0.1px",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {colorObj?.name.slice(0, 8)}
                        </span>
                        <div
                          className="w-4 h-4 rounded-full flex-shrink-0"
                          style={{
                            background: selectedColor, // Remove the # prefix
                            border:
                              selectedColor === "#FFFFFF"
                                ? "1px solid #E8E8E8"
                                : "none",
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Scrollable Color Checkboxes Container */}
              <div
                className="flex flex-col items-start w-full overflow-y-auto"
                style={{
                  padding: "12px",
                  gap: "16px",
                  maxHeight: "300px",
                }}
              >
                {exteriorColors.map((color) => (
                  <div
                    key={color.value}
                    className="flex flex-row justify-between items-center w-full"
                    style={{ gap: "16px" }}
                  >
                    <div className="flex items-center gap-3 shrink-0">
                      <CircularCheckbox
                        id={`exterior-${color.value}`}
                        checked={(search.exteriorColor || []).includes(color.value)}
                        onCheckedChange={() => {
                          const currentColors = search.exteriorColor || [];
                          const isSelected = currentColors.includes(color.value);
                          const updatedColors = isSelected
                            ? currentColors.filter((c) => c !== color.value)
                            : [...currentColors, color.value];
                          setSearch({
                            ...search,
                            exteriorColor:
                              updatedColors.length > 0 ? updatedColors : undefined,
                          });
                        }}
                      />
                      <label
                        htmlFor={`exterior-${color.value}`}
                        className="cursor-pointer text-[#737373] dark:text-slate-50"
                        style={{
                          fontFamily: "Satoshi, sans-serif",
                          fontSize: "16px",
                          lineHeight: "24px",
                          letterSpacing: "-0.4px",
                        }}
                      >
                        {color.name}
                      </label>
                    </div>
                    <div
                      className="w-6 h-6 rounded-full flex-shrink-0"
                      style={{
                        background: color.value,
                        border:
                          color.value === "#FFFFFF" ? "1px solid #E8E8E8" : "none",
                      }}
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Interior Color - Multiple Color Checkboxes with Selected Tags */}
        <div className="flex flex-col items-start w-full" style={{ gap: "16px" }}>
          <SectionHeader title="Interior Color" section="interiorColor" />
          {expandedSections.interiorColor && (
            <>
              {/* Selected Colors Tags - Always visible */}
              {(search.interiorColor || []).length > 0 && (
                <div
                  className="grid grid-cols-3 w-full gap-4"
                  style={{ gap: "6px" }}
                >
                  {(search.interiorColor || []).map((selectedColor) => {
                    const colorObj = interiorColors.find(
                      (c) => c.value === selectedColor
                    );
                    return (
                      <div
                        key={selectedColor}
                        className="flex flex-row items-center justify-between gap-2 bg-gray-200 dark:bg-slate-700"
                        style={{ padding: "6px 12px", borderRadius: "50px" }}
                      >
                        <span
                          className="text-gray-900 dark:text-slate-100"
                          style={{
                            fontFamily: "Satoshi, sans-serif",
                            fontSize: "12px",
                            lineHeight: "20px",
                            letterSpacing: "-0.1px",
                            whiteSpace: "nowrap",
                          }}
                        >
                          {colorObj?.name.slice(0, 8)}
                        </span>
                        <div
                          className="w-4 h-4 rounded-full flex-shrink-0"
                          style={{
                            background: selectedColor, // Remove the # prefix
                            border:
                              selectedColor === "#FFFFFF"
                                ? "1px solid #E8E8E8"
                                : "none",
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Scrollable Color Checkboxes Container */}
              <div
                className="flex flex-col items-start w-full overflow-y-auto"
                style={{
                  padding: "12px",
                  gap: "16px",
                  maxHeight: "300px",
                }}
              >
                {interiorColors.map((color) => (
                  <div
                    key={color.value}
                    className="flex flex-row justify-between items-center w-full"
                    style={{ gap: "16px" }}
                  >
                    <div className="flex items-center gap-3 shrink-0">
                      <CircularCheckbox
                        id={`interior-${color.value}`}
                        checked={(search.interiorColor || []).includes(color.value)}
                        onCheckedChange={() => {
                          const currentColors = search.interiorColor || [];
                          const isSelected = currentColors.includes(color.value);
                          const updatedColors = isSelected
                            ? currentColors.filter((c) => c !== color.value)
                            : [...currentColors, color.value];
                          setSearch({
                            ...search,
                            interiorColor:
                              updatedColors.length > 0 ? updatedColors : undefined,
                          });
                        }}
                      />
                      <label
                        htmlFor={`interior-${color.value}`}
                        className="cursor-pointer text-[#737373] dark:text-slate-50"
                        style={{
                          fontFamily: "Satoshi, sans-serif",
                          fontSize: "16px",
                          lineHeight: "24px",
                          letterSpacing: "-0.2px",
                        }}
                      >
                        {color.name}
                      </label>
                    </div>
                    <div
                      className="w-6 h-6 rounded-full flex-shrink-0"
                      style={{
                        background: color.value,
                        border:
                          color.value === "#FFFFFF" ? "1px solid #E8E8E8" : "none",
                      }}
                    />
                  </div>
                ))}
              </div>
            </>
          )}
        </div>



        {/* Action Buttons */}
        <div className="flex gap-3 w-full" style={{ paddingTop: "16px" }}>
          {/* <Button
            className="flex-1 h-12 text-white font-medium rounded-lg hover:bg-[#0078DD] transition-colors"
            style={{
              background: "#008CFF",
              fontFamily: "Satoshi, sans-serif",
              fontSize: "16px",
              lineHeight: "24px",
              letterSpacing: "-0.2px",
            }}
            onClick={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <Search className="mr-2 h-4 w-4" />
            Search
          </Button> */}
          <Button
            variant="outline"
            className="flex-1 h-12 font-medium rounded-lg text-[#737373] dark:text-white bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
            style={{
              border: "1px solid #E8E8E8",
              fontFamily: "Satoshi, sans-serif",
              fontSize: "16px",
              lineHeight: "24px",
              letterSpacing: "-0.2px",
            }}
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
