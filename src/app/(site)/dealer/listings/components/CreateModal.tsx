import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogPortal,
} from "@/components/ui/dialog";
import { formatDate } from "../../../../utils";
import { IListing } from "../types";
import { isCompleteForm } from "../utils";
import { postListing } from "../actions";
import { setListings } from "../../../../redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "../../../../redux/hooks";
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
      <DialogContent
        className="max-w-2xl max-h-[90vh] overflow-y-auto"
        style={{
          position: 'fixed',
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
          margin: 0,
        }}
      >
        <DialogHeader>
          <DialogTitle>Create Car Listing</DialogTitle>
          <DialogDescription>
            Create car listing as needed.
          </DialogDescription>
        </DialogHeader>
        <CarForm {...{ formData, setFormData }} />
        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            disabled={!isCompleteForm(formData)}
            onClick={onClick}
            className="w-full"
          >
            Create
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowCreateModal(false)}
            className="w-full"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default CreateModal;
