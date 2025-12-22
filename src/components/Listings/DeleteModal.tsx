import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { dispatchNotification } from "@/app/(site)/api";
import { IListing } from "@/types/listings";
import { useSession } from "next-auth/react";

interface DeleteModalProps {
  rows: IListing[];
  setShowDeleteModal: (value: boolean) => void;
  getAndSetListings?: (params: any) => Promise<void>;
  currentPage?: number;
  search?: string;
  searchKeys?: string[];
  sortBy?: Record<string, any>;
  setSelectedRows: (value: Set<string>) => void;
}

const DeleteModal = ({
  rows,
  setShowDeleteModal,
  getAndSetListings,
  currentPage,
  search,
  searchKeys,
  sortBy,
  setSelectedRows,
}: DeleteModalProps) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const { data: session } = useSession();
  const userRole = session?.user?.role;

  const onClick = async () => {
    setIsDeleting(true);

    try {
      let successCount = 0;
      let failureCount = 0;

      // Process each listing
      for (const row of rows) {
        try {
          if (!row.id) {
            throw new Error("Invalid listing ID");
          }

          // ✅ Step 1: Cancel Stripe subscription if role is USER
          if (userRole === "USER" && row.subscriptionId) {
            try {
              const cancelResponse = await fetch('/api/stripe/subscription/cancel', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  listingId: row.id,
                }),
              });

              if (!cancelResponse.ok) {
                console.error(`Failed to cancel subscription for listing ${row.id}`);
                // Continue with deletion even if subscription cancellation fails
              }
            } catch (subError) {
              console.error(`Error canceling subscription for listing ${row.id}:`, subError);
              // Continue with deletion
            }
          }

          // ✅ Step 2: Delete the listing
          const response = await fetch(`/api/v1/listing?id=${row.id}`, {
            method: "DELETE",
          });

          if (!response.ok) {
            throw new Error("Failed to delete listing");
          }

          successCount++;
        } catch (error) {
          console.error(`Error deleting listing ${row.id}:`, error);
          failureCount++;
        }
      }

      // Refresh listings
      if (getAndSetListings) {
        await getAndSetListings({
          page: currentPage,
          search,
          searchKeys,
          sortBy,
        });
      }

      setSelectedRows(new Set());
      setShowDeleteModal(false);

      if (failureCount === 0) {
        dispatchNotification({
          message: `${successCount} listing${successCount > 1 ? 's' : ''} deleted successfully!`,
          type: "SUCCESS",
        });
      } else {
        dispatchNotification({
          message: `${successCount} listing${successCount > 1 ? 's' : ''} deleted, ${failureCount} failed`,
          type: "WARNING",
        });
      }
    } catch (error) {
      console.error("Error deleting listings:", error);
      dispatchNotification({
        message: "Failed to delete listings. Please try again.",
        type: "ERROR",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={setShowDeleteModal}>
      <DialogContent
        className="sm:max-w-md dark:bg-background dark:border-[#424242]"
        style={{
          position: "fixed",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          margin: 0,
        }}
      >
        <DialogHeader className="text-center">
          <DialogTitle className="dark:text-white">
            Remove {rows.length} Listing{rows.length > 1 ? 's' : ''}
          </DialogTitle>
          <DialogDescription className="dark:text-[#B1B1B1]">
            {userRole === "USER"
              ? `Are you sure you want to remove ${rows.length} listing${rows.length > 1 ? 's' : ''}? Your subscription${rows.length > 1 ? 's' : ''} will be canceled and this action cannot be undone.`
              : `Are you sure you want to remove ${rows.length} listing${rows.length > 1 ? 's' : ''}? This action cannot be undone.`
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
        </div>

        <div className="flex flex-col gap-3 w-full mt-4">
          <Button
            variant="destructive"
            onClick={onClick}
            disabled={isDeleting}
            className="w-full h-12 rounded-full"
          >
            {isDeleting ? `Removing ${rows.length}...` : `Yes, Remove ${rows.length}`}
          </Button>

          <Button
            variant="outline"
            onClick={() => setShowDeleteModal(false)}
            disabled={isDeleting}
            className="w-full h-12 dark:bg-[#282828] dark:border-[#424242] dark:text-white dark:hover:bg-[#333333] rounded-full"
          >
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteModal;
