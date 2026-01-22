"use client";

import { useState, useEffect, useMemo } from "react";
import { useSession } from "next-auth/react";
import Card, { ICard } from "@/components/FindCar/Card";
import Sidebar from "@/components/FindCar/Sidebar";
import { PaginationComponent } from "./Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Filter, Heart, SortAsc } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CircularCheckbox } from "@/components/ui/circular-checkbox";
import { useZipCode } from "@/app/context/ZipCodeContext";

interface FindYouCarProps {
  searchParams: any;
}

// ---------- dynamic features types ----------
type FeatureBuckets = {
  exteriorFeatures: string[];
  interiorFeatures: string[];
  technologyFeatures: string[];
  safetyFeatures: string[];
  otherFeatures: string[];
};

type FeatureCounts = {
  exteriorFeatures: Record<string, number>;
  interiorFeatures: Record<string, number>;
  technologyFeatures: Record<string, number>;
  safetyFeatures: Record<string, number>;
  otherFeatures: Record<string, number>;
};

// Add this new type for make items
type MakeItem = {
  value: string;
  label: string;
  count: number;
};

// ---------- props ----------
// ---------- props ----------
type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
  listings: any[];
  availableFeatures?: FeatureBuckets;
  featureCounts?: FeatureCounts;
  dynamicOptions?: {
    makes: { value: string; label: string; count: number }[];  // Changed from string[]
    models: string[];
    trims: string[];
    bodyTypes: string[];
    cylinders: string[];
    counts: {
      make: Record<string, number>;
      model: Record<string, number>;
      trim: Record<string, number>;
      bodyType: Record<string, number>;
      cylinders: Record<string, number>;
    };
  };
};

type DynamicOptionCounts = {
  make: Record<string, number>;
  model: Record<string, number>;
  trim: Record<string, number>;
  bodyType: Record<string, number>;
  cylinders: Record<string, number>;
};

// Extended ICard type with calculated distance
interface ICardWithDistance extends ICard {
  calculatedDistance?: number;
}

// Distance calculation utilities
async function getCoordinatesFromZip(zipCode: string): Promise<{ lat: number; lon: number } | null> {
  try {
    const response = await fetch(`https://api.zippopotam.us/us/${zipCode}`);
    console.log("the resopnse", response);
    if (!response.ok) return null;

    const data = await response.json();
    if (data.places && data.places.length > 0) {
      return {
        lat: parseFloat(data.places[0].latitude),
        lon: parseFloat(data.places[0].longitude)
      };
    }
    return null;
  } catch (error) {
    console.error('Error fetching coordinates for zip:', zipCode, error);
    return null;
  }
}

function haversine(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 3958.8; // miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;

  return 2 * R * Math.asin(Math.sqrt(a));
}

function extractMakeModelTrim(filters: Array<Record<string, any>>) {
  let make: string | undefined;
  let model: string | undefined;
  let trim: string | undefined;
  for (const f of filters) {
    const [k, v] = Object.entries(f)[0] ?? [];
    if (k === "make") make = String(v);
    if (k === "model") model = String(v);
    if (k === "trim") trim = String(v);
  }
  return { make, model, trim };
}

function normalize(s?: string | null) {
  return s?.toLowerCase().trim() ?? "";
}

function formatMakeLabel(raw: string) {
  const s = raw.trim();
  if (!s) return s;

  const parts = s.split(/([ -])/g);

  return parts
    .map((p) => {
      if (p === " " || p === "-") return p;
      const token = p.replace(/\s+/g, "");
      if (!token) return p;

      if (/^[a-z0-9]+$/i.test(token) && token.length <= 3) return token.toUpperCase();

      return token.charAt(0).toUpperCase() + token.slice(1).toLowerCase();
    })
    .join("");
}

type SortOption =
  | "price-low"
  | "price-high"
  | "mileage-low"
  | "mileage-high"
  | "distance-closest"
  | "default";

