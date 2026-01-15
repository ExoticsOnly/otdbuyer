"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useTheme } from "next-themes";
import { CloudUpload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import type { IDealerFormData } from "../../../../../types/dealerFormData";
import { statesOptions } from "./utils";
import { cn } from "@/lib/utils";
import { dispatchNotification } from "../../../api";

async function createCompanyClient(formData: IDealerFormData) {
  const fileData = new FormData();

  Object.entries(formData).forEach(([key, val]) => {
    if (val instanceof File) {
      fileData.append("file", val);
    } else if (Array.isArray(val) || (typeof val === "object" && val !== null)) {
      fileData.append(key, JSON.stringify(val));
    } else if (val !== undefined && val !== null) {
      fileData.append(key, String(val));
    }
  });

  const res = await fetch("/api/v1/company", {
    method: "POST",
    body: fileData,
    credentials: "include",
  });

  console.log("Create company response status:", res);

  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data?.message || "Failed to create company");
  return data;
}

type ValidationErrors = {
  name?: string;
  phone?: string;
  email?: string;
  street?: string;
  state?: string;
  zipcode?: string;
  license?: string;
  totalFees?: string;
  licenseS3?: string;
};

// Extended form data type to include additional fields
interface ExtendedFormData extends IDealerFormData {
  totalFees?: number | string;
  licenseFile?: File;
}

// Helper functions to save/load file
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

const base64ToFile = (base64: string, filename: string, type: string): File => {
  const arr = base64.split(',');
  const mime = arr[0].match(/:(.*?);/)?.[1] || type;
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
};

