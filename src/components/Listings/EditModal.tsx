import { SetStateAction, useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { dispatchNotification } from "@/app/(site)/api";
import { IListing } from "@/types/listings";
import { manufacturerOptions, statusOptions } from "@/utils/listings";
import { putListing } from "@/app/actions/listings";
import { X } from "lucide-react";
import DragDropUpload from "./DragDropUpload";
import { CircularCheckbox } from "../ui/circular-checkbox";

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

interface ImageEntry {
  base64: string;
  s3Url: string;
}

// ✅ Color options
export const colorOptions: any = {
  Black: "Black",
  Blue: "Blue",
  Brown: "Brown",
  Gold: "Gold",
  Green: "Green",
  Gray: "Gray",
  Grey: "Grey",
  Pink: "Pink",
  Purple: "Purple",
  Red: "Red",
  Silver: "Silver",
  Orange: "Orange",
  White: "White",
  Yellow: "Yellow",
  Charcoal: "Charcoal",
  "Off white": "Off white",
  Tan: "Tan",
  Beige: "Beige",
  Burgundy: "Burgundy",
  Turquoise: "Turquoise",
};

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
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize images from row data
  const [imageEntries, setImageEntries] = useState<ImageEntry[]>(
    row.images?.map((url: string) => ({ base64: "", s3Url: url })) || []
  );

  console.log("THE ROW: ", row);
  
  const [formData, setFormData] = useState({
    ...row,
    make: manufacturerOptions.find((opt: any) => opt.text === row.make)?.value || row.make || "",
    thumbnail: row.thumbnail ?? "",
    vin: row.vin ?? "",
    model: row.model ?? "",
    year: row.year ?? "",
    stock: row.stock ?? "",
    mileage: row.mileage ?? "",
    listingPrice: row.listingPrice ?? "",
    otdPrice: row.otdPrice ?? "",
    engine: row.engine ?? "",
    trim: row.trim ?? "",
    style: row.style ?? "",
    bodyType: row.bodyType ?? "",
    fuelType: row.fuelType ?? "",
    transmission: row.transmission ?? "",
    driveType: row.driveType ?? "",
    cylinders: row.cylinders ?? "",
    seats: row.seats ?? "",
    licensePlate: row.licensePlate ?? "",
    exteriorColor: row.exteriorColor ?? "",
    interiorColor: row.interiorColor ?? "",
    zipcode: row.zipcode ?? "",
    sellerType: row.sellerType ?? "dealer",
    contactName: row.contactName ?? "",
    contactPhone: row.contactPhone ?? "",
    contactEmail: row.contactEmail ?? "",
    titleType: row.titleType ?? "",
    ownershipType: row.ownershipType ?? "",
    hasAccident: row.hasAccident ?? false,
    numberOfKeys: row.numberOfKeys ?? "",
    tiresCondition: row.tiresCondition ?? "",
    taxes: row.taxes ?? 0,
    registrationFees: row.registrationFees ?? 0,
    status: row.status ?? "published",
    dateAdded: row.dateAdded ?? "",
    daysListed: row.daysListed ?? "",
    companyId: row.companyId,
  });

  // ✅ Calculate OTD Price automatically including taxes, registration fees, and dealer fee
  const calculateOTDPrice = (
    listingPrice: number | string,
    taxes: number | string,
    registrationFees: number | string,
    companyId: any
  ) => {
    const price = parseFloat(String(listingPrice)) || 0;
    const tax = parseFloat(String(taxes)) || 0;
    const regFees = parseFloat(String(registrationFees)) || 0;
    
    // ✅ Add dealer fee if listing has a company (dealer listing)
    const dealerFee = companyId ? 500 : 0;
    
    const total = price + tax + regFees + dealerFee;
    return total.toFixed(2);
  };

  // ✅ Auto-calculate OTD price when listing price changes
  useEffect(() => {
    const otdPrice = calculateOTDPrice(
      formData.listingPrice,
      formData.taxes,
      formData.registrationFees,
      formData.companyId
    );
    
    setFormData(prev => ({
      ...prev,
      otdPrice: otdPrice
    }));
  }, [formData.listingPrice, formData.taxes, formData.registrationFees, formData.companyId]);

  // Handle file upload
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const newEntries: ImageEntry[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();

      reader.onloadend = () => {
        newEntries.push({
          base64: reader.result as string,
          s3Url: "",
        });

        if (newEntries.length === files.length) {
          setImageEntries(prev => [...prev, ...newEntries]);
        }
      };

      reader.readAsDataURL(file);
    }
  };

  // Handle image removal
  const handleRemoveImage = (s3Url: string) => {
    setImageEntries(prev => prev.filter(entry => entry.s3Url !== s3Url));
  };

  const onClick = async () => {
    setIsUploading(true);

    try {
      const cleanFormData = {
        ...formData,
        images: imageEntries.map(entry => entry.s3Url || entry.base64),
        thumbnailFile: undefined,
        dateAdded: undefined,
      };

      const data = await putListing({ formData: cleanFormData });

      if (data) {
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

  const handleInputChange = (field: string, value: any) => {
    setFormData({ ...formData, [field]: value });
  };

  // ✅ Helper to format the OTD price breakdown
  const getOTDBreakdown = () => {
    const price = parseFloat(String(formData.listingPrice)) || 0;
    const tax = parseFloat(String(formData.taxes)) || 0;
    const regFees = parseFloat(String(formData.registrationFees)) || 0;
    const dealerFee = formData.companyId ? 500 : 0;

    const parts = [];
    if (tax > 0) parts.push(`$${tax.toFixed(2)} taxes`);
    if (regFees > 0) parts.push(`$${regFees.toFixed(2)} reg. fees`);
    if (dealerFee > 0) parts.push(`$${dealerFee} dealer fee`);

    return parts.length > 0 ? `(includes ${parts.join(', ')})` : '';
  };

  return (
    <Dialog open={true} onOpenChange={setShowEditModal}>
      <DialogContent className="max-w-[1100px] h-[95vh] p-0 dark:bg-[#282828] dark:border-[#424242] flex flex-col">
        <div className="flex flex-col h-full">
          <DialogHeader className="flex-shrink-0 p-6 pb-4">
            <DialogTitle className="font-satoshi font-bold text-[28px] leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-white">
              Edit Car Listing
            </DialogTitle>
          </DialogHeader>

          {/* Scrollable Content Area */}
          <div className="flex-1 overflow-y-auto px-6">
            {/* Two Column Layout */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-6">
              {/* Left Column - Images */}
              <div className="flex flex-col gap-3">
                <h3 className="font-satoshi font-medium text-base text-[#2E2E2E] dark:text-white">
                  Images
                </h3>
                <div className="grid grid-cols-2 gap-2">
                  {imageEntries.map((entry, index) => (
                    <div key={entry.s3Url || index} className="relative group">
                      <img
                        src={entry.base64 || entry.s3Url}
                        alt="Car listing"
                        className="w-full h-32 md:h-40 object-cover rounded-lg cursor-pointer"
                      />
                      <button
                        type="button"
                        className="absolute top-2 right-2 bg-white dark:bg-gray-800 rounded-full p-1 shadow-lg opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity"
                        onClick={() => handleRemoveImage(entry.s3Url)}
                      >
                        <X size={16} className="text-gray-600 dark:text-white" />
                      </button>
                    </div>
                  ))}
                  <DragDropUpload
                    fileInputRef={fileInputRef}
                    videoUrl={null}
                    handleFileUpload={handleFileUpload}
                    imageEntries={imageEntries}
                    setImageEntries={setImageEntries}
                    height="h-40"
                  />
                </div>
              </div>

              {/* Right Column - All Details */}
              <div className="flex flex-col gap-4">
                <h3 className="font-satoshi font-medium text-base text-[#2E2E2E] dark:text-white">
                  Details
                </h3>

                {/* Basic Information */}
                <div className="flex flex-col gap-4">
                  {/* Make & VIN */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Make</Label>
                      <Select value={formData.make || ""} onValueChange={(value) => handleInputChange("make", value)}>
                        <SelectTrigger className="h-11 bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white">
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
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">VIN</Label>
                      <Input value={formData.vin} onChange={(e) => handleInputChange("vin", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="1HGCM82633A123456" />
                    </div>
                  </div>

                  {/* ✅ License Plate & Model - Moved License Plate to top */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">License Plate</Label>
                      <Input value={formData.licensePlate} onChange={(e) => handleInputChange("licensePlate", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="ABC1234" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Model</Label>
                      <Input value={formData.model} onChange={(e) => handleInputChange("model", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="Camry" />
                    </div>
                  </div>

                  {/* Year & Stock */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Year</Label>
                      <Input type="number" min={1900} value={formData.year} onChange={(e) => handleInputChange("year", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="2024" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Stock</Label>
                      <Input type="number" min={0} value={formData.stock} onChange={(e) => handleInputChange("stock", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="12" />
                    </div>
                  </div>

                  {/* Mileage & Listing Price */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Mileage</Label>
                      <Input type="number" min={0} value={formData.mileage} onChange={(e) => handleInputChange("mileage", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="10,000" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Listing Price</Label>
                      <Input 
                        type="number" 
                        min={0}
                        value={formData.listingPrice} 
                        onChange={(e) => handleInputChange("listingPrice", e.target.value)} 
                        className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" 
                        placeholder="50000" 
                      />
                    </div>
                  </div>

                  {/* OTD Price (full width) */}
                  <div className="flex flex-col gap-2">
                    <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                      OTD Price
                    </Label>
                    <Input 
                      type="number" 
                      value={formData.otdPrice} 
                      disabled
                      className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-[#737373] opacity-60 cursor-not-allowed" 
                      placeholder="Auto-calculated" 
                    />
                    {getOTDBreakdown() && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        {getOTDBreakdown()}
                      </span>
                    )}
                  </div>

                  {/* Vehicle Specifications */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Engine</Label>
                      <Input value={formData.engine} onChange={(e) => handleInputChange("engine", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="2.0L I4" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Trim</Label>
                      <Input value={formData.trim} onChange={(e) => handleInputChange("trim", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="LE" />
                    </div>
                  </div>

                  {/* Style & Body Type */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Style</Label>
                      <Input value={formData.style} onChange={(e) => handleInputChange("style", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="Sedan" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Body Type</Label>
                      <Input value={formData.bodyType} onChange={(e) => handleInputChange("bodyType", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="4 Door" />
                    </div>
                  </div>

                  {/* Fuel Type & Transmission */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Fuel Type</Label>
                      <Input value={formData.fuelType} onChange={(e) => handleInputChange("fuelType", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="Gasoline" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Transmission</Label>
                      <Input value={formData.transmission} onChange={(e) => handleInputChange("transmission", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="Automatic" />
                    </div>
                  </div>

                  {/* Drive Type & Cylinders */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Drive Type</Label>
                      <Input value={formData.driveType} onChange={(e) => handleInputChange("driveType", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="FWD" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Cylinders</Label>
                      <Input value={formData.cylinders} onChange={(e) => handleInputChange("cylinders", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="4" />
                    </div>
                  </div>

                  {/* Seats & Zipcode */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Seats</Label>
                      <Input type="number" min={0} value={formData.seats} onChange={(e) => handleInputChange("seats", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="5" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Zipcode</Label>
                      <Input type="number" min={0} value={formData.zipcode} onChange={(e) => handleInputChange("zipcode", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="12345" />
                    </div>
                  </div>

                  {/* Colors */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Exterior Color</Label>
                      <Select value={formData.exteriorColor || ""} onValueChange={(value) => handleInputChange("exteriorColor", value)}>
                        <SelectTrigger className="h-11 bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white">
                          <SelectValue placeholder="Select exterior color" />
                        </SelectTrigger>
                        <SelectContent className="z-[99999] dark:bg-[#282828] dark:border-[#424242]">
                          {Object.keys(colorOptions).map((color) => (
                            <SelectItem key={color} value={colorOptions[color]} className="dark:text-white dark:hover:bg-[#424242]">
                              {color}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Interior Color</Label>
                      <Select value={formData.interiorColor || ""} onValueChange={(value) => handleInputChange("interiorColor", value)}>
                        <SelectTrigger className="h-11 bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white">
                          <SelectValue placeholder="Select interior color" />
                        </SelectTrigger>
                        <SelectContent className="z-[99999] dark:bg-[#282828] dark:border-[#424242]">
                          {Object.keys(colorOptions).map((color) => (
                            <SelectItem key={color} value={colorOptions[color]} className="dark:text-white dark:hover:bg-[#424242]">
                              {color}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Contact Name</Label>
                      <Input value={formData.contactName} onChange={(e) => handleInputChange("contactName", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="John Doe" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Contact Phone</Label>
                      <Input value={formData.contactPhone} onChange={(e) => handleInputChange("contactPhone", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="555-1234" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Contact Email</Label>
                    <Input type="email" value={formData.contactEmail} onChange={(e) => handleInputChange("contactEmail", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="contact@example.com" />
                  </div>

                  {/* Title & Ownership */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Title Type</Label>
                      <Input value={formData.titleType} onChange={(e) => handleInputChange("titleType", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="Clean" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Ownership Type</Label>
                      <Input value={formData.ownershipType} onChange={(e) => handleInputChange("ownershipType", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="First Owner" />
                    </div>
                  </div>

                  {/* Vehicle Condition */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Number of Keys</Label>
                      <Input type="number" min={0} value={formData.numberOfKeys} onChange={(e) => handleInputChange("numberOfKeys", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="2" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Tires Condition</Label>
                      <Input value={formData.tiresCondition} onChange={(e) => handleInputChange("tiresCondition", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="Good" />
                    </div>
                  </div>

                  {/* Has Accident */}
                  <div className="flex items-center gap-2">
                    <CircularCheckbox
                      id="hasAccident"
                      checked={formData.hasAccident}
                      onCheckedChange={(checked) => handleInputChange("hasAccident", checked)}
                      className="dark:border-[#424242]"
                    />
                    <Label htmlFor="hasAccident" className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1] cursor-pointer">
                      Has Accident History
                    </Label>
                  </div>

                  {/* Status */}
                  <div className="flex flex-col gap-2">
                    <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Status</Label>
                    <Select value={formData.status} onValueChange={(value) => handleInputChange("status", value)}>
                      <SelectTrigger className="h-11 bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                      <SelectContent className="z-[99999] dark:bg-[#282828] dark:border-[#424242]">
                        {statusOptions.map((opt) => (
                          <SelectItem key={opt.key} value={opt.value} className="dark:text-white dark:hover:bg-[#424242]">
                            {opt.text}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex-shrink-0 p-6 pt-4">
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