function parseFilters(searchKeys?: string) {
  if (!searchKeys) return [];
  try {
    return JSON.parse(decodeURIComponent(searchKeys)) as Array<Record<string, any>>;
  } catch {
    return [];
  }
}

function applyFilters(list: ICardWithDistance[], filters: Array<Record<string, any>>) {
  if (!filters.length) return list;
  return list.filter((item) => {
    return filters.every((f) => {
      const [key, value] = Object.entries(f)[0] ?? [];
      if (!key) return true;
      switch (key) {
        case "make":
          return item.make?.toLowerCase() === String(value).toLowerCase();
        case "model":
          return item.model?.toLowerCase().includes(String(value).toLowerCase());
        case "trim":
          return item.trim?.toLowerCase() === String(value).toLowerCase();
        case "price":
          return (
            (item.otdPrice ?? 0) >= (value?.min ?? 0) &&
            (value?.max < 200000 ? (item.otdPrice ?? 0) <= value.max : true)
          );
        case "mileage":
          return (
            (item.mileage ?? 0) >= (value?.min ?? 0) &&
            (item.mileage ?? 0) <= (value?.max ?? Number.MAX_SAFE_INTEGER)
          );
        case "year": {
          const currentYear = new Date().getFullYear();
          const min = value?.min ?? 0;
          const max = value?.max ?? currentYear;
          return (item.year ?? 0) >= min && (max < currentYear ? (item.year ?? 0) <= max : true);
        }
        case "seats":
          return (
            (item.seats ?? 0) >= (value?.min ?? 0) &&
            (item.seats ?? 0) <= (value?.max ?? Number.MAX_SAFE_INTEGER)
          );
        case "zipcode":
          return item.zipcode?.startsWith(String(value));
        case "distanceMeter":
          // Use calculated distance instead of item.distanceMeter
          if (value?.max >= 500) {
            // Nationwide - show all
            return true;
          }
          // Filter by calculated distance
          const distance = item.calculatedDistance ?? Infinity;
          return distance >= (value?.min ?? 0) && distance <= (value?.max ?? 500);
        case "fuelType":
          return Array.isArray(value) ? value.includes(item.fuelType) : item.fuelType === value;
        case "driveType":
          return Array.isArray(value) ? value.includes(item.driveType) : item.driveType === value;
        case "transmission":
          return Array.isArray(value) ? value.includes(item.transmission) : item.transmission === value;
        case "bodyType":
          return Array.isArray(value) && value.length ? value.includes(item.bodyType) : true;
        case "cylinders":
          return Array.isArray(value) && value.length ? value.includes(item.cylinders) : true;
        case "sellerType":
          return item.sellerType === value;
        case "exteriorColor":
          return Array.isArray(value) && value.length ? value.includes(item.exteriorColor) : true;
        case "interiorColor":
          return Array.isArray(value) && value.length ? value.includes(item.interiorColor) : true;
        case "exteriorFeatures":
          return Array.isArray(value) && value.length
            ? (item.exteriorFeatures ?? []).some((v) => value.includes(v))
            : true;
        case "interiorFeatures":
          return Array.isArray(value) && value.length
            ? (item.interiorFeatures ?? []).some((v) => value.includes(v))
            : true;
        case "technologyFeatures":
          return Array.isArray(value) && value.length
            ? (item.technologyFeatures ?? []).some((v) => value.includes(v))
            : true;
        case "safetyFeatures":
          return Array.isArray(value) && value.length
            ? (item.safetyFeatures ?? []).some((v) => value.includes(v))
            : true;
        case "otherFeatures":
          return Array.isArray(value) && value.length
            ? (item.otherFeatures ?? []).some((v) => value.includes(v))
            : true;
        default:
          return true;
      }
    });
  });
}