const RegisterDealer = ({ setStep }: { setStep: (value: number) => void }) => {
  const [formData, setFormData] = useState<ExtendedFormData>({ 
    type: "used",
    totalFees: 0
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isInitialized, setIsInitialized] = useState(false);
  const { theme } = useTheme();
  const { update } = useSession();

  // Load dealer info from localStorage on mount
  useEffect(() => {
    const loadSavedData = async () => {
      const savedData = localStorage.getItem('dealerFormData');
      const savedFile = localStorage.getItem('dealerLicenseFile');
      
      if (savedData) {
        try {
          const parsedData = JSON.parse(savedData);
          
          // Restore file if it was saved
          if (savedFile) {
            try {
              const fileData = JSON.parse(savedFile);
              const restoredFile = base64ToFile(
                fileData.base64,
                fileData.name,
                fileData.type
              );
              parsedData.licenseFile = restoredFile;
            } catch (fileError) {
              console.error('Error restoring file:', fileError);
              localStorage.removeItem('dealerLicenseFile');
            }
          }
          
          setFormData(parsedData);
          console.log('Loaded dealer form data from localStorage');
        } catch (error) {
          console.error('Error parsing saved dealer data:', error);
          localStorage.removeItem('dealerFormData');
          localStorage.removeItem('dealerLicenseFile');
        }
      }
      
      setIsInitialized(true);
    };

    loadSavedData();
  }, []);

  // Save dealer info to localStorage whenever it changes (after initialization)
  useEffect(() => {
    if (!isInitialized) return;

    const saveData = async () => {
      try {
        // Create a copy without the File object
        const { licenseFile, ...dataToSave } = formData;
        
        // Save form data
        localStorage.setItem('dealerFormData', JSON.stringify(dataToSave));
        
        // Save file separately as base64 if it exists
        if (licenseFile) {
          try {
            const base64 = await fileToBase64(licenseFile);
            const fileData = {
              name: licenseFile.name,
              type: licenseFile.type,
              size: licenseFile.size,
              base64: base64
            };
            localStorage.setItem('dealerLicenseFile', JSON.stringify(fileData));
          } catch (fileError) {
            console.error('Error saving file to localStorage:', fileError);
          }
        } else {
          localStorage.removeItem('dealerLicenseFile');
        }
      } catch (error) {
        console.error('Error saving dealer form data:', error);
      }
    };

    // Debounce the save operation
    const timeoutId = setTimeout(saveData, 500);
    return () => clearTimeout(timeoutId);
  }, [formData, isInitialized]);

  // Validation functions
  const validateName = (name: string): string | undefined => {
    if (!name || !name.trim()) return "Dealer name is required";
    if (name.trim().length < 2) return "Dealer name must be at least 2 characters";
    if (name.trim().length > 100) return "Dealer name must be less than 100 characters";
    return undefined;
  };

  const validatePhone = (phone: string): string | undefined => {
    if (!phone || !phone.trim()) return "Phone number is required";
    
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
    if (!email || !email.trim()) return "Email is required";
    
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
    
    if (!emailRegex.test(email)) {
      return "Please enter a valid email address";
    }
    
    const [localPart, domain] = email.split("@");
    
    if (localPart.length > 64) {
      return "Email username is too long";
    }
    
    if (!domain || !domain.includes(".")) {
      return "Email must include a valid domain";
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

  const validateStreet = (street: string): string | undefined => {
    if (!street || !street.trim()) return "Street address is required";
    if (street.trim().length < 5) return "Street address must be at least 5 characters";
    if (street.trim().length > 200) return "Street address must be less than 200 characters";
    return undefined;
  };

  const validateState = (state: string): string | undefined => {
    if (!state || !state.trim()) return "State is required";
    return undefined;
  };

  const validateZipcode = (zipcode: string): string | undefined => {
    if (!zipcode || !zipcode.trim()) return "Zipcode is required";
    
    const digitsOnly = zipcode.replace(/\D/g, "");
    
    if (digitsOnly.length !== 5 && digitsOnly.length !== 9) {
      return "Zipcode must be 5 or 9 digits";
    }
    
    return undefined;
  };

  const validateLicense = (license: string): string | undefined => {
    if (!license || !license.trim()) return "Dealer license is required";
    if (license.trim().length < 3) return "Dealer license must be at least 3 characters";
    return undefined;
  };

  const validateTotalFees = (fees: number | string): string | undefined => {
    const feeNum = typeof fees === "string" ? parseFloat(fees) : fees;
    
    if (isNaN(feeNum) || feeNum < 0) {
      return "Total dealer fees must be 0 or greater";
    }
    
    return undefined;
  };

  const validateLicenseFile = (file: File | undefined): string | undefined => {
    if (!file) return "Dealer license document is required";
    
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return "File size must be less than 10MB";
    }
    
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/svg+xml"];
    if (!allowedTypes.includes(file.type)) {
      return "File must be an image (SVG, PNG, JPG, or GIF)";
    }
    
    return undefined;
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
  const handleBlur = (field: keyof ValidationErrors) => {
    setTouched({ ...touched, [field]: true });

    let error: string | undefined;
    switch (field) {
      case "name":
        error = validateName(formData.name || "");
        break;
      case "phone":
        error = validatePhone(formData.phone || "");
        break;
      case "email":
        error = validateEmail(formData.email || "");
        break;
      case "street":
        error = validateStreet(formData.street || "");
        break;
      case "state":
        error = validateState(formData.state || "");
        break;
      case "zipcode":
        error = validateZipcode(formData.zipcode || "");
        break;
      case "license":
        error = validateLicense(formData.license || "");
        break;
      case "totalFees":
        error = validateTotalFees(formData.totalFees || 0);
        break;
      case "licenseS3":
        error = validateLicenseFile(formData.licenseFile);
        break;
    }

    setErrors({ ...errors, [field]: error });
  };

  // Handle input change with validation
  const handleChange = (field: string, value: any) => {
    if (field === "phone") {
      const formatted = formatPhoneNumber(value);
      setFormData({ ...formData, [field]: formatted });
    } else {
      setFormData({ ...formData, [field]: value });
    }

    // Clear error when user starts typing after touching the field
    if (touched[field]) {
      let error: string | undefined;
      switch (field) {
        case "name":
          error = validateName(value);
          break;
        case "phone":
          error = validatePhone(value);
          break;
        case "email":
          error = validateEmail(value);
          break;
        case "street":
          error = validateStreet(value);
          break;
        case "state":
          error = validateState(value);
          break;
        case "zipcode":
          error = validateZipcode(value);
          break;
        case "license":
          error = validateLicense(value);
          break;
        case "totalFees":
          error = validateTotalFees(value);
          break;
      }
      setErrors({ ...errors, [field]: error });
    }
  };

  // Validate entire form
  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {
      name: validateName(formData.name || ""),
      phone: validatePhone(formData.phone || ""),
      email: validateEmail(formData.email || ""),
      street: validateStreet(formData.street || ""),
      state: validateState(formData.state || ""),
      zipcode: validateZipcode(formData.zipcode || ""),
      license: validateLicense(formData.license || ""),
      totalFees: validateTotalFees(formData.totalFees || 0),
      licenseS3: validateLicenseFile(formData.licenseFile),
    };

    setErrors(newErrors);
    
    // Mark all fields as touched
    setTouched({
      name: true,
      phone: true,
      email: true,
      street: true,
      state: true,
      zipcode: true,
      license: true,
      totalFees: true,
      licenseS3: true,
    });

    return !Object.values(newErrors).some(error => error !== undefined);
  };

  const submit = async () => {
    if (!validateForm()) {
      dispatchNotification({ 
        message: "Please fix all validation errors before submitting", 
        type: "ERROR" 
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Prepare clean form data
      const cleanedFormData: IDealerFormData = {
        ...formData,
        phone: formData.phone ? formData.phone.replace(/\D/g, "") : "",
        email: formData.email ? formData.email.trim().toLowerCase() : "",
        name: formData.name?.trim(),
        street: formData.street?.trim(),
        license: formData.license?.trim(),
        licenseS3: formData.licenseFile ? String(formData.licenseFile) : formData.licenseS3,
      };

      await createCompanyClient(cleanedFormData);
      
      // DON'T clear dealer form data yet - keep it until entire flow is complete
      // localStorage.removeItem('dealerFormData');
      // localStorage.removeItem('dealerLicenseFile');
      
      dispatchNotification({ message: "Company Created", type: "SUCCESS" });
      await update();
      setStep(4);
    } catch (err: any) {
      dispatchNotification({ message: err?.message || "Something went wrong", type: "ERROR" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isFormValid = (): boolean => {
    return (
      formData.name?.trim() !== "" &&
      formData.phone?.trim() !== "" &&
      formData.email?.trim() !== "" &&
      formData.street?.trim() !== "" &&
      formData.state?.trim() !== "" &&
      formData.zipcode?.trim() !== "" &&
      formData.license?.trim() !== "" &&
      formData.totalFees !== undefined &&
      formData.licenseFile !== undefined &&
      !errors.name &&
      !errors.phone &&
      !errors.email &&
      !errors.street &&
      !errors.state &&
      !errors.zipcode &&
      !errors.license &&
      !errors.totalFees &&
      !errors.licenseS3
    );
  };

  return (
    <div className="w-full max-w-full p-15 pb-16 sm:pb-20 overflow-x-hidden">
      {/* Header */}
      <div className="text-center mb-6 sm:mb-8">
        <h1
          className={cn(
            "text-2xl sm:text-3xl font-bold mb-2",
            theme === "dark" ? "text-foreground" : "text-[#424242]"
          )}
        >
          Dealer Information
        </h1>
        <p
          className={cn(
            "text-sm sm:text-base px-4",
            theme === "dark"
              ? "text-muted-foreground"
              : "text-[#696D8C]"
          )}
        >
          Provide your dealership details and point of contact information
          <br className="hidden sm:block" />
          to help us assist you better.
        </p>
      </div>

      <form className="space-y-4 sm:space-y-6 pb-8 w-full max-w-full" onSubmit={(e) => e.preventDefault()}>
        {/* All form fields remain the same as before - I'll include the complete form */}
        
        {/* Dealer Name */}
        <div className="space-y-2 w-full">
          <Label
            className={cn(
              "text-sm sm:text-base font-semibold",
              theme === "dark" ? "text-foreground" : "text-[#424242]"
            )}
          >
            Dealer Name <span className="text-red-500">*</span>
          </Label>
          <Input
            placeholder="John's Auto Sales"
            value={formData?.name || ""}
            onChange={(e) => handleChange("name", e.target.value)}
            onBlur={() => handleBlur("name")}
            className={cn(
              "h-11 rounded-lg border text-sm sm:text-base w-full",
              touched.name && errors.name
                ? "border-red-500 dark:border-red-500"
                : theme === "dark"
                ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
            )}
          />
          {touched.name && errors.name && (
            <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
              {errors.name}
            </p>
          )}
        </div>

        {/* Phone and Email Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full">
          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              Dealership contact phone number <span className="text-red-500">*</span>
            </Label>
            <Input
              type="tel"
              placeholder="(555) 123-4567"
              value={formData?.phone || ""}
              onChange={(e) => handleChange("phone", e.target.value)}
              onBlur={() => handleBlur("phone")}
              maxLength={18}
              className={cn(
                "h-11 rounded-lg border text-sm sm:text-base w-full",
                touched.phone && errors.phone
                  ? "border-red-500 dark:border-red-500"
                  : theme === "dark"
                  ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                  : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
              )}
            />
            {touched.phone && errors.phone && (
              <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                {errors.phone}
              </p>
            )}
          </div>

          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              Dealership contact email <span className="text-red-500">*</span>
            </Label>
            <Input
              type="email"
              placeholder="name@company.com"
              value={formData?.email || ""}
              onChange={(e) => handleChange("email", e.target.value)}
              onBlur={() => handleBlur("email")}
              className={cn(
                "h-11 rounded-lg border text-sm sm:text-base w-full",
                touched.email && errors.email
                  ? "border-red-500 dark:border-red-500"
                  : theme === "dark"
                  ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                  : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
              )}
            />
            {touched.email && errors.email && (
              <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                {errors.email}
              </p>
            )}
          </div>
        </div>

        {/* Street, State, Zipcode Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 w-full">
          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              Street <span className="text-red-500">*</span>
            </Label>
            <Input
              placeholder="123 Main St."
              value={formData?.street || ""}
              onChange={(e) => handleChange("street", e.target.value)}
              onBlur={() => handleBlur("street")}
              className={cn(
                "h-11 rounded-lg border text-sm sm:text-base w-full",
                touched.street && errors.street
                  ? "border-red-500 dark:border-red-500"
                  : theme === "dark"
                  ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                  : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
              )}
            />
            {touched.street && errors.street && (
              <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                {errors.street}
              </p>
            )}
          </div>

          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              State <span className="text-red-500">*</span>
            </Label>
            <Select
              value={formData?.state || ""}
              onValueChange={(value) => {
                handleChange("state", value);
                if (touched.state) {
                  const error = validateState(value);
                  setErrors({ ...errors, state: error });
                }
              }}
              onOpenChange={(open) => {
                if (!open) handleBlur("state");
              }}
            >
              <SelectTrigger
                className={cn(
                  "h-11 rounded-lg border text-sm sm:text-base w-full",
                  touched.state && errors.state
                    ? "border-red-500 dark:border-red-500"
                    : theme === "dark"
                    ? "bg-background border-input text-muted-foreground"
                    : "bg-white border-[#E2E2E2] text-[#B1B1B1]"
                )}
              >
                <SelectValue placeholder="select state" />
              </SelectTrigger>
              <SelectContent>
                {statesOptions.map((state) => (
                  <SelectItem key={state.value} value={state.value}>
                    {state.text}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {touched.state && errors.state && (
              <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                {errors.state}
              </p>
            )}
          </div>

          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              Zipcode <span className="text-red-500">*</span>
            </Label>
            <Input
              type="text"
              placeholder="12345"
              value={formData?.zipcode || ""}
              onChange={(e) => handleChange("zipcode", e.target.value)}
              onBlur={() => handleBlur("zipcode")}
              maxLength={10}
              className={cn(
                "h-11 rounded-lg border text-sm sm:text-base w-full",
                touched.zipcode && errors.zipcode
                  ? "border-red-500 dark:border-red-500"
                  : theme === "dark"
                  ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                  : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
              )}
            />
            {touched.zipcode && errors.zipcode && (
              <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                {errors.zipcode}
              </p>
            )}
          </div>
        </div>

        {/* Dealer License and Total Fees Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full">
          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              Dealer License Number <span className="text-red-500">*</span>
            </Label>
            <Input
              placeholder="Enter Your Dealer License Number"
              value={formData?.license || ""}
              onChange={(e) => handleChange("license", e.target.value)}
              onBlur={() => handleBlur("license")}
              className={cn(
                "h-11 rounded-lg border text-sm sm:text-base w-full",
                touched.license && errors.license
                  ? "border-red-500 dark:border-red-500"
                  : theme === "dark"
                  ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                  : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
              )}
            />
            {touched.license && errors.license && (
              <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                {errors.license}
              </p>
            )}
          </div>

          <div className="space-y-2 min-w-0">
            <Label
              className={cn(
                "text-sm sm:text-base font-semibold",
                theme === "dark" ? "text-foreground" : "text-[#424242]"
              )}
            >
              Total Dealer fees <span className="text-red-500">*</span>
            </Label>
            <Input
              type="number"
              placeholder="0"
              min="0"
              step="0.01"
              value={formData?.totalFees || ""}
              onChange={(e) => handleChange("totalFees", e.target.value)}
              onBlur={() => handleBlur("totalFees")}
              className={cn(
                "h-11 rounded-lg border text-sm sm:text-base w-full",
                touched.totalFees && errors.totalFees
                  ? "border-red-500 dark:border-red-500"
                  : theme === "dark"
                  ? "bg-background border-input text-foreground placeholder:text-muted-foreground"
                  : "bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1]"
              )}
            />
            {touched.totalFees && errors.totalFees && (
              <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                {errors.totalFees}
              </p>
            )}
          </div>
        </div>

        {/* Helper Text */}
        <p
          className={cn(
            "text-xs sm:text-sm",
            theme === "dark"
              ? "text-muted-foreground"
              : "text-[#696D8C]"
          )}
        >
          Total Dealer Fees should include any documentation fees, electronic filing fees and/or any fees you
          charge the customer that are not taxes or registration.
        </p>

        {/* Dealer License Upload */}
        <div className="space-y-2 w-full">
          <Label
            className={cn(
              "text-sm sm:text-base font-semibold",
              theme === "dark" ? "text-foreground" : "text-[#424242]"
            )}
          >
            Dealer License <span className="text-red-500">*</span>
          </Label>
          <label
            htmlFor="licenseUpload"
            className={cn(
              "border-2 border-dashed rounded-lg p-6 sm:p-8 flex flex-col items-center justify-center gap-3 cursor-pointer transition w-full",
              touched.licenseS3 && errors.licenseS3
                ? "border-red-500 dark:border-red-500"
                : theme === "dark"
                ? "border-input bg-background hover:border-[#008CFF]"
                : "border-[#D4D4D8] bg-[#F9FAFB] hover:border-[#008CFF]"
            )}
          >
            <CloudUpload
              className={cn(
                "w-5 h-5 sm:w-6 sm:h-6",
                theme === "dark"
                  ? "text-muted-foreground"
                  : "text-[#B1B1B1]"
              )}
            />
            <span
              className={cn(
                "text-xs sm:text-sm font-medium text-center",
                theme === "dark"
                  ? "text-muted-foreground"
                  : "text-[#696D8C]"
              )}
            >
              {formData.licenseFile
                ? formData.licenseFile.name 
                : "Click to upload or drag and drop"}
            </span>
            <span
              className={cn(
                "text-xs text-center",
                theme === "dark"
                  ? "text-muted-foreground"
                  : "text-[#B1B1B1]"
              )}
            >
              SVG, PNG, JPG or GIF (MAX. 800x400px)
            </span>
            <Input
              id="licenseUpload"
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setFormData({ ...formData, licenseFile: file });
                  setTouched({ ...touched, licenseS3: true });
                  const error = validateLicenseFile(file);
                  setErrors({ ...errors, licenseS3: error });
                }
              }}
              className="hidden"
            />
          </label>
          {touched.licenseS3 && errors.licenseS3 && (
            <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
              {errors.licenseS3}
            </p>
          )}
        </div>

        {/* Car Type Selection */}
        <div className="space-y-3 w-full">
          <Label
            className={cn(
              "text-sm sm:text-base font-semibold",
              theme === "dark" ? "text-foreground" : "text-[#424242]"
            )}
          >
            Select Car Type <span className="text-red-500">*</span>
          </Label>
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-8">
            <div className="flex items-center gap-3">
              <input
                type="radio"
                id="used"
                name="type"
                value="used"
                checked={formData.type === "used"}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                className="w-4 h-4 sm:w-5 sm:h-5 cursor-pointer flex-shrink-0"
              />
              <label
                htmlFor="used"
                className={cn(
                  "text-sm sm:text-base cursor-pointer",
                  theme === "dark" ? "text-foreground" : "text-[#424242]"
                )}
              >
                Used Car Dealer
              </label>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="radio"
                id="new"
                name="type"
                value="new"
                checked={formData.type === "new"}
                onChange={(e) =>
                  setFormData({ ...formData, type: e.target.value })
                }
                className="w-4 h-4 sm:w-5 sm:h-5 cursor-pointer flex-shrink-0"
              />
              <label
                htmlFor="new"
                className={cn(
                  "text-sm sm:text-base cursor-pointer",
                  theme === "dark" ? "text-foreground" : "text-[#424242]"
                )}
              >
                New Car Franchise Dealer
              </label>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-center pt-4 sm:pt-6 pb-8 w-full">
          <Button
            type="button"
            onClick={submit}
            disabled={isSubmitting || !isFormValid()}
            className="bg-[#008CFF] hover:bg-[#0077d9] text-white px-8 sm:px-12 py-3 rounded-full text-sm sm:text-base font-medium w-full sm:w-auto max-w-full disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Submitting..." : "Next"}
          </Button>
        </div>

        {/* Sign In Link */}
        <div className="text-center text-xs sm:text-sm pb-8 w-full">
          <span
            className={cn(
              theme === "dark" ? "text-muted-foreground" : "text-[#696D8C]"
            )}
          >
            Already have an account?{" "}
          </span>
          <a
            href="#"
            className="text-[#008CFF] hover:underline font-semibold"
          >
            Sign In
          </a>
        </div>
      </form>
    </div>
  );
};

export default RegisterDealer;
