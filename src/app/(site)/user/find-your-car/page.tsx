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
  const listings = (await getListings({ searchParams: Object.fromEntries(Object.entries(searchParams ?? [])) })) || {};
  const { data = [], totalCount = 0, totalPages = 0 } = listings;

  return (
    <></>
    // <div className="min-h-screen bg-background mt-20">
    //   <div className="container mx-auto px-4 py-8">
    //     <div className="flex gap-6">
    //       {/* Sidebar - Fixed Width */}
    //       <aside className="hidden w-80 shrink-0 lg:block">
    //         <div className="sticky top-24">
    //           <Sidebar />
    //         </div>
    //       </aside>

    //       {/* Main Content Area */}
    //       <main className="min-w-0 flex-1">
    //         {/* Header Section */}
    //         <div className="mb-6">
    //           <div className="flex items-center gap-3">
    //             <h1 className="text-2xl font-bold tracking-tight dark:text-white">
    //               Available Vehicles
    //             </h1>
    //             <Badge variant="secondary" className="text-sm">
    //               {totalCount} Found
    //             </Badge>
    //           </div>
    //         </div>

    //         <Separator className="mb-6" />

    //         {/* Results Section */}
    //         {data.length > 0 ? (
    //           <div className="space-y-6">
    //             {/* Cards Grid - Centered properly */}
    //             <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 2xl:grid-cols-3">
    //               {data.map((listing: ICard) => (
    //                 <Card key={listing.id} {...listing} />
    //               ))}
    //             </div>

    //             {/* Pagination - Centered */}
    //             {totalPages > 1 && (
    //               <div className="flex justify-center pt-4">
    //                 <PaginationComponent
    //                   searchParams={searchParams}
    //                   totalPages={totalPages}
    //                 />
    //               </div>
    //             )}
    //           </div>
    //         ) : (
    //           <div className="flex min-h-[400px] flex-col items-center justify-center rounded-lg border border-dashed bg-muted/50 p-8 text-center">
    //             <div className="mx-auto max-w-md">
    //               <h3 className="mb-2 text-lg font-semibold">
    //                 No vehicles found
    //               </h3>
    //               <p className="text-sm text-muted-foreground">
    //                 Try adjusting your filters to see more results
    //               </p>
    //             </div>
    //           </div>
    //         )}
    //       </main>
    //     </div>
    //   </div>
    // </div>
  );
}
