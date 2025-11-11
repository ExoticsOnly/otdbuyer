"use client";

import { useState, useEffect, useLayoutEffect, useRef, useMemo } from "react";
import Card, { ICard } from "@/components/FindCar/Card";
import Sidebar from "@/components/FindCar/Sidebar";
import { PaginationComponent } from "./Pagination";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Filter } from "lucide-react";
import { getListings, getAllListings } from "./actions";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FindYouCarProps {
  searchParams: any;
}

type SortOption =
  | "price-low"
  | "price-high"
  | "mileage-low"
  | "mileage-high"
  | "distance-closest"
  | "default";

export default function FindYouCarClient({ searchParams }: FindYouCarProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [listings, setListings] = useState<{
    data: ICard[];
    totalCount: number;
    totalPages: number;
    currentPage?: number;
  }>({ data: [] as ICard[], totalCount: 0, totalPages: 0, currentPage: 1 });

  const [allListings, setAllListings] = useState<ICard[]>([]);
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [isLoading, setIsLoading] = useState(false);
  const scrollPositionRef = useRef<number>(0);
  const shouldRestoreScroll = useRef(false);

  // Calculate items per page based on sidebar state
  const itemsPerPage = sidebarOpen ? 9 : 12;

  // Disable browser's scroll restoration
  useEffect(() => {
    if ('scrollRestoration' in history) {
      history.scrollRestoration = 'manual';
    }
  }, []);

  // Fetch all listings for counting (only once)
  useEffect(() => {
    const fetchAllListings = async () => {
      try {
        const all = await getAllListings();
        setAllListings(all);
      } catch (error) {
        console.error('Error fetching all listings:', error);
      }
    };

    fetchAllListings();
  }, []);

  // Memoize searchParams as a string to detect real changes
  const searchParamsKey = useMemo(() => {
    return JSON.stringify(searchParams);
  }, [searchParams]);

  // Fetch filtered listings ONLY when searchParams change, not when sidebar toggles
  useEffect(() => {
    const fetchListings = async () => {
      setIsLoading(true);

      // Save current scroll position
      scrollPositionRef.current = window.scrollY;
      shouldRestoreScroll.current = true;

      try {
        // Fetch filtered listings with dynamic page size
        const result = await getListings({
          searchParams,
          pageSize: itemsPerPage
        });
        setListings(result);
      } catch (error) {
        console.error('Error fetching listings:', error);
        setListings({ data: [], totalCount: 0, totalPages: 0, currentPage: 1 });
      } finally {
        setIsLoading(false);
      }
    };

    fetchListings();
  }, [searchParamsKey]); // CHANGED: Only depend on searchParamsKey, not itemsPerPage

  // Restore scroll position after render
  useLayoutEffect(() => {
    if (shouldRestoreScroll.current) {
      window.scrollTo(0, scrollPositionRef.current);
      shouldRestoreScroll.current = false;
    }
  });

  // Sort listings based on selected option
  const sortListings = (data: ICard[], sortOption: SortOption) => {
    const sortedData = [...data];

    switch (sortOption) {
      case "price-low":
        return sortedData.sort((a, b) => (a.otdPrice || 0) - (b.otdPrice || 0));
      case "price-high":
        return sortedData.sort((a, b) => (b.otdPrice || 0) - (a.otdPrice || 0));
      case "mileage-low":
        return sortedData.sort((a, b) => (a.mileage || 0) - (b.mileage || 0));
      case "mileage-high":
        return sortedData.sort((a, b) => (b.mileage || 0) - (a.mileage || 0));
      case "distance-closest":
        return sortedData.sort((a, b) => (a.distanceMeter || 0) - (b.distanceMeter || 0));
      default:
        return sortedData;
    }
  };

  const { data = [], totalCount = 0, totalPages = 0 } = listings;
  const sortedData = sortListings(data, sortBy);

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-slate-950 mt-20 px-4 md:px-8 lg:px-20 py-8 lg:py-20">
      <div className="flex relative">
        {/* Sidebar - Closable */}
        <aside
          className={`${sidebarOpen ? "block" : "hidden"
            } fixed rounded-xl lg:sticky top-[78px] lg:top-0 left-0 z-40 lg:z-0 w-[350px] shrink-0 bg-white dark:bg-slate-900 transition-all duration-300 h-[calc(100vh-72px)] lg:h-auto overflow-y-auto`}
        >
          <div className="lg:sticky rounded-xl lg:top-24 border-r border-[#E8E8E8] dark:border-slate-800 rounded-r-2xl">
            <Sidebar
              isOpen={sidebarOpen}
              onClose={() => setSidebarOpen(false)}
              listings={allListings}
            />
          </div>
        </aside>

        {/* Backdrop for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content Area */}
        <main
          className="flex-1 min-w-0 px-4 md:px-8 py-8"
          style={{ minHeight: 'calc(100vh - 100px)' }}
        >
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center justify-between gap-3 mb-6 flex-wrap">
              {/* Left Side - Filter Button + Title + Badge */}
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
                <h1 className="text-xl md:text-2xl font-bold tracking-tight text-gray-900 dark:text-slate-50">
                  Available Vehicles
                </h1>
                <Badge
                  variant="secondary"
                  className="bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-sm font-medium"
                >
                  {totalCount} Found
                </Badge>
              </div>

              {/* Right Side - Sort Dropdown */}
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-slate-400 font-medium hidden sm:block">
                  Sort by:
                </span>
                <Select value={sortBy} onValueChange={(value) => setSortBy(value as SortOption)}>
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

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center justify-center min-h-[400px]">
              <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                <p className="text-gray-600 dark:text-slate-400">Loading vehicles...</p>
              </div>
            </div>
          )}

          {/* Results Section */}
          {!isLoading && sortedData.length > 0 ? (
            <div className="space-y-8">
              {/* Cards Grid - Responsive based on sidebar state */}
              <div
                className={`grid gap-6 auto-rows-max ${sidebarOpen
                    ? "grid-cols-1 md:grid-cols-2 xl:grid-cols-3"
                    : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                  }`}
              >
                {sortedData.map((listing: ICard) => (
                  <Card key={listing.id} {...listing} />
                ))}
              </div>

              {/* Pagination - Centered */}
              {totalPages > 1 && (
                <div className="flex justify-center pt-8">
                  <PaginationComponent searchParams={searchParams} totalPages={totalPages} />
                </div>
              )}
            </div>
          ) : !isLoading && (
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
          )}
        </main>
      </div>
    </div>
  );
}
