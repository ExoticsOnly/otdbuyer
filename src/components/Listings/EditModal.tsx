import { SetStateAction, useState } from "react";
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
import { manufacturerOptions } from "@/utils/listings";
import { putListing } from "@/app/actions/listings";
import { setListings } from "@/app/redux/listingsSlice";
import { useAppDispatch, useAppSelector } from "@/app/redux/hooks";
import CarForm from "./CarForm";

interface EditModalProps {
  row: IListing;
  setActiveRow: React.Dispatch<SetStateAction<IListing | undefined>>;
  setShowEditModal: (value: boolean) => void;
}

const EditModal = ({ row, setActiveRow, setShowEditModal }: EditModalProps) => {
  const dispatch = useAppDispatch();
  const listings = useAppSelector((state: any) => state.listings);
  const [formData, setFormData] = useState({
    ...row,
    make: manufacturerOptions.find((opt: any) => opt.text === row.make)?.value,
    listingPrice:
      row?.listingPrice &&
      parseFloat(String(row.listingPrice)?.replace(/[$,]/g, "")),
    otdPrice:
      row?.otdPrice && parseFloat(String(row.otdPrice)?.replace(/[$,]/g, "")),
  });

  const onClick = async () => {
    const data = await putListing({ formData });

    if (data) {
      const idx = listings.findIndex((l: any) => l.id === row.id);
      let listingsCopy = JSON.parse(JSON.stringify(listings));

      if (idx !== -1) {
        listingsCopy[idx] = data;
        dispatch(setListings(listingsCopy));
        setShowEditModal(false);
      } else {
        dispatchNotification({
          message:
            "Error updating clientside after serverside update. Refresh browser.",
          type: "ERROR",
        });
      }
    }

    setActiveRow(undefined);
    setShowEditModal(false);
  };

  return (
    <Dialog open={true} onOpenChange={setShowEditModal}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Car Listing</DialogTitle>
          <DialogDescription>
            Update car details as needed.
          </DialogDescription>
        </DialogHeader>
        <CarForm {...{ formData, setFormData }} />
        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button onClick={onClick} className="w-full">
            Update
          </Button>
          <Button
            variant="outline"
            onClick={() => setShowEditModal(false)}
            className="w-full"
          >
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditModal;
