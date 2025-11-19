import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
      // ✅ Call DELETE API with id as query parameter
      const response = await fetch(`/api/v1/listing?id=${row.id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Failed to delete listing');
      }

      const data = await response.json();

      // ✅ Option 1: Refetch all listings (recommended)
      if (getAndSetListings) {
        await getAndSetListings({
          page: currentPage,
          search,
          searchKeys,
          sortBy,
        });
      } else {
        // ✅ Option 2: Remove from local state
        const updatedListings = listings.filter((listing: IListing) => listing.id !== row.id);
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
        className="sm:max-w-md"
        style={{
          position: "fixed",
          left: "50%",
          top: "50%",
          transform: "translate(-50%, -50%)",
          margin: 0,
        }}
      >
        <DialogHeader className="text-center">
          <DialogTitle>Remove Listing</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove this listing? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            variant="destructive"
            onClick={onClick}
            disabled={isDeleting}
            className="w-full"
          >
            {isDeleting ? "Removing..." : "Yes, Remove"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowDeleteModal(false)}
            disabled={isDeleting}
            className="w-full"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteModal;
