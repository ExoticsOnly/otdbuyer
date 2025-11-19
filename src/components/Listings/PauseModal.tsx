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
      <DialogContent className="sm:max-w-md dark:bg-[#191919] dark:border-[#424242]">
        <DialogHeader className="text-center">
          <DialogTitle className="dark:text-white">Pause Car Listing</DialogTitle>
          <DialogDescription className="dark:text-[#B1B1B1]">
            Temporarily pause this car listing.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3 w-full">
          <Button
            onClick={onClick}
            disabled={isPausing}
            className="w-full h-12 bg-[#008CFF] hover:bg-[#0077E6] text-white disabled:opacity-50 rounded-full"
          >
            {isPausing ? "Pausing..." : "Pause"}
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
