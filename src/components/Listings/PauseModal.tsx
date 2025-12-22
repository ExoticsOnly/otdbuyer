import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { IListing } from "@/types/listings";
import { dispatchNotification } from "@/app/(site)/api";
import { useSession } from "next-auth/react";

interface PauseModalProps {
  rows: IListing[];
  setShowPauseModal: (value: boolean) => void;
  getAndSetListings: (params: any) => Promise<void>;
  currentPage: number;
  search: string;
  searchKeys: string[];
  sortBy: Record<string, any>;
  setSelectedRows: (value: Set<string>) => void;
}

const PauseModal = ({
  rows,
  setShowPauseModal,
  getAndSetListings,
  currentPage,
  search,
  searchKeys,
  sortBy,
  setSelectedRows,
}: PauseModalProps) => {
  const [isPausing, setIsPausing] = useState(false);
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  const onClick = async () => {
    setIsPausing(true);

    try {
      let successCount = 0;
      let failureCount = 0;

      // Process each listing
      for (const row of rows) {
        try {
          // ✅ Only pause subscription if role is USER
          if (userRole === "USER") {
            const subscriptionResponse = await fetch('/api/stripe/subscription/pause', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
              },
              body: JSON.stringify({
                listingId: row.id,
                action: "pause",
              }),
            });

            if (!subscriptionResponse.ok) {
              throw new Error('Failed to pause subscription');
            }
          }

          // Update the listing status (for both USER and DEALER)
          const listingResponse = await fetch('/api/v1/listing', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              id: row.id,
              status: "paused",
            }),
          });

          if (!listingResponse.ok) {
            throw new Error('Failed to pause listing');
          }

          successCount++;
        } catch (error) {
          console.error(`Error pausing listing ${row.id}:`, error);
          failureCount++;
        }
      }

      // Refresh listings
      await getAndSetListings({
        page: currentPage,
        search,
        searchKeys,
        sortBy,
      });

      setSelectedRows(new Set());
      setShowPauseModal(false);

      if (failureCount === 0) {
        dispatchNotification({
          message: `${successCount} listing${successCount > 1 ? 's' : ''} paused successfully!`,
          type: "SUCCESS",
        });
      } else {
        dispatchNotification({
          message: `${successCount} listing${successCount > 1 ? 's' : ''} paused, ${failureCount} failed`,
          type: "WARNING",
        });
      }
    } catch (error) {
      console.error("Error pausing listings:", error);
      dispatchNotification({
        message: "Failed to pause listings. Please try again.",
        type: "ERROR",
      });
    } finally {
      setIsPausing(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={setShowPauseModal}>
      <DialogContent className="sm:max-w-md dark:bg-background dark:border-[#424242]">
        <DialogHeader className="text-center">
          <DialogTitle className="dark:text-white">
            Pause {rows.length} Listing{rows.length > 1 ? 's' : ''}
          </DialogTitle>
          <DialogDescription className="dark:text-[#B1B1B1]">
            {userRole === "USER" 
              ? `This will pause ${rows.length} listing${rows.length > 1 ? 's' : ''} and stop billing for the subscription${rows.length > 1 ? 's' : ''}.`
              : `This will pause ${rows.length} listing${rows.length > 1 ? 's' : ''}.`
            }
          </DialogDescription>
        </DialogHeader>

        <div className="py-2">
          <div className="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg max-h-48 overflow-y-auto">
            {rows.map((row, index) => (
              <div key={row.id} className={index > 0 ? "mt-2 pt-2 border-t border-slate-300 dark:border-slate-600" : ""}>
                <p className="text-sm font-medium dark:text-slate-200">
                  {row.year} {row.make} {row.model}
                </p>
                {row.vin && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    VIN: {row.vin}
                  </p>
                )}
              </div>
            ))}
          </div>
          {userRole === "USER" && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
              Note: Your subscription{rows.length > 1 ? 's' : ''} will be paused and you won't be charged until you resume the listing{rows.length > 1 ? 's' : ''}.
            </p>
          )}
        </div>

        <div className="flex flex-col gap-3 w-full">
          <Button
            onClick={onClick}
            disabled={isPausing}
            className="w-full h-12 bg-[#008CFF] hover:bg-[#0077E6] text-white disabled:opacity-50 rounded-full"
          >
            {isPausing ? `Pausing ${rows.length} Listing${rows.length > 1 ? 's' : ''}...` : `Pause ${rows.length} Listing${rows.length > 1 ? 's' : ''}`}
          </Button>

          <Button
            variant="outline"
            onClick={() => setShowPauseModal(false)}
            disabled={isPausing}
            className="w-full h-12 dark:bg-[#282828] dark:border-[#424242] dark:text-white dark:hover:bg-[#333333] rounded-full"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PauseModal;
