import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { IPauseModal } from "@/types/listings";
import { putListing } from "@/app/actions/listings";
import { setListings } from "@/app/redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks"

const PauseModal = ({
  row,
  setActiveRow,
  setShowPauseModal,
}: IPauseModal) => {
  const dispatch = useAppDispatch();
  const listings = useAppSelector((state: any) => state.listings);

  const onClick = async () => {
    const successCb = () => {
      const idx = listings.findIndex((l: any) => l.id === row.id);

      if (idx !== -1) {
        const listingsCopy = JSON.parse(JSON.stringify(listings));
        listingsCopy[idx].status = "Paused";
        dispatch(setListings(listingsCopy));
      }
    };

    const updatedListing: any = {
      formData: {
        ...row,
        dateAdded: new Date(String(row.dateAdded)),
        listingPrice:
          row?.listingPrice &&
          parseFloat(String(row.listingPrice).replace(/[$,]/g, "")),
        status: "Paused",
      },
      successCb,
    };

    await putListing(updatedListing);
    setActiveRow(undefined);
    setShowPauseModal(false);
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
          <Button onClick={onClick} className="w-full">
            Pause
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowPauseModal(false)}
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
