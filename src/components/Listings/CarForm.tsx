import { Dispatch, SetStateAction } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { manufacturerOptions, statusOptions } from "@/utils/listings";

interface CarFormProps {
  formData: any;
  setFormData: Dispatch<SetStateAction<any>>;
}

const CarForm = ({ formData, setFormData }: CarFormProps) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB");
        return;
      }

      // Create preview URL
      const previewUrl = URL.createObjectURL(file);
      setFormData({
        ...formData,
        thumbnailFile: file,
        thumbnail: previewUrl,
      });
    }
  };

  return (
    <div className="flex flex-col items-start gap-4 w-full">
      {/* Car Image Thumbnail */}
      {/* <div className="relative w-[130px] h-[130px]">
        <img
          src={formData.thumbnail || "/placeholder-car.jpg"}
          alt="Car"
          className="w-full h-full object-cover rounded"
        />
        <label
          htmlFor="thumbnail-upload"
          className="absolute bottom-[5px] right-[5px] w-6 h-6 bg-[#008CFF] rounded-lg flex items-center justify-center cursor-pointer hover:bg-[#0077E6] transition-colors"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M11.334 2.00004C11.5091 1.82494 11.7169 1.68605 11.9457 1.59129C12.1745 1.49653 12.4197 1.44775 12.6673 1.44775C12.9149 1.44775 13.1601 1.49653 13.3889 1.59129C13.6177 1.68605 13.8256 1.82494 14.0007 2.00004C14.1758 2.17513 14.3147 2.383 14.4094 2.61178C14.5042 2.84055 14.553 3.08575 14.553 3.33337C14.553 3.58099 14.5042 3.82619 14.4094 4.05497C14.3147 4.28374 14.1758 4.49161 14.0007 4.66671L5.00065 13.6667L1.33398 14.6667L2.33398 11L11.334 2.00004Z"
              stroke="white"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </label>
        <input
          id="thumbnail-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />
      </div> */}

      {/* Row 1: Make & VIN Number */}
      <div className="flex flex-row items-start gap-4 w-full">
        <div className="flex flex-col gap-2.5 flex-1">
          <Label className="font-satoshi font-medium text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1]">
            Make
          </Label>
          <Select
            value={formData.make}
            onValueChange={(value) => setFormData({ ...formData, make: value })}
          >
            <SelectTrigger className="h-[46px] px-[22px] py-3 bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-lg dark:text-white">
              <SelectValue placeholder="Select make" />
            </SelectTrigger>
            <SelectContent className="z-[99999] dark:bg-[#282828] dark:border-[#424242]">
              {manufacturerOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value} className="dark:text-white dark:hover:bg-[#424242]">
                  {opt.text}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2.5 flex-1">
          <Label className="font-satoshi font-medium text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1]">
            Vin Number
          </Label>
          <Input
            value={formData.vin || ""}
            onChange={(e) => setFormData({ ...formData, vin: e.target.value })}
            className="h-[46px] px-[22px] py-3 bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-lg dark:text-white dark:placeholder:text-[#737373]"
            placeholder="1HGCM82633A123456"
          />
        </div>
      </div>

      {/* Row 2: Stock & Model */}
      <div className="flex flex-row items-start gap-4 w-full">
        <div className="flex flex-col gap-2.5 flex-1">
          <Label className="font-satoshi font-medium text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1]">
            Stock
          </Label>
          <Input
            type="number"
            value={formData.stock || ""}
            onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
            className="h-[46px] px-[22px] py-3 bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-lg font-satoshi text-base leading-6 tracking-[-0.16px] text-[#424242] dark:text-white dark:placeholder:text-[#737373]"
            placeholder="12"
          />
        </div>
        <div className="flex flex-col gap-2.5 flex-1">
          <Label className="font-satoshi font-medium text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1]">
            Model
          </Label>
          <Input
            value={formData.model || ""}
            onChange={(e) => setFormData({ ...formData, model: e.target.value })}
            className="h-[46px] px-[22px] py-3 bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-lg font-satoshi text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-white dark:placeholder:text-[#737373]"
            placeholder="Camry"
          />
        </div>
      </div>

      {/* Row 3: Year & Mileage */}
      <div className="flex flex-row items-start gap-4 w-full">
        <div className="flex flex-col gap-2.5 flex-1">
          <Label className="font-satoshi font-medium text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1]">
            Year
          </Label>
          <Input
            type="number"
            value={formData.year || ""}
            onChange={(e) => setFormData({ ...formData, year: e.target.value })}
            className="h-[46px] px-[22px] py-3 bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-lg font-satoshi text-base leading-6 tracking-[-0.16px] text-[#424242] dark:text-white dark:placeholder:text-[#737373]"
            placeholder="2024"
          />
        </div>
        <div className="flex flex-col gap-2.5 flex-1">
          <Label className="font-satoshi font-medium text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1]">
            Mileage
          </Label>
          <Input
            type="number"
            value={formData.mileage || ""}
            onChange={(e) => setFormData({ ...formData, mileage: e.target.value })}
            className="h-[46px] px-[22px] py-3 bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-lg font-satoshi text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-white dark:placeholder:text-[#737373]"
            placeholder="10,000"
          />
        </div>
      </div>

      {/* Row 4: Listing Price & OTD Price */}
      <div className="flex flex-row items-start gap-4 w-full">
        <div className="flex flex-col gap-2.5 flex-1">
          <Label className="font-satoshi font-medium text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1]">
            Listing Price
          </Label>
          <Input
            type="number"
            value={formData.listingPrice || ""}
            onChange={(e) => setFormData({ ...formData, listingPrice: e.target.value })}
            className="h-[46px] px-[22px] py-3 bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-lg font-satoshi text-base leading-6 tracking-[-0.16px] text-[#424242] dark:text-white dark:placeholder:text-[#737373]"
            placeholder="50000"
          />
        </div>
        <div className="flex flex-col gap-2.5 flex-1">
          <Label className="font-satoshi font-medium text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1]">
            OTD Price
          </Label>
          <Input
            type="number"
            value={formData.otdPrice || ""}
            onChange={(e) => setFormData({ ...formData, otdPrice: e.target.value })}
            className="h-[46px] px-[22px] py-3 bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-lg font-satoshi text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-white dark:placeholder:text-[#737373]"
            placeholder="50000"
          />
        </div>
      </div>

      {/* Row 5: Data Added & Days Listed */}
      <div className="flex flex-row items-start gap-4 w-full">
        <div className="flex flex-col gap-2.5 flex-1">
          <Label className="font-satoshi font-medium text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1]">
            Data Added
          </Label>
          <Input
            value={formData.dateAdded || ""}
            disabled
            className="h-[46px] px-[22px] py-3 bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-lg font-satoshi text-base leading-6 tracking-[-0.16px] text-[#424242] dark:text-[#737373] opacity-60"
          />
        </div>
        <div className="flex flex-col gap-2.5 flex-1">
          <Label className="font-satoshi font-medium text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1]">
            Days Listed
          </Label>
          <Input
            value={formData.daysListed || ""}
            disabled
            className="h-[46px] px-[22px] py-3 bg-white dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-lg font-satoshi text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#737373] opacity-60"
          />
        </div>
      </div>

      {/* Row 6: Status */}
      <div className="flex flex-col gap-2.5 w-full">
        <Label className="font-satoshi font-medium text-base leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1]">
          Status
        </Label>
        <Select
          value={formData.status || "published"}
          onValueChange={(value) => setFormData({ ...formData, status: value })}
        >
          <SelectTrigger className="h-[46px] px-5 py-3 bg-[#F9FAFB] dark:bg-[#282828] border border-[#E8E8E8] dark:border-[#424242] rounded-md font-satoshi text-base leading-6 tracking-[-0.2px] text-[#737373] dark:text-white">
            <SelectValue placeholder="Select status" />
          </SelectTrigger>
          <SelectContent
            position="popper"
            sideOffset={5}
            className="z-[99999] dark:bg-[#282828] dark:border-[#424242]"
            style={{ maxHeight: '300px' }}
          >
            {statusOptions.map((opt) => (
              <SelectItem key={opt.key} value={opt.value} className="dark:text-white dark:hover:bg-[#424242]">
                {opt.text}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
};

export default CarForm;
