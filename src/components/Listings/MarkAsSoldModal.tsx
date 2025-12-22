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
import { putListing } from "@/app/actions/listings";

interface MarkSoldModalProps {
  rows: IListing[];
  setShowMarkSoldModal: (value: boolean) => void;
  getAndSetListings: (params: any) => Promise<void>;
  currentPage: number;
  search: string;
  searchKeys: string[];
  sortBy: Record<string, any>;
  setSelectedRows: (value: Set<string>) => void;
}

const MarkSoldModal = ({
  rows,
  setShowMarkSoldModal,
  getAndSetListings,
  currentPage,
  search,
  searchKeys,
  sortBy,
  setSelectedRows,
}: MarkSoldModalProps) => {
  const [isMarking, setIsMarking] = useState(false);

  const onClick = async () => {
    setIsMarking(true);

    try {
      let successCount = 0;
      let failureCount = 0;

      // Process each listing
      for (const row of rows) {
        try {
          // Step 1: Pause the Stripe subscription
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

          // Step 2: Update the listing status to sold using putListing
          const cleanFormData = {
            ...row,
            status: "sold",
            thumbnailFile: undefined,
            dateAdded: undefined,
          };

          const data = await putListing({ formData: cleanFormData });

          if (data) {
            successCount++;
          } else {
            throw new Error('Failed to mark as sold');
          }
        } catch (error) {
          console.error(`Error marking listing ${row.id} as sold:`, error);
          failureCount++;
        }
      }

      // Refetch all listings to get fresh data from server
      await getAndSetListings({
        page: currentPage,
        search,
        searchKeys,
        sortBy,
      });

      setSelectedRows(new Set());
      setShowMarkSoldModal(false);

      if (failureCount === 0) {
        dispatchNotification({
          message: `${successCount} listing${successCount > 1 ? 's' : ''} marked as sold successfully!`,
          type: "SUCCESS",
        });
      } else {
        dispatchNotification({
          message: `${successCount} listing${successCount > 1 ? 's' : ''} marked as sold, ${failureCount} failed`,
          type: "WARNING",
        });
      }
    } catch (error: any) {
      console.error("Error marking listings as sold:", error);

      if (error?.response?.status !== 401) {
        dispatchNotification({
          message: "Failed to mark listings as sold. Please try again.",
          type: "ERROR",
        });
      }
    } finally {
      setIsMarking(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={setShowMarkSoldModal}>
      <DialogContent className="sm:max-w-md dark:bg-background dark:border-[#424242]">
        <DialogHeader className="text-center">
          <DialogTitle className="dark:text-white">
            Mark {rows.length} Car{rows.length > 1 ? 's' : ''} as Sold
          </DialogTitle>
          <DialogDescription className="dark:text-[#B1B1B1]">
            This will mark {rows.length} listing{rows.length > 1 ? 's' : ''} as sold and stop billing for the subscription{rows.length > 1 ? 's' : ''}.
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
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-3">
            Note: Marking these cars as sold will remove them from active listings and pause your subscription billing.
          </p>
        </div>

        <div className="flex flex-col gap-3 w-full">
          <Button
            onClick={onClick}
            disabled={isMarking}
            className="w-full h-12 bg-[#008CFF] hover:bg-[#0077E6] text-white disabled:opacity-50 rounded-full"
          >
            {isMarking ? `Marking ${rows.length} as Sold...` : `Mark ${rows.length} as Sold`}
          </Button>

          <Button
            variant="outline"
            onClick={() => setShowMarkSoldModal(false)}
            disabled={isMarking}
            className="w-full h-12 dark:bg-[#282828] dark:border-[#424242] dark:text-white dark:hover:bg-[#333333] rounded-full"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MarkSoldModal;
