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


type ValidationErrors = {
  contactPhone?: string;
  contactEmail?: string;
  make?: string;
  model?: string;
  year?: string;
  mileage?: string;
  transmission?: string;
  engine?: string;
  listingPrice?: string;
  fuelType?: string;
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


  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});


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

    mpg: (row as any).mpg ?? "",
    condition: (row as any).condition ?? "",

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



  // Validation functions
  const validatePhone = (phone: string): string | undefined => {
    if (!phone.trim()) return undefined; // Optional field


    const digitsOnly = phone.replace(/\D/g, "");


    if (digitsOnly.length === 10) {
      const areaCode = digitsOnly.substring(0, 3);
      if (areaCode[0] === "0" || areaCode[0] === "1") {
        return "Invalid US area code";
      }
      return undefined;
    } else if (digitsOnly.length === 11) {
      if (digitsOnly[0] !== "1") {
        return "11-digit number must start with 1 (US country code)";
      }
      const areaCode = digitsOnly.substring(1, 4);
      if (areaCode[0] === "0" || areaCode[0] === "1") {
        return "Invalid US area code";
      }
      return undefined;
    } else if (digitsOnly.length < 10) {
      return "US phone number must be 10 digits";
    } else {
      return "Invalid US phone number format";
    }
  };


  const validateEmail = (email: string): string | undefined => {
    if (!email.trim()) return undefined; // Optional field


    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;


    if (!emailRegex.test(email)) {
      return "Please enter a valid email address (e.g., user@example.com)";
    }


    const [localPart, domain] = email.split("@");


    if (localPart.length > 64) {
      return "Email username is too long";
    }


    if (!domain || !domain.includes(".")) {
      return "Email must include a valid domain (e.g., @example.com)";
    }


    const domainParts = domain.split(".");
    const tld = domainParts[domainParts.length - 1];


    if (tld.length < 2) {
      return "Invalid email domain extension";
    }


    if (email.includes("..")) {
      return "Email cannot contain consecutive dots";
    }


    if (localPart.startsWith(".") || localPart.endsWith(".")) {
      return "Email username cannot start or end with a dot";
    }


    if (email.length > 254) {
      return "Email address is too long";
    }


    return undefined;
  };


  // ✅ Validate required fields
  const validateRequiredFields = (): boolean => {
    const newErrors: ValidationErrors = {};
    let isValid = true;


    // Validate make
    if (!formData.make || formData.make.trim() === "") {
      newErrors.make = "Make is required";
      isValid = false;
    }


    // Validate model
    if (!formData.model || formData.model.trim() === "") {
      newErrors.model = "Model is required";
      isValid = false;
    }


    // Validate year
    if (!formData.year || formData.year === "") {
      newErrors.year = "Year is required";
      isValid = false;
    } else {
      const yearNum = parseInt(String(formData.year));
      if (isNaN(yearNum) || yearNum < 1900 || yearNum > new Date().getFullYear() + 1) {
        newErrors.year = "Please enter a valid year";
        isValid = false;
      }
    }


    // Validate mileage
    if (!formData.mileage || formData.mileage === "") {
      newErrors.mileage = "Mileage is required";
      isValid = false;
    } else {
      const mileageNum = parseFloat(String(formData.mileage));
      if (isNaN(mileageNum) || mileageNum < 0) {
        newErrors.mileage = "Please enter a valid mileage";
        isValid = false;
      }
    }


    // Validate transmission
    if (!formData.transmission || formData.transmission.trim() === "") {
      newErrors.transmission = "Transmission is required";
      isValid = false;
    }


    // Validate engine
    if (!formData.engine || formData.engine.trim() === "") {
      newErrors.engine = "Engine is required";
      isValid = false;
    }


    // Validate listing price
    if (!formData.listingPrice || formData.listingPrice === "") {
      newErrors.listingPrice = "Listing price is required";
      isValid = false;
    } else {
      const priceNum = parseFloat(String(formData.listingPrice));
      if (isNaN(priceNum) || priceNum <= 0) {
        newErrors.listingPrice = "Please enter a valid price";
        isValid = false;
      }
    }


    // Validate fuel type
    if (!formData.fuelType || formData.fuelType.trim() === "") {
      newErrors.fuelType = "Fuel type is required";
      isValid = false;
    }


    // Validate contact fields
    const phoneError = validatePhone(formData.contactPhone);
    const emailError = validateEmail(formData.contactEmail);


    if (phoneError) {
      newErrors.contactPhone = phoneError;
      isValid = false;
    }


    if (emailError) {
      newErrors.contactEmail = emailError;
      isValid = false;
    }


    setErrors(newErrors);
    return isValid;
  };


  // Format phone number as user types
  const formatPhoneNumber = (value: string): string => {
    const digitsOnly = value.replace(/\D/g, "");


    if (digitsOnly.length <= 3) {
      return digitsOnly;
    } else if (digitsOnly.length <= 6) {
      return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3)}`;
    } else if (digitsOnly.length <= 10) {
      return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6)}`;
    } else if (digitsOnly.length === 11 && digitsOnly[0] === "1") {
      return `+1 (${digitsOnly.slice(1, 4)}) ${digitsOnly.slice(4, 7)}-${digitsOnly.slice(7, 11)}`;
    } else {
      return `(${digitsOnly.slice(0, 3)}) ${digitsOnly.slice(3, 6)}-${digitsOnly.slice(6, 10)}`;
    }
  };


  // Handle field blur
  const handleBlur = (field: string) => {
    setTouched({ ...touched, [field]: true });


    let error: string | undefined;
    
    // Validate required fields
    if (field === "make" && (!formData.make || formData.make.trim() === "")) {
      error = "Make is required";
    } else if (field === "model" && (!formData.model || formData.model.trim() === "")) {
      error = "Model is required";
    } else if (field === "year") {
      if (!formData.year || formData.year === "") {
        error = "Year is required";
      } else {
        const yearNum = parseInt(String(formData.year));
        if (isNaN(yearNum) || yearNum < 1900 || yearNum > new Date().getFullYear() + 1) {
          error = "Please enter a valid year";
        }
      }
    } else if (field === "mileage") {
      if (!formData.mileage || formData.mileage === "") {
        error = "Mileage is required";
      } else {
        const mileageNum = parseFloat(String(formData.mileage));
        if (isNaN(mileageNum) || mileageNum < 0) {
          error = "Please enter a valid mileage";
        }
      }
    } else if (field === "transmission" && (!formData.transmission || formData.transmission.trim() === "")) {
      error = "Transmission is required";
    } else if (field === "engine" && (!formData.engine || formData.engine.trim() === "")) {
      error = "Engine is required";
    } else if (field === "listingPrice") {
      if (!formData.listingPrice || formData.listingPrice === "") {
        error = "Listing price is required";
      } else {
        const priceNum = parseFloat(String(formData.listingPrice));
        if (isNaN(priceNum) || priceNum <= 0) {
          error = "Please enter a valid price";
        }
      }
    } else if (field === "fuelType" && (!formData.fuelType || formData.fuelType.trim() === "")) {
      error = "Fuel type is required";
    } else if (field === "contactPhone") {
      error = validatePhone(formData.contactPhone);
    } else if (field === "contactEmail") {
      error = validateEmail(formData.contactEmail);
    }


    setErrors({ ...errors, [field]: error });
  };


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
    // Mark all required fields as touched
    setTouched({
      make: true,
      model: true,
      year: true,
      mileage: true,
      transmission: true,
      engine: true,
      listingPrice: true,
      fuelType: true,
      contactPhone: true,
      contactEmail: true,
    });


    // Validate all fields
    const isValid = validateRequiredFields();


    if (!isValid) {
      dispatchNotification({
        message: "Please fill in all required fields correctly",
        type: "ERROR",
      });
      return;
    }


    setIsUploading(true);


    try {
      const cleanFormData = {
        ...formData,
        contactPhone: formData.contactPhone ? formData.contactPhone.replace(/\D/g, "") : "",
        contactEmail: formData.contactEmail ? formData.contactEmail.trim().toLowerCase() : "",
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
    // Format phone number as user types
    if (field === "contactPhone") {
      const formatted = formatPhoneNumber(value);
      setFormData({ ...formData, [field]: formatted });
    } else {
      setFormData({ ...formData, [field]: value });
    }


    // Clear error when user starts typing after touching the field
    if (touched[field]) {
      let error: string | undefined;
      
      if (field === "make" && (!value || value.trim() === "")) {
        error = "Make is required";
      } else if (field === "model" && (!value || value.trim() === "")) {
        error = "Model is required";
      } else if (field === "year") {
        if (!value || value === "") {
          error = "Year is required";
        } else {
          const yearNum = parseInt(String(value));
          if (isNaN(yearNum) || yearNum < 1900 || yearNum > new Date().getFullYear() + 1) {
            error = "Please enter a valid year";
          }
        }
      } else if (field === "mileage") {
        if (!value || value === "") {
          error = "Mileage is required";
        } else {
          const mileageNum = parseFloat(String(value));
          if (isNaN(mileageNum) || mileageNum < 0) {
            error = "Please enter a valid mileage";
          }
        }
      } else if (field === "transmission" && (!value || value.trim() === "")) {
        error = "Transmission is required";
      } else if (field === "engine" && (!value || value.trim() === "")) {
        error = "Engine is required";
      } else if (field === "listingPrice") {
        if (!value || value === "") {
          error = "Listing price is required";
        } else {
          const priceNum = parseFloat(String(value));
          if (isNaN(priceNum) || priceNum <= 0) {
            error = "Please enter a valid price";
          }
        }
      } else if (field === "fuelType" && (!value || value.trim() === "")) {
        error = "Fuel type is required";
      } else if (field === "contactPhone") {
        error = validatePhone(value);
      } else if (field === "contactEmail") {
        error = validateEmail(value);
      }
      
      setErrors({ ...errors, [field]: error });
    }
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


  // ✅ Check if form has validation errors
  const hasValidationErrors = () => {
    return Object.values(errors).some(error => error !== undefined);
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
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                        Make <span className="text-red-500">*</span>
                      </Label>
                      <Select 
                        value={formData.make || ""} 
                        onValueChange={(value) => handleInputChange("make", value)}
                      >
                        <SelectTrigger 
                          className={`h-11 bg-white dark:bg-[#282828] dark:text-white ${
                            touched.make && errors.make
                              ? "border-red-500 dark:border-red-500"
                              : "border-[#E8E8E8] dark:border-[#424242]"
                          }`}
                          onBlur={() => handleBlur("make")}
                        >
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
                      {touched.make && errors.make && (
                        <span className="text-xs text-red-500 dark:text-red-400">
                          {errors.make}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">VIN</Label>
                      <Input value={formData.vin} onChange={(e) => handleInputChange("vin", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="1HGCM82633A123456" />
                    </div>
                  </div>


                  {/* License Plate & Model */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">License Plate</Label>
                      <Input value={formData.licensePlate} onChange={(e) => handleInputChange("licensePlate", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="ABC1234" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                        Model <span className="text-red-500">*</span>
                      </Label>
                      <Input 
                        value={formData.model} 
                        onChange={(e) => handleInputChange("model", e.target.value)}
                        onBlur={() => handleBlur("model")}
                        className={`h-11 dark:bg-[#282828] dark:text-white ${
                          touched.model && errors.model
                            ? "border-red-500 dark:border-red-500"
                            : "dark:border-[#424242]"
                        }`}
                        placeholder="Camry" 
                      />
                      {touched.model && errors.model && (
                        <span className="text-xs text-red-500 dark:text-red-400">
                          {errors.model}
                        </span>
                      )}
                    </div>
                  </div>


                  {/* Year & Stock */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                        Year <span className="text-red-500">*</span>
                      </Label>
                      <Input 
                        type="number" 
                        min={1900} 
                        value={formData.year} 
                        onChange={(e) => handleInputChange("year", e.target.value)}
                        onBlur={() => handleBlur("year")}
                        className={`h-11 dark:bg-[#282828] dark:text-white ${
                          touched.year && errors.year
                            ? "border-red-500 dark:border-red-500"
                            : "dark:border-[#424242]"
                        }`}
                        placeholder="2024" 
                      />
                      {touched.year && errors.year && (
                        <span className="text-xs text-red-500 dark:text-red-400">
                          {errors.year}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Stock</Label>
                      <Input type="number" min={0} value={formData.stock} onChange={(e) => handleInputChange("stock", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="12" />
                    </div>
                  </div>


                  {/* Mileage & Zipcode */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                        Mileage <span className="text-red-500">*</span>
                      </Label>
                      <Input 
                        type="number" 
                        min={0} 
                        value={formData.mileage} 
                        onChange={(e) => handleInputChange("mileage", e.target.value)}
                        onBlur={() => handleBlur("mileage")}
                        className={`h-11 dark:bg-[#282828] dark:text-white ${
                          touched.mileage && errors.mileage
                            ? "border-red-500 dark:border-red-500"
                            : "dark:border-[#424242]"
                        }`}
                        placeholder="10,000" 
                      />
                      {touched.mileage && errors.mileage && (
                        <span className="text-xs text-red-500 dark:text-red-400">
                          {errors.mileage}
                        </span>
                      )}
                    </div>


                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Zipcode</Label>
                      <Input type="number" min={0} value={formData.zipcode} onChange={(e) => handleInputChange("zipcode", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="12345" />
                    </div>
                  </div>


                  {/* Listing Price & OTD Price */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                        Listing Price <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        type="number"
                        min={0}
                        value={formData.listingPrice}
                        onChange={(e) => handleInputChange("listingPrice", e.target.value)}
                        onBlur={() => handleBlur("listingPrice")}
                        className={`h-11 dark:bg-[#282828] dark:text-white ${
                          touched.listingPrice && errors.listingPrice
                            ? "border-red-500 dark:border-red-500"
                            : "dark:border-[#424242]"
                        }`}
                        placeholder="50000"
                      />
                      {touched.listingPrice && errors.listingPrice && (
                        <span className="text-xs text-red-500 dark:text-red-400">
                          {errors.listingPrice}
                        </span>
                      )}
                    </div>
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
                  </div>

                  {/* MPG & Condition */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                        MPG
                      </Label>
                      <Input
                        type="number"
                        min={0}
                        value={(formData as any).mpg}
                        onChange={(e) => handleInputChange("mpg", e.target.value)}
                        className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white"
                        placeholder="28"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                        Condition
                      </Label>

                      <Select
                        value={(formData as any).condition || ""}
                        onValueChange={(value) => handleInputChange("condition", value)}
                      >
                        <SelectTrigger className="h-11 bg-white dark:bg-[#282828] border-[#E8E8E8] dark:border-[#424242] dark:text-white">
                          <SelectValue placeholder="Select condition" />
                        </SelectTrigger>

                        <SelectContent className="z-[99999] dark:bg-[#282828] dark:border-[#424242]">
                          <SelectItem value="New" className="dark:text-white dark:hover:bg-[#424242]">
                            New
                          </SelectItem>
                          <SelectItem value="Used" className="dark:text-white dark:hover:bg-[#424242]">
                            Used
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>


                  {/* Vehicle Specifications */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                        Engine <span className="text-red-500">*</span>
                      </Label>
                      <Input 
                        value={formData.engine} 
                        onChange={(e) => handleInputChange("engine", e.target.value)}
                        onBlur={() => handleBlur("engine")}
                        className={`h-11 dark:bg-[#282828] dark:text-white ${
                          touched.engine && errors.engine
                            ? "border-red-500 dark:border-red-500"
                            : "dark:border-[#424242]"
                        }`}
                        placeholder="2.0L I4" 
                      />
                      {touched.engine && errors.engine && (
                        <span className="text-xs text-red-500 dark:text-red-400">
                          {errors.engine}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Trim</Label>
                      <Input value={formData.trim} onChange={(e) => handleInputChange("trim", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="LE" />
                    </div>
                  </div>


                  {/* Body Type & Fuel Type */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Body Type</Label>
                      <Input value={formData.bodyType} onChange={(e) => handleInputChange("bodyType", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="4 Door" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                        Fuel Type <span className="text-red-500">*</span>
                      </Label>
                      <Input 
                        value={formData.fuelType} 
                        onChange={(e) => handleInputChange("fuelType", e.target.value)}
                        onBlur={() => handleBlur("fuelType")}
                        className={`h-11 dark:bg-[#282828] dark:text-white ${
                          touched.fuelType && errors.fuelType
                            ? "border-red-500 dark:border-red-500"
                            : "dark:border-[#424242]"
                        }`}
                        placeholder="Gasoline" 
                      />
                      {touched.fuelType && errors.fuelType && (
                        <span className="text-xs text-red-500 dark:text-red-400">
                          {errors.fuelType}
                        </span>
                      )}
                    </div>
                  </div>


                  {/* Transmission & Drive Type */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">
                        Transmission <span className="text-red-500">*</span>
                      </Label>
                      <Input 
                        value={formData.transmission} 
                        onChange={(e) => handleInputChange("transmission", e.target.value)}
                        onBlur={() => handleBlur("transmission")}
                        className={`h-11 dark:bg-[#282828] dark:text-white ${
                          touched.transmission && errors.transmission
                            ? "border-red-500 dark:border-red-500"
                            : "dark:border-[#424242]"
                        }`}
                        placeholder="Automatic" 
                      />
                      {touched.transmission && errors.transmission && (
                        <span className="text-xs text-red-500 dark:text-red-400">
                          {errors.transmission}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Drive Type</Label>
                      <Input value={formData.driveType} onChange={(e) => handleInputChange("driveType", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="FWD" />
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


                  {/* Cylinders & Seats */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Cylinders</Label>
                      <Input value={formData.cylinders} onChange={(e) => handleInputChange("cylinders", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="4" />
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Seats</Label>
                      <Input type="number" min={0} value={formData.seats} onChange={(e) => handleInputChange("seats", e.target.value)} className="h-11 dark:bg-[#282828] dark:border-[#424242] dark:text-white" placeholder="5" />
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
                      <Input
                        value={formData.contactPhone}
                        onChange={(e) => handleInputChange("contactPhone", e.target.value)}
                        onBlur={() => handleBlur("contactPhone")}
                        maxLength={18}
                        className={`h-11 dark:bg-[#282828] dark:text-white ${touched.contactPhone && errors.contactPhone
                          ? "border-red-500 dark:border-red-500"
                          : "dark:border-[#424242]"
                          }`}
                        placeholder="(555) 123-4567"
                      />
                      {touched.contactPhone && errors.contactPhone && (
                        <span className="text-xs text-red-500 dark:text-red-400">
                          {errors.contactPhone}
                        </span>
                      )}
                    </div>
                  </div>


                  <div className="flex flex-col gap-2">
                    <Label className="font-satoshi font-medium text-sm text-[#424242] dark:text-[#B1B1B1]">Contact Email</Label>
                    <Input
                      type="email"
                      value={formData.contactEmail}
                      onChange={(e) => handleInputChange("contactEmail", e.target.value)}
                      onBlur={() => handleBlur("contactEmail")}
                      className={`h-11 dark:bg-[#282828] dark:text-white ${touched.contactEmail && errors.contactEmail
                        ? "border-red-500 dark:border-red-500"
                        : "dark:border-[#424242]"
                        }`}
                      placeholder="contact@example.com"
                    />
                    {touched.contactEmail && errors.contactEmail && (
                      <span className="text-xs text-red-500 dark:text-red-400">
                        {errors.contactEmail}
                      </span>
                    )}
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
              disabled={isUploading || hasValidationErrors()}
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
