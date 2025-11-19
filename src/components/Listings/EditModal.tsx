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
import CarForm from "./CarForm";

interface EditModalProps {
  row: IListing;
  setActiveRow: React.Dispatch<SetStateAction<IListing | undefined>>;
  setShowEditModal: (value: boolean) => void;
  getAndSetListings: (params: any) => Promise<void>;
  currentPage: number;
  search: string;
  searchKeys: string[];
  sortBy: Record<string, any>;
}

const EditModal = ({
  row,
  setActiveRow,
  setShowEditModal,
  getAndSetListings,
  currentPage,
  search,
  searchKeys,
  sortBy
}: EditModalProps) => {
  const [isUploading, setIsUploading] = useState(false);

  const [formData, setFormData] = useState({
    ...row,
    // Make sure make is the value, not the display text
    make: manufacturerOptions.find((opt: any) => opt.text === row.make)?.value || row.make,
    thumbnail: row.thumbnail || "",
    thumbnailFile: null,
  });

  const onClick = async () => {
    setIsUploading(true);

    try {
      const cleanFormData = {
        ...formData,
        thumbnailFile: undefined, // Don't send this
        dateAdded: undefined, // Don't send date fields
      };

      const data = await putListing({ formData: cleanFormData });

      if (data) {
        // ✅ Refetch all listings to get fresh data from server
        await getAndSetListings({
          page: currentPage,
          search,
          searchKeys,
          sortBy,
        });

        setActiveRow(undefined);
        setShowEditModal(false);

        dispatchNotification({
          message: "Listing updated successfully!",
          type: "SUCCESS",
        });
      }
    } catch (error: any) {
      console.error("Error in EditModal:", error);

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
      <DialogContent className="max-w-[670px] max-h-[90vh] overflow-y-auto p-0 dark:bg-[#282828] dark:border-[#424242]">
        <div className="flex flex-col items-start p-6 pb-8 gap-10">
          <DialogHeader className="flex flex-row justify-between items-start gap-10 w-full">
            <div className="flex flex-col gap-1">
              <DialogTitle className="font-satoshi font-bold text-[28px] leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-white">
                Edit Car Listing
              </DialogTitle>
              <DialogDescription className="font-satoshi font-normal text-lg leading-7 tracking-[-0.2px] text-[#2E2E2E] dark:text-[#B1B1B1] opacity-80">
                Update car details as needed.
              </DialogDescription>
            </div>
          </DialogHeader>

          <CarForm formData={formData} setFormData={setFormData} />

          <DialogFooter className="w-full gap-0">
            <Button
              onClick={onClick}
              disabled={isUploading}
              className="w-full h-12 bg-[#008CFF] hover:bg-[#0077E6] rounded-[30px] font-satoshi font-medium text-base leading-6 tracking-[-0.2px] disabled:opacity-50 disabled:cursor-not-allowed text-white"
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
