import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { delListing } from "@/app/actions/listings";
import { IDeleteModal } from "@/types/listings";
import { setListings } from "@/app/redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks"

const DeleteModal = ({
  row,
  setActiveRow,
  setShowDeleteModal,
}: IDeleteModal) => {
  const dispatch = useAppDispatch();
  const listings = useAppSelector((state: any) => state.listings);

  const onClick = async () => {
    const successCb = () => {
      const idx = listings.findIndex((l: any) => l.id === row.id);

      if (idx !== -1) {
        const listingsCopy = JSON.parse(JSON.stringify(listings));
        listingsCopy.splice(idx, 1);
        dispatch(setListings(listingsCopy));
      }
    };

    const id = row.id;
    if (id === undefined) {
      // nothing to delete
      setActiveRow(undefined);
      setShowDeleteModal(false);
      return;
    }

    await delListing({ id, successCb });
    setActiveRow(undefined);
    setShowDeleteModal(false);
  };

  return (
    <Dialog open={true} onOpenChange={setShowDeleteModal}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <DialogTitle>Remove Listing</DialogTitle>
          <DialogDescription>
            Are you sure you want to remove this listing? This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            variant="destructive"
            onClick={onClick}
            className="w-full"
          >
            Yes, Remove
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowDeleteModal(false)}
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