export default function FindYouCarClient({ searchParams }: FindYouCarProps) {
  const { data: session } = useSession();
  const { userCoordinates, zipCode: globalZipCode } = useZipCode();

  // Add to the top of your component
  const [userTaxData, setUserTaxData] = useState<any>(null);
  const [taxLoading, setTaxLoading] = useState(false);

  // Fetch tax data when component mounts
  useEffect(() => {
    const fetchUserTaxData = async () => {
      // Get zip code from localStorage
      const userZip = localStorage.getItem("userZipCode");

      if (!userZip) {
        console.log("No user zip code found in localStorage");
        return;
      }

      // Check if tax data is already in localStorage
      const cachedTaxData = localStorage.getItem(`taxData_${userZip}`);
      if (cachedTaxData) {
        try {
          const parsed = JSON.parse(cachedTaxData);
          setUserTaxData(parsed);
          console.log("Using cached tax data from localStorage");
          return;
        } catch (e) {
          console.error("Error parsing cached tax data:", e);
        }
      }

      // Fetch from API
      setTaxLoading(true);
      try {
        const response = await fetch(`/api/taxes/by-zip?zipCode=${userZip}`);
        const result = await response.json();

        if (result.success) {
          setUserTaxData(result.data);
          // Cache in localStorage
          localStorage.setItem(`taxData_${userZip}`, JSON.stringify(result.data));
          console.log("Fetched and cached tax data:", result.data);
        }
      } catch (error) {
        console.error("Error fetching tax data:", error);
      } finally {
        setTaxLoading(false);
      }
    };

    fetchUserTaxData();
  }, []);


  const calculateOTDPrice = (listingPrice: number) => {
    if (!userTaxData || !listingPrice) return listingPrice;

    const salesTax = listingPrice * userTaxData.combinedTaxRate;
    const otdPrice = listingPrice + salesTax + userTaxData.registrationFee;

    return Math.round(otdPrice);
  };


  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [allListings, setAllListings] = useState<ICard[]>([]);
  const [listingsWithDistance, setListingsWithDistance] = useState<ICardWithDistance[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [isLoading, setIsLoading] = useState(false);
  const [isCalculatingDistances, setIsCalculatingDistances] = useState(false);
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [likedListingIds, setLikedListingIds] = useState<number[]>([]);
  const [loadingLiked, setLoadingLiked] = useState(false);

  // 8 rows per page (on desktop layouts)
  const rowsPerPage = 8;

  const columnsPerRow = sidebarOpen ? 3 : 4;

  const itemsPerPage = rowsPerPage * columnsPerRow; // 24 or 32


  // In find-your-car/page.tsx (around line 370)
  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    setIsLoading(true);
    fetch("/api/listings", { signal: controller.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        console.log('API Response:', data);
        console.log('Is Array?', Array.isArray(data));

        // Extract the array from the response
        const listingsArray = Array.isArray(data) ? data : (data.listings || data.data || data.results || []);

        if (!cancelled) setAllListings(listingsArray);
      })
      .catch((e) => {
        if (!cancelled && e.name !== "AbortError") console.error("load all failed", e);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);


  // Calculate distances when listings or user coordinates change
  useEffect(() => {
    if (!allListings.length) {
      setListingsWithDistance([]);
      return;
    }

    // If no user coordinates, just copy listings without distance
    if (!userCoordinates) {
      setListingsWithDistance(
        allListings.map(listing => ({
          ...listing,
          calculatedDistance: undefined
        }))
      );
      return;
    }

    let cancelled = false;
    setIsCalculatingDistances(true);

    const calculateAllDistances = async () => {
      console.log('Calculating distances from user location:', globalZipCode, userCoordinates);

      const results = await Promise.all(
        allListings.map(async (listing) => {
          // If listing has no zip code, set distance to Infinity
          if (!listing.zipcode) {
            return {
              ...listing,
              calculatedDistance: Infinity
            };
          }

          // Get coordinates for listing's zip code
          const listingCoords = await getCoordinatesFromZip(listing.zipcode.toString());

          if (!listingCoords) {
            console.warn(`Could not get coordinates for listing zip: ${listing.zipcode}`);
            return {
              ...listing,
              calculatedDistance: Infinity
            };
          }

          // Calculate distance
          const distance = haversine(
            userCoordinates.lat,
            userCoordinates.lon,
            listingCoords.lat,
            listingCoords.lon
          );

          console.log(
            `Listing ID: ${listing.id}, Zip: ${listing.zipcode}, Distance: ${distance.toFixed(2)} mi`
          );

          return {
            ...listing,
            calculatedDistance: distance
          };
        })
      );

      if (!cancelled) {
        setListingsWithDistance(results);
        setIsCalculatingDistances(false);
        console.log('Distance calculation complete');
      }
    };

    calculateAllDistances();

    return () => {
      cancelled = true;
    };
  }, [allListings, userCoordinates, globalZipCode]);

  // Fetch liked listings when user is logged in
  useEffect(() => {
    if (!session?.user?.id) {
      setLikedListingIds([]);
      return;
    }

    const controller = new AbortController();
    let cancelled = false;

    setLoadingLiked(true);
    fetch("/api/listings/liked", { signal: controller.signal, cache: "no-store" })
      .then((r) => r.json())
      .then((data: { likedIds: number[] }) => {
        if (!cancelled) setLikedListingIds(data.likedIds || []);
      })
      .catch((e) => {
        if (!cancelled && e.name !== "AbortError") {
          console.error("Failed to fetch liked listings", e);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingLiked(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [session?.user?.id]);

  const searchKeysStr = searchParams?.searchKeys ?? "";
  const page = searchParams?.page ? parseInt(searchParams.page) : 1;

  const filtered = useMemo(() => {
    const filters = parseFilters(searchKeysStr);
    let result = applyFilters(listingsWithDistance, filters);

    // Apply favorites filter
    if (showFavoritesOnly && likedListingIds.length > 0) {
      result = result.filter((listing) => likedListingIds.includes(listing.id));
    }

    return result;
  }, [listingsWithDistance, searchKeysStr, showFavoritesOnly, likedListingIds]);

  const sorted = useMemo(() => {
    const data = [...filtered];
    switch (sortBy) {
      case "price-low":
        return data.sort((a, b) => (a.otdPrice || 0) - (b.otdPrice || 0));
      case "price-high":
        return data.sort((a, b) => (b.otdPrice || 0) - (a.otdPrice || 0));
      case "mileage-low":
        return data.sort((a, b) => (a.mileage || 0) - (b.mileage || 0));
      case "mileage-high":
        return data.sort((a, b) => (b.mileage || 0) - (a.mileage || 0));
      case "distance-closest":
        return data.sort((a, b) => (b.calculatedDistance || Infinity) - (a.calculatedDistance || Infinity));
      default:
        return data;
    }
  }, [filtered, sortBy]);

  const totalCount = sorted.length;
  const totalPages = Math.max(1, Math.ceil(totalCount / itemsPerPage));
  const currentPage = Math.min(Math.max(page, 1), totalPages);
  const pageSlice = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return sorted.slice(start, start + itemsPerPage);
  }, [sorted, currentPage, itemsPerPage]);

  const filtersObj = useMemo(() => parseFilters(searchKeysStr), [searchKeysStr]);

  const { make: selMake, model: selModel, trim: selTrim } = useMemo(
    () => extractMakeModelTrim(filtersObj),
    [filtersObj]
  );

  const cleanModel = (full: string, make?: string) => {
    let s = (full ?? "").trim();
    s = s.replace(/^\d{4}\s+/i, "");
    if (make) s = s.replace(new RegExp(`^${make}\\s+`, "i"), "");
    return s.trim();
  };


  const dynamicOptions = useMemo(() => {
    const makeAgg = new Map<string, { label: string; count: number }>();
    const modelMap = new Map<string, number>();
    const trimMap = new Map<string, number>();
    const bodyTypeMap = new Map<string, number>();
    const cylindersMap = new Map<string, number>();

    const addMake = (rawMake: string) => {
      const key = normalize(rawMake);
      if (!key) return;

      const prev = makeAgg.get(key);
      if (!prev) {
        makeAgg.set(key, { label: formatMakeLabel(rawMake), count: 1 });
      } else {
        makeAgg.set(key, { ...prev, count: prev.count + 1 });
      }
    };

    // Add this safety check
    if (!Array.isArray(allListings) || allListings.length === 0) {
      return {
        makes: [],
        models: [],
        trims: [],
        bodyTypes: [],
        cylinders: [],
        counts: {
          make: {},
          model: {},
          trim: {},
          bodyType: {},
          cylinders: {},
        },
      };
    }

    allListings &&
      allListings.forEach((item) => {
        if (item.make) addMake(item.make);

        // inside dynamicOptions useMemo
        if (item.model) {
          const okMake = selMake ? normalize(item.make) === normalize(selMake) : true;
          if (okMake) {
            const cleaned = cleanModel(item.model, formatMakeLabel(item.make ?? ""));
            if (cleaned) modelMap.set(cleaned, (modelMap.get(cleaned) ?? 0) + 1);
          }
        }

        if (item.trim) {
          const okMake = selMake ? normalize(item.make) === normalize(selMake) : true;
          const okModel = selModel ? normalize(item.model).includes(normalize(selModel)) : true;
          if (okMake && okModel) {
            trimMap.set(item.trim, (trimMap.get(item.trim) ?? 0) + 1);
          }
        }

        if (item.bodyType) {
          bodyTypeMap.set(item.bodyType, (bodyTypeMap.get(item.bodyType) ?? 0) + 1);
        }

        if (item.cylinders) {
          cylindersMap.set(item.cylinders, (cylindersMap.get(item.cylinders) ?? 0) + 1);
        }
      });

    const sortAlpha = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: "base" });

    // Convert makeAgg to array with normalized keys
    const makesArray = Array.from(makeAgg.entries()).map(([normalizedKey, data]) => ({
      value: normalizedKey,  // Use normalized key as value
      label: data.label,     // Use formatted label for display
      count: data.count
    })).sort((a, b) => sortAlpha(a.label, b.label));

    const makeCounts: Record<string, number> = {};
    makeAgg.forEach(({ label, count }, key) => {
      makeCounts[key] = count;  // Use normalized key for counts too
    });

    return {
      makes: makesArray,  // Now returns array of {value, label, count}
      models: Array.from(modelMap.keys()).sort(sortAlpha),
      trims: Array.from(trimMap.keys()).sort(sortAlpha),
      bodyTypes: Array.from(bodyTypeMap.keys()).sort(sortAlpha),
      cylinders: Array.from(cylindersMap.keys()).sort(sortAlpha),
      counts: {
        make: makeCounts,
        model: Object.fromEntries(modelMap),
        trim: Object.fromEntries(trimMap),
        bodyType: Object.fromEntries(bodyTypeMap),
        cylinders: Object.fromEntries(cylindersMap),
      },
    };
  }, [allListings, selMake, selModel]);


  const featureBaseSubset = useMemo(() => {
    return allListings.filter((item: any) => {
      const okMake = selMake ? normalize(item.make) === normalize(selMake) : true;
      const okModel = selModel ? normalize(item.model).includes(normalize(selModel)) : true;
      const okTrim = selTrim ? normalize(item.trim) === normalize(selTrim) : true;
      return okMake && okModel && okTrim;
    });
  }, [allListings, selMake, selModel, selTrim]);

  const availableFeatures = useMemo(() => {
    const toBuckets = <T extends string>(arr?: T[]) => (Array.isArray(arr) ? arr : []);
    const add = (map: Map<string, number>, k: string) => map.set(k, (map.get(k) ?? 0) + 1);

    const ex = new Map<string, number>();
    const inr = new Map<string, number>();
    const tech = new Map<string, number>();
    const saf = new Map<string, number>();
    const oth = new Map<string, number>();

    for (const item of featureBaseSubset) {
      toBuckets(item.exteriorFeatures).forEach((f) => add(ex, f));
      toBuckets(item.interiorFeatures).forEach((f) => add(inr, f));
      toBuckets(item.technologyFeatures).forEach((f) => add(tech, f));
      toBuckets(item.safetyFeatures).forEach((f) => add(saf, f));
      toBuckets(item.otherFeatures).forEach((f) => add(oth, f));
    }

    const sortAlpha = (a: string, b: string) => a.localeCompare(b, undefined, { sensitivity: "base" });

    const buckets: FeatureBuckets = {
      exteriorFeatures: Array.from(ex.keys()).sort(sortAlpha),
      interiorFeatures: Array.from(inr.keys()).sort(sortAlpha),
      technologyFeatures: Array.from(tech.keys()).sort(sortAlpha),
      safetyFeatures: Array.from(saf.keys()).sort(sortAlpha),
      otherFeatures: Array.from(oth.keys()).sort(sortAlpha),
    };

    const counts: FeatureCounts = {
      exteriorFeatures: Object.fromEntries(ex),
      interiorFeatures: Object.fromEntries(inr),
      technologyFeatures: Object.fromEntries(tech),
      safetyFeatures: Object.fromEntries(saf),
      otherFeatures: Object.fromEntries(oth),
    };

    return { buckets, counts };
  }, [featureBaseSubset]);

  const isLoadingData = isLoading || isCalculatingDistances;

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-[#070708] px-4 md:px-8 lg:px-20 py-12 lg:py-25">
      <div className="flex relative">
        <aside
          className={`${sidebarOpen ? "block" : "hidden"} fixed rounded-xl lg:sticky top-[78px] lg:top-0 left-0 z-40 lg:z-0 w-[350px] shrink-0 bg-white dark:bg-[#282828] transition-all duration-300 h-[calc(100vh-72px)] lg:h-max overflow-y-auto`}
        >
          <div className="lg:sticky rounded-xl lg:top-24 border-r border-[#E8E8E8] dark:border-[#424242] rounded-r-2xl">
            <Sidebar
              isOpen={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
              listings={allListings}
              availableFeatures={availableFeatures.buckets}
              featureCounts={availableFeatures.counts}
              dynamicOptions={dynamicOptions}
            />
          </div>
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <main
          className="flex-1 min-w-0 px-4 md:px-8 py-8"
          style={{ minHeight: "calc(100vh - 100px)" }}
        >
          <div className="mb-8">
            <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
              <div className="flex items-center gap-3 flex-wrap">
                {!sidebarOpen && (
                  <Button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    variant="outline"
                    className="flex items-center bg-white dark:bg-[#282828] hover:bg-gray-50 dark:hover:bg-[#424242]"
                    style={{
                      padding: "8px 18px",
                      gap: "5px",
                      border: "1px solid #008CFF",
                      borderRadius: "30px",
                      fontFamily: "Satoshi, sans-serif",
                      fontWeight: 500,
                      fontSize: "14px",
                      lineHeight: "22px",
                      letterSpacing: "-0.1px",
                      color: "#008CFF",
                    }}
                  >
                    <Filter className="w-[14px] h-[14px]" />
                    Filters
                  </Button>
                )}

                <h1 className="text-sm md:text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
                  Available Vehicles
                </h1>

                <Badge
                  variant="secondary"
                  className="bg-blue-50 dark:bg-blue-950/40 text-[#008CFF] dark:text-[#008CFF] border border-blue-200 dark:border-blue-800 text-sm font-medium"
                >
                  {totalCount} Found
                </Badge>

                {/* {isCalculatingDistances && (
                  <Badge
                    variant="secondary"
                    className="bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 text-xs"
                  >
                    Calculating distances...
                  </Badge>
                )} */}
              </div>

              <div className="flex items-center gap-2">
                {/* Show Favorites Checkbox */}
                {session?.user && (
                  <div className="flex items-center space-x-2 bg-white dark:bg-[#282828] px-4 py-1 mr-2 rounded-full border border-[#E8E8E8] dark:border-[#424242]">
                    <CircularCheckbox
                      id="show-favorites"
                      checked={showFavoritesOnly}
                      onCheckedChange={(checked) => setShowFavoritesOnly(checked as boolean)}
                      className="border-[#008CFF] data-[state=checked]:bg-[#008CFF] max-w-2 max-h-2"
                    />
                    <label
                      htmlFor="show-favorites"
                      className="text-xs font-medium text-gray-700 dark:text-white cursor-pointer flex items-center gap-1.5"
                    >
                      My Favorites
                    </label>
                  </div>
                )}

                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="h-11 rounded-none border border-[#E5E7EB] bg-white text-sm font-medium text-[#4B5563] px-3 sm:px-4 flex items-center gap-2 dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a] flex-shrink-0"
                    >
                      <SortAsc className="h-4 w-4 text-[#9CA3AF] dark:text-[#9CA3AF]" />
                      <span className="hidden sm:inline">Sort By</span>
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-64 rounded-none border border-[#E5E7EB] shadow-md dark:bg-[#282828] dark:border-[#424242]">
                    <div className="space-y-4">
                      <h4 className="font-medium text-sm text-[#111827] dark:text-white">Sort by</h4>
                      <div className="space-y-2">
                        {[
                          { type: 'default', value: 'Default' },
                          { type: 'price-low', value: 'Price: Low to High' },
                          { type: 'price-high', value: 'Price: High to Low' },
                          { type: 'mileage-low', value: 'Mileage: Low to High' },
                          { type: 'mileage-high', value: 'Mileage: High to Low' },
                          { type: 'distance-closest', value: 'Distance: Closest First' },
                        ].map(({ type, value }) => (
                          <div key={type} className="flex items-center space-x-2">
                            <CircularCheckbox
                              id={type}
                              checked={sortBy === type}
                              onCheckedChange={(checked: any) => {
                                if (checked) {
                                  setSortBy(type as SortOption);
                                }
                              }}
                            />
                            <label
                              htmlFor={type}
                              className="text-sm font-normal cursor-pointer text-[#4B5563] dark:text-[#B1B1B1]"
                            >
                              {value}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>

            </div>

            <Separator className="bg-[#E8E8E8] dark:bg-[#424242]" />
          </div>

          {isLoadingData && (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600 dark:text-[#B1B1B1]">
                  {isCalculatingDistances ? "Calculating distances..." : "Loading vehicles..."}
                </p>
              </div>
            </div>
          )}

          {!isLoadingData && pageSlice.length > 0 ? (
            <div className="space-y-8">
              <div
                className={`grid gap-6 auto-rows-max ${sidebarOpen
                  ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                  : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  }`}
              >
                {pageSlice.map((listing: ICardWithDistance) => (
                  // In your Card component props, update to:
                  <Card
                    key={listing.id}
                    {...listing}
                    otdPrice={calculateOTDPrice(listing.listingPrice || 0)}
                  />

                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center pt-8">
                  <PaginationComponent searchParams={searchParams} totalPages={totalPages} />
                </div>
              )}
            </div>
          ) : !isLoadingData ? (
            <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border-2 border-dashed bg-[#F9FAFB] dark:bg-[#282828] p-8 text-center border-[#E8E8E8] dark:border-[#424242]">
              <div className="mx-auto max-w-md">
                <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-white">
                  {showFavoritesOnly ? "No favorite vehicles found" : "No vehicles found"}
                </h3>
                <p className="text-sm text-gray-600 dark:text-[#B1B1B1]">
                  {showFavoritesOnly
                    ? "You haven't added any vehicles to your favorites yet"
                    : "Try adjusting your filters to see more results"}
                </p>
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
