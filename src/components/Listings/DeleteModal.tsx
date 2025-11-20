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
import { setListings } from "@/app/redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks";

interface DeleteModalProps {
  row: IListing;
  setActiveRow: (value: IListing | undefined) => void;
  setShowDeleteModal: (value: boolean) => void;
  getAndSetListings?: (params: any) => Promise<void>;
  currentPage?: number;
  search?: string;
  searchKeys?: string[];
  sortBy?: Record<string, any>;
}

const DeleteModal = ({
  row,
  setActiveRow,
  setShowDeleteModal,
  getAndSetListings,
  currentPage,
  search,
  searchKeys,
  sortBy,
}: DeleteModalProps) => {
  const dispatch = useAppDispatch();
  const listings = useAppSelector((state: any) => state.listings);
  const [isDeleting, setIsDeleting] = useState(false);

  const onClick = async () => {
    if (!row.id) {
      dispatchNotification({
        message: "Invalid listing ID",
        type: "ERROR",
      });
      return;
    }

    setIsDeleting(true);

    try {
      const response = await fetch(`/api/v1/listing?id=${row.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete listing");
      }

      if (getAndSetListings) {
        await getAndSetListings({
          page: currentPage,
          search,
          searchKeys,
          sortBy,
        });
      } else {
        const updatedListings = listings.filter(
          (listing: IListing) => listing.id !== row.id
        );
        dispatch(setListings(updatedListings));
      }

      setActiveRow(undefined);
      setShowDeleteModal(false);

      dispatchNotification({
        message: "Listing deleted successfully!",
        type: "SUCCESS",
      });
    } catch (error) {
      console.error("Error deleting listing:", error);
      dispatchNotification({
        message: "Failed to delete listing. Please try again.",
        type: "ERROR",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={setShowDeleteModal}>
      <DialogContent
        className="sm:max-w-md dark:bg-[#191919] dark:border-[#424242]"
        style={{
          position: "fixed",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          margin: 0,
        }}
      >
        <DialogHeader className="text-center">
          <DialogTitle className="dark:text-white">Remove Listing</DialogTitle>
          <DialogDescription className="dark:text-[#B1B1B1]">
            Are you sure you want to remove this listing? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        {/* Replaced DialogFooter with custom vertical layout */}
        <div className="flex flex-col gap-3 w-full mt-4">
          <Button
            variant="destructive"
            onClick={onClick}
            disabled={isDeleting}
            className="w-full h-12 rounded-full"
          >
            {isDeleting ? "Removing..." : "Yes, Remove"}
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
