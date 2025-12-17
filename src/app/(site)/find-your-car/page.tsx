"use client";

import { useState, useEffect, useMemo } from "react";
import Card, { ICard } from "@/components/FindCar/Card";
import Sidebar from "@/components/FindCar/Sidebar";
import { PaginationComponent } from "./Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Filter } from "lucide-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";

interface FindYouCarProps {
  searchParams: any;
}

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

// Add new types for dynamic options
type DynamicOptionCounts = {
  make: Record<string, number>;
  model: Record<string, number>;
  trim: Record<string, number>;
  bodyType: Record<string, number>;
  cylinders: Record<string, number>;
};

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

  // Split into tokens but keep separators (space and hyphen) so "Mercedes-Benz" stays hyphenated.
  const parts = s.split(/([ -])/g);

  return parts
    .map((p) => {
      if (p === " " || p === "-") return p;
      const token = p.replace(/\s+/g, "");
      if (!token) return p;

      // Uppercase likely acronyms (<=3 chars and letters/numbers only)
      if (/^[a-z0-9]+$/i.test(token) && token.length <= 3) return token.toUpperCase();

      // Title-case normal words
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

function applyFilters(list: ICard[], filters: Array<Record<string, any>>) {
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
          return value?.max < 500
            ? (item.distanceMeter ?? 0) >= (value?.min ?? 0) &&
            (item.distanceMeter ?? 0) <= (value?.max ?? Number.MAX_SAFE_INTEGER)
            : (item.distanceMeter ?? 0) >= (value?.min ?? 0);
        case "fuelType":
          return Array.isArray(value) ? value.includes(item.fuelType) : item.fuelType === value;
        case "driveType":
          return Array.isArray(value) ? value.includes(item.driveType) : item.driveType === value;
        case "transmission":
          return Array.isArray(value)
            ? value.includes(item.transmission)
            : item.transmission === value;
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
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [allListings, setAllListings] = useState<ICard[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [isLoading, setIsLoading] = useState(false);
  // const scrollPositionRef = useRef<number>(0);
  // const shouldRestoreScroll = useRef(false);

  const itemsPerPage = sidebarOpen ? 9 : 12;

  // useEffect(() => {
  //   if ("scrollRestoration" in history) {
  //     history.scrollRestoration = "manual";
  //   }
  // }, []);

  useEffect(() => {
    const controller = new AbortController();
    let cancelled = false;

    setIsLoading(true);
    fetch('/api/listings', { signal: controller.signal, cache: 'no-store' })
      .then((r) => r.json())
      .then((all: ICard[]) => {
        if (!cancelled) setAllListings(all);
      })
      .catch((e) => {
        if (!cancelled && e.name !== 'AbortError') console.error('load all failed', e);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const searchKeysStr = searchParams?.searchKeys ?? "";
  const page = searchParams?.page ? parseInt(searchParams.page) : 1;

  const filtered = useMemo(() => {
    const filters = parseFilters(searchKeysStr);
    return applyFilters(allListings, filters);
  }, [allListings, searchKeysStr]);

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
        return data.sort((a, b) => (a.distanceMeter || 0) - (b.distanceMeter || 0));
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

  // Compute dynamic options for make, model, trim, bodyType, cylinders
  const dynamicOptions = useMemo(() => {
    // normalizedKey -> { label, count }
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

    allListings.forEach((item) => {
      // Make (deduped)
      if (item.make) addMake(item.make);

      // Model - filter by selected make (case-insensitive)
      if (item.model) {
        const okMake = selMake ? normalize(item.make) === normalize(selMake) : true;
        if (okMake) {
          const modelName = item.model;
          if (modelName) modelMap.set(modelName, (modelMap.get(modelName) ?? 0) + 1);
        }
      }

      // Trim - filter by selected make and model (case-insensitive)
      if (item.trim) {
        const okMake = selMake ? normalize(item.make) === normalize(selMake) : true;
        const okModel = selModel ? normalize(item.model).includes(normalize(selModel)) : true;
        if (okMake && okModel) {
          trimMap.set(item.trim, (trimMap.get(item.trim) ?? 0) + 1);
        }
      }

      // Body Type
      if (item.bodyType) {
        bodyTypeMap.set(item.bodyType, (bodyTypeMap.get(item.bodyType) ?? 0) + 1);
      }

      // Cylinders
      if (item.cylinders) {
        cylindersMap.set(item.cylinders, (cylindersMap.get(item.cylinders) ?? 0) + 1);
      }
    });

    const sortAlpha = (a: string, b: string) =>
      a.localeCompare(b, undefined, { sensitivity: "base" });

    const makeLabelsSorted = Array.from(makeAgg.values())
      .map((v) => v.label)
      .sort(sortAlpha);

    const makeCounts: Record<string, number> = {};

    makeAgg.forEach(({ label, count }) => {
      makeCounts[label] = count;
    });

    return {
      makes: makeLabelsSorted,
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

  // Feature base subset for features only
  const featureBaseSubset = useMemo(() => {
    return allListings.filter((item: any) => {
      const okMake = selMake ? normalize(item.make) === normalize(selMake) : true;
      const okModel = selModel ? normalize(item.model).includes(normalize(selModel)) : true;
      const okTrim = selTrim ? normalize(item.trim) === normalize(selTrim) : true;
      return okMake && okModel && okTrim;
    });
  }, [allListings, selMake, selModel, selTrim]);

  // Build union + counts for each feature bucket
  const availableFeatures = useMemo(() => {
    const toBuckets = <T extends string>(arr?: T[]) => (Array.isArray(arr) ? arr : []);
    const add = (map: Map<string, number>, k: string) =>
      map.set(k, (map.get(k) ?? 0) + 1);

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

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-slate-950 mt-20 px-4 md:px-8 lg:px-20 py-8 lg:py-20">
      <div className="flex relative">
        <aside
          className={`${sidebarOpen ? "block" : "hidden"} fixed rounded-xl lg:sticky top-[78px] lg:top-0 left-0 z-40 lg:z-0 w-[350px] shrink-0 bg-white dark:bg-slate-900 transition-all duration-300 h-[calc(100vh-72px)] lg:h-auto overflow-y-auto`}
        >
          <div className="lg:sticky rounded-xl lg:top-24 border-r border-[#E8E8E8] dark:border-slate-800 rounded-r-2xl">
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

        <main className="flex-1 min-w-0 px-4 md:px-8 py-8" style={{ minHeight: "calc(100vh - 100px)" }}>
          <div className="mb-8">
            <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
              <div className="flex items-center gap-3 flex-wrap">
                {!sidebarOpen && (
                  <Button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    variant="outline"
                    className="flex items-center bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800"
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
                <h1 className="text-sm md:text-2xl font-bold tracking-tight text-gray-900 dark:text-slate-50">
                  Available Vehicles
                </h1>
                <Badge
                  variant="secondary"
                  className="bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-sm font-medium"
                >
                  {totalCount} Found
                </Badge>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-slate-400 font-medium hidden sm:block">
                  Sort by:
                </span>
                <Select value={sortBy} onValueChange={(v) => setSortBy(v as SortOption)}>
                  <SelectTrigger className="w-[200px] bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700">
                    <SelectValue placeholder="Default" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="default">Default</SelectItem>
                    <SelectItem value="price-low">Price: Low to High</SelectItem>
                    <SelectItem value="price-high">Price: High to Low</SelectItem>
                    <SelectItem value="mileage-low">Mileage: Low to High</SelectItem>
                    <SelectItem value="mileage-high">Mileage: High to Low</SelectItem>
                    <SelectItem value="distance-closest">Distance: Closest First</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Separator className="bg-[#E8E8E8] dark:bg-slate-800" />
          </div>

          {isLoading && (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600 dark:text-slate-400">Loading vehicles...</p>
              </div>
            </div>
          )}

          {!isLoading && pageSlice.length > 0 ? (
            <div className="space-y-8">
              <div
                className={`grid gap-6 auto-rows-max ${sidebarOpen
                  ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                  : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  }`}
              >
                {pageSlice.map((listing: ICard) => (
                  <Card key={listing.id} {...listing} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex justify-center pt-8">
                  <PaginationComponent searchParams={searchParams} totalPages={totalPages} />
                </div>
              )}
            </div>
          ) : !isLoading ? (
            <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border-2 border-dashed bg-[#F9FAFB] dark:bg-slate-900/50 p-8 text-center border-[#E8E8E8] dark:border-slate-800">
              <div className="mx-auto max-w-md">
                <h3 className="mb-2 text-lg font-semibold text-gray-900 dark:text-slate-50">
                  No vehicles found
                </h3>
                <p className="text-sm text-gray-600 dark:text-slate-400">
                  Try adjusting your filters to see more results
                </p>
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}
