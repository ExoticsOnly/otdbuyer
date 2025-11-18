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
  const [isUploading, setIsUploading] = useState(false);

  // Initialize form data - use "thumbnail" not "thumbnailS3"
  const [formData, setFormData] = useState({
    ...row,
    make: manufacturerOptions.find((opt: any) => opt.text === row.make)?.value || row.make,
    listingPrice: row?.listingPrice && parseFloat(String(row.listingPrice)?.replace(/[$,]/g, "")),
    otdPrice: row?.otdPrice && parseFloat(String(row.otdPrice)?.replace(/[$,]/g, "")),
    thumbnail: row.thumbnail || "", // Use "thumbnail" field
    thumbnailFile: null, // Track new file uploads
  });

  const onClick = async () => {
    setIsUploading(true);

    try {
      const data = await putListing({ formData });

      if (data) {
        const idx = listings.findIndex((l: any) => l.id === row.id);
        let listingsCopy = JSON.parse(JSON.stringify(listings));

        if (idx !== -1) {
          // Update the listing with the new data
          listingsCopy[idx] = {
            ...data,
            // Keep the thumbnail from response
            thumbnail: data.thumbnail || formData.thumbnail,
          };
          dispatch(setListings(listingsCopy));
          setActiveRow(undefined);
          setShowEditModal(false);

          dispatchNotification({
            message: "Listing updated successfully!",
            type: "SUCCESS",
          });
        } else {
          dispatchNotification({
            message: "Error updating clientside after serverside update. Refresh browser.",
            type: "ERROR",
          });
        }
      }
    } catch (error: any) {
      console.error("Error in EditModal:", error);

      // Only show error if it's not a 401 (auth handled by interceptor)
      if (error?.response?.status !== 401) {
        dispatchNotification({
          message: "Failed to update listing. Please try again.",
          type: "ERROR",
        });
      }
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={setShowEditModal}>
      <DialogContent className="max-w-[670px] max-h-[90vh] overflow-y-auto p-0">
        <div className="flex flex-col items-start p-6 pb-8 gap-10">
          <DialogHeader className="flex flex-row justify-between items-start gap-10 w-full">
            <div className="flex flex-col gap-1">
              <DialogTitle className="font-satoshi font-bold text-[28px] leading-10 tracking-[-0.5px] text-[#2E2E2E]">
                Edit Car Listing
              </DialogTitle>
              <DialogDescription className="font-satoshi font-normal text-lg leading-7 tracking-[-0.2px] text-[#2E2E2E] opacity-80">
                Update car details as needed.
              </DialogDescription>
            </div>
          </DialogHeader>

          <CarForm formData={formData} setFormData={setFormData} />

          <DialogFooter className="w-full gap-0">
            <Button
              onClick={onClick}
              disabled={isUploading}
              className="w-full h-12 bg-[#008CFF] hover:bg-[#0077E6] rounded-[30px] font-satoshi font-medium text-base leading-6 tracking-[-0.2px] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isUploading ? "Updating..." : "Update"}
            </Button>
          </DialogFooter>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EditModal;
