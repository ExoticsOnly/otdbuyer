import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatDate } from "@/utils/format";
import { IListing } from "@/types/listings";
import { isCompleteForm } from "@/utils/listings";
import { postListing } from "@/app/actions/listings";
import { setListings } from "@/app/redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks";
import CarForm from "./CarForm";

const CreateModal = ({
  setShowCreateModal,
}: {
  setShowCreateModal: (value: boolean) => void;
  row?: IListing;
  setActiveRow?: any;
}) => {
  const dispatch = useAppDispatch();
  const listings = useAppSelector((state: any) => state.listings);
  const [formData, setFormData] = useState({
    dateAdded: formatDate(new Date().toString()),
    daysListed: "0",
    status: "draft",
  });

  // Prevent body scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);

  const onClick = async () => {
    const successCb = (data: IListing) => {
      let listingsCopy = JSON.parse(JSON.stringify(listings));
      listingsCopy = [{ ...data }, ...listingsCopy];
      dispatch(setListings(listingsCopy));
      setShowCreateModal(false);
    };

    await postListing({ formData, successCb });
  };

  return (
    <Dialog open={true} onOpenChange={setShowCreateModal} modal={true}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col dark:bg-[#282828] dark:border-[#424242]">
        <DialogHeader>
          <DialogTitle className="dark:text-white">Create Car Listing</DialogTitle>
          <DialogDescription className="dark:text-[#B1B1B1]">
            Create car listing as needed.
          </DialogDescription>
        </DialogHeader>

        {/* Scrollable Form Container */}
        <div className="overflow-y-auto flex-1 pr-2">
          <CarForm {...{ formData, setFormData }} />
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col mt-4">
          <Button
            disabled={!isCompleteForm(formData)}
            onClick={onClick}
            className="w-full bg-[#008CFF] hover:bg-[#0077E6] text-white disabled:opacity-50"
          >
            Create
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowCreateModal(false)}
            className="w-full dark:bg-[#424242] dark:border-[#424242] dark:text-white dark:hover:bg-[#4a4a4a]"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateModal;
