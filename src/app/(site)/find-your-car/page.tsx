import { getListings } from "./actions";
import { PaginationComponent } from "./Pagination";
import Card, { ICard } from "@/components/FindCar/Card";
import Sidebar from "@/components/FindCar/Sidebar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

export default async function FindYouCar({
  searchParams,
}: {
  searchParams: URLSearchParams;
}) {
  const listings =
    (await getListings({
      searchParams: Object.fromEntries(Object.entries(searchParams ?? [])),
    })) || {};
  const { data = [], totalCount = 0, totalPages = 0 } = listings;

  return (
    <div className="min-h-screen bg-[#F9FAFB] dark:bg-slate-950 mt-20 px-20 py-20">
      <div className="flex">
        {/* Sidebar - Fixed Width with Border */}
        <aside className="hidden lg:block w-[350px] shrink-0 bg-white dark:bg-slate-900">
          <div className="sticky top-24 border-r border-[#E8E8E8] dark:border-slate-800 rounded-r-2xl">
            <Sidebar />
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 px-8 py-8">
          {/* Header Section */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <h1 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-slate-50">
                Available Vehicles
              </h1>
              <Badge
                variant="secondary"
                className="bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-800 text-sm font-medium"
              >
                {totalCount} Found
              </Badge>
            </div>
            <Separator className="bg-[#E8E8E8] dark:bg-slate-800" />
          </div>

          {/* Results Section */}
          {data.length > 0 ? (
            <div className="space-y-8">
              {/* Cards Grid - 3 columns on large screens, 2 on medium, 1 on small */}
              <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 xl:grid-cols-3 auto-rows-max">
                {data.map((listing: ICard) => (
                  <Card key={listing.id} {...listing} />
                ))}
              </div>

              {/* Pagination - Centered */}
              {totalPages > 1 && (
                <div className="flex justify-center pt-8">
                  <PaginationComponent
                    searchParams={searchParams}
                    totalPages={totalPages}
                  />
                </div>
              )}
            </div>
          ) : (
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
