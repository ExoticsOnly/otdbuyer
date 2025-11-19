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
import { IListing } from "@/types/listings";
import { dispatchNotification } from "@/app/(site)/api";

interface PauseModalProps {
  row: IListing;
  setActiveRow: (value: IListing | undefined) => void;
  setShowPauseModal: (value: boolean) => void;
  getAndSetListings: (params: any) => Promise<void>;
  currentPage: number;
  search: string;
  searchKeys: string[];
  sortBy: Record<string, any>;
}

const PauseModal = ({
  row,
  setActiveRow,
  setShowPauseModal,
  getAndSetListings,
  currentPage,
  search,
  searchKeys,
  sortBy,
}: PauseModalProps) => {
  const [isPausing, setIsPausing] = useState(false);

  const onClick = async () => {
    setIsPausing(true);

    try {
      const response = await fetch('/api/v1/listing', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          id: row.id,
          status: "paused",
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to pause listing');
      }

      await getAndSetListings({
        page: currentPage,
        search,
        searchKeys,
        sortBy,
      });

      setActiveRow(undefined);
      setShowPauseModal(false);

      dispatchNotification({
        message: "Listing paused successfully!",
        type: "SUCCESS",
      });
    } catch (error) {
      console.error("Error pausing listing:", error);
      dispatchNotification({
        message: "Failed to pause listing",
        type: "ERROR",
      });
    } finally {
      setIsPausing(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={setShowPauseModal}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <DialogTitle>Pause Car Listing</DialogTitle>
          <DialogDescription>
            Temporarily pause this car listing.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button onClick={onClick} disabled={isPausing} className="w-full">
            {isPausing ? "Pausing..." : "Pause"}
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowPauseModal(false)}
            disabled={isPausing}
            className="w-full"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PauseModal;
