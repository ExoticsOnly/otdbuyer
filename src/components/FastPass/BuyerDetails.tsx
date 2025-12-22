// components/FastPass/FastPassStep2.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { X, Upload } from "lucide-react";
import { useFastPass } from "@/app/context/FastPassContext";
import Image from "next/image";

interface FastPassStep2Props {
  isOpen: boolean;
  onClose: () => void;
  vehicleData?: {
    year: string;
    make: string;
    model: string;
    trim?: string;
    engine?: string;
    image?: string;
  };
  yourIdFile: File | null;
  setYourIdFile: React.Dispatch<React.SetStateAction<File | null>>;
}

type FormErrors = {
  yourName?: string;
  email?: string;
  phoneNumber?: string;
  yourAddress?: string;
  yourIdFile?: string;
};

export default function BuyerDetails({
  isOpen,
  onClose,
  vehicleData,
  yourIdFile,
  setYourIdFile,
}: FastPassStep2Props) {
  const { formData, updateFormData, setCurrentStep } = useFastPass();

  const [email, setEmail] = useState(formData.email || "");
  const [phoneNumber, setPhoneNumber] = useState(formData.phoneNumber || "");
  const [yourName, setYourName] = useState(formData.yourName || "");
  const [yourAddress, setYourAddress] = useState(formData.yourAddress || "");
  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  // Validation functions
  const validateName = (name: string): string | undefined => {
    if (!name.trim()) return "Name is required";
    if (name.trim().length < 2) return "Name must be at least 2 characters";
    if (name.trim().length > 50) return "Name must be less than 50 characters";
    if (!/^[a-zA-Z\s]+$/.test(name)) return "Name can only contain letters and spaces";
    return undefined;
  };

  const validatePhone = (phone: string): string | undefined => {
    if (!phone.trim()) return "Phone number is required";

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
    if (!email.trim()) return "Email is required";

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

  const validateAddress = (address: string): string | undefined => {
    if (!address.trim()) return "Address is required";
    if (address.trim().length < 5) return "Address must be at least 5 characters";
    if (address.trim().length > 200) return "Address must be less than 200 characters";
    return undefined;
  };

  const validateIdFile = (file: File | null): string | undefined => {
    if (!file) return "ID document is required";

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      return "File size must be less than 10MB";
    }

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "application/pdf"];
    if (!allowedTypes.includes(file.type)) {
      return "File must be an image (JPG, PNG, GIF) or PDF";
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

  // Validate form
  const validateForm = (): boolean => {
    const newErrors: FormErrors = {
      yourName: validateName(yourName),
      email: validateEmail(email),
      phoneNumber: validatePhone(phoneNumber),
      yourAddress: validateAddress(yourAddress),
      yourIdFile: validateIdFile(yourIdFile),
    };

    setErrors(newErrors);
    return !newErrors.yourName && !newErrors.email && !newErrors.phoneNumber && !newErrors.yourAddress && !newErrors.yourIdFile;
  };

  // Handle field blur
  const handleBlur = (field: keyof FormErrors) => {
    setTouched({ ...touched, [field]: true });

    let error: string | undefined;
    switch (field) {
      case "yourName":
        error = validateName(yourName);
        break;
      case "email":
        error = validateEmail(email);
        break;
      case "phoneNumber":
        error = validatePhone(phoneNumber);
        break;
      case "yourAddress":
        error = validateAddress(yourAddress);
        break;
      case "yourIdFile":
        error = validateIdFile(yourIdFile);
        break;
    }

    setErrors({ ...errors, [field]: error });
  };

  // Handle input change
  const handleChange = (field: string, value: string) => {
    switch (field) {
      case "yourName":
        setYourName(value);
        break;
      case "email":
        setEmail(value);
        break;
      case "phoneNumber":
        const formatted = formatPhoneNumber(value);
        setPhoneNumber(formatted);
        break;
      case "yourAddress":
        setYourAddress(value);
        break;
    }

    // Clear error when user starts typing after touching the field
    if (touched[field]) {
      let error: string | undefined;
      switch (field) {
        case "yourName":
          error = validateName(value);
          break;
        case "email":
          error = validateEmail(value);
          break;
        case "phoneNumber":
          error = validatePhone(value);
          break;
        case "yourAddress":
          error = validateAddress(value);
          break;
      }
      setErrors({ ...errors, [field]: error });
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setYourIdFile(file);
      setTouched({ ...touched, yourIdFile: true });

      const error = validateIdFile(file);
      setErrors({ ...errors, yourIdFile: error });
    }
  };

  const handleNext = () => {
    // Mark all fields as touched
    setTouched({
      yourName: true,
      email: true,
      phoneNumber: true,
      yourAddress: true,
      yourIdFile: true,
    });

    // Validate form
    if (!validateForm()) {
      return;
    }

    updateFormData({
      email: email.trim().toLowerCase(),
      phoneNumber: phoneNumber.replace(/\D/g, ""),
      yourName: yourName.trim(),
      yourEmail: email.trim().toLowerCase(),
      yourPhone: phoneNumber.replace(/\D/g, ""),
      yourAddress: yourAddress.trim(),
    });
    setCurrentStep(3);
  };

  const handleBack = () => {
    updateFormData({
      email,
      phoneNumber,
      yourName,
      yourEmail: email,
      yourPhone: phoneNumber,
      yourAddress,
    });
    setCurrentStep(1);
  };

  const isFormValid =
    yourName.trim() !== "" &&
    email.trim() !== "" &&
    phoneNumber.trim() !== "" &&
    yourAddress.trim() !== "" &&
    yourIdFile !== null &&
    !errors.yourName &&
    !errors.email &&
    !errors.phoneNumber &&
    !errors.yourAddress &&
    !errors.yourIdFile;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      modal
    >
      <DialogContent
        className={[
          "w-[95vw] sm:w-full max-w-[670px]",
          "max-h-[90dvh] overflow-hidden",
          "overflow-x-hidden",
          "p-0 gap-0 bg-white dark:bg-[#282828] border border-[#E2E2E2] dark:border-[#424242] flex flex-col",
        ].join(" ")}
      >
        {/* Header */}
        <DialogHeader className="px-4 sm:px-8 pt-3 pb-2">
          <div className="flex flex-row justify-between items-start gap-2 min-w-0">
            <div className="flex flex-col items-start gap-0.5 min-w-0">
              <DialogTitle className="text-[24px] sm:text-[28px] font-bold leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-[#FFFFFF]">
                Fast Pass
              </DialogTitle>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-6 h-6 flex items-center justify-center hover:opacity-70 transition-opacity flex-shrink-0"
              aria-label="Close"
            >
              <X className="w-6 h-6 text-[#1C274C] dark:text-[#B1B1B1]" />
            </button>
          </div>
        </DialogHeader>

        {/* Content - Scrollable */}
        <div className="px-4 sm:px-8 flex flex-col gap-6 overflow-y-scroll flex-1 min-w-0 [scrollbar-gutter:stable]">
          <div className="w-full h-px bg-[#E8E8E8] dark:bg-[#424242]" />

          {/* Vehicle Info */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 min-w-0">
            <div className="w-full sm:w-[216px] h-[99px] bg-white dark:bg-background rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
              {vehicleData?.image ? (
                <Image
                  src={vehicleData.image}
                  alt={`${vehicleData.year} ${vehicleData.make} ${vehicleData.model}`}
                  width={216}
                  height={82}
                  className="object-contain w-full h-full"
                />
              ) : (
                <div className="w-full h-full bg-slate-200 dark:bg-[#424242] flex items-center justify-center">
                  <span className="text-slate-400 dark:text-[#B1B1B1] text-sm">No image</span>
                </div>
              )}
            </div>

            <div className="flex-1 flex flex-col gap-0.5 min-w-0">
              <h3 className="text-xl sm:text-2xl font-medium leading-[30px] tracking-[-0.5px] text-[#424242] dark:text-[#FFFFFF] break-words">
                {vehicleData?.year} {vehicleData?.make} {vehicleData?.model}
              </h3>
              {vehicleData?.trim && (
                <p className="text-base sm:text-lg font-normal leading-7 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1] break-words">
                  {vehicleData.trim}
                </p>
              )}
              {vehicleData?.engine && (
                <p className="text-base sm:text-lg font-normal leading-7 tracking-[-0.2px] text-[#424242] dark:text-[#B1B1B1] break-words">
                  {vehicleData.engine}
                </p>
              )}
            </div>
          </div>

          <div className="w-full h-px bg-[#E8E8E8] dark:bg-[#424242]" />

          {/* Name and Email */}
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 min-w-0">
            <div className="flex-1 flex flex-col gap-2.5 min-w-0">
              <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Your name <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                placeholder="John Doe"
                value={yourName}
                onChange={(e) => handleChange("yourName", e.target.value)}
                onBlur={() => handleBlur("yourName")}
                className={`h-[46px] bg-[#F9FAFB] dark:bg-background border rounded-md px-5 text-base dark:text-[#FFFFFF] dark:placeholder:text-[#7A7A7A] ${touched.yourName && errors.yourName
                    ? "border-red-500 dark:border-red-500"
                    : "border-[#E2E2E2] dark:border-[#4B4B4B]"
                  }`}
              />
              {touched.yourName && errors.yourName && (
                <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                  {errors.yourName}
                </p>
              )}
            </div>

            <div className="flex-1 flex flex-col gap-2.5 min-w-0">
              <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Email <span className="text-red-500">*</span>
              </label>
              <Input
                type="email"
                placeholder="user@example.com"
                value={email}
                onChange={(e) => handleChange("email", e.target.value)}
                onBlur={() => handleBlur("email")}
                className={`h-[46px] bg-[#F9FAFB] dark:bg-background border rounded-md px-5 text-base dark:text-[#FFFFFF] dark:placeholder:text-[#7A7A7A] ${touched.email && errors.email
                    ? "border-red-500 dark:border-red-500"
                    : "border-[#E2E2E2] dark:border-[#4B4B4B]"
                  }`}
              />
              {touched.email && errors.email && (
                <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                  {errors.email}
                </p>
              )}
            </div>
          </div>

          {/* Phone and Address */}
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 min-w-0">
            <div className="flex-1 flex flex-col gap-2.5 min-w-0">
              <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Phone number <span className="text-red-500">*</span>
              </label>
              <Input
                type="tel"
                placeholder="(555) 123-4567"
                value={phoneNumber}
                onChange={(e) => handleChange("phoneNumber", e.target.value)}
                onBlur={() => handleBlur("phoneNumber")}
                maxLength={18}
                className={`h-[46px] bg-[#F9FAFB] dark:bg-background border rounded-md px-5 text-base dark:text-[#FFFFFF] dark:placeholder:text-[#7A7A7A] ${touched.phoneNumber && errors.phoneNumber
                    ? "border-red-500 dark:border-red-500"
                    : "border-[#E2E2E2] dark:border-[#4B4B4B]"
                  }`}
              />
              {touched.phoneNumber && errors.phoneNumber && (
                <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                  {errors.phoneNumber}
                </p>
              )}
            </div>

            <div className="flex-1 flex flex-col gap-2.5 min-w-0">
              <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Address <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                placeholder="123 Main St, City, State 12345"
                value={yourAddress}
                onChange={(e) => handleChange("yourAddress", e.target.value)}
                onBlur={() => handleBlur("yourAddress")}
                className={`h-[46px] bg-[#F9FAFB] dark:bg-background border rounded-md px-5 text-base dark:text-[#FFFFFF] dark:placeholder:text-[#7A7A7A] ${touched.yourAddress && errors.yourAddress
                    ? "border-red-500 dark:border-red-500"
                    : "border-[#E2E2E2] dark:border-[#4B4B4B]"
                  }`}
              />
              {touched.yourAddress && errors.yourAddress && (
                <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                  {errors.yourAddress}
                </p>
              )}
            </div>
          </div>

          {/* Your ID Upload */}
          <div className="flex flex-col gap-2 pb-6 min-w-0">
            <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
              Your ID <span className="text-red-500">*</span>
            </label>

            <label
              className={`w-full min-h-[117px] flex items-center justify-center border border-dashed rounded-lg bg-white dark:bg-[#282828] cursor-pointer hover:bg-gray-50 dark:hover:bg-background transition-colors px-4 ${touched.yourIdFile && errors.yourIdFile
                  ? "border-red-500 dark:border-red-500"
                  : "border-[#E8E8E8] dark:border-[#4B4B4B]"
                }`}
            >
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                className="hidden"
              />

              <div className="flex items-center gap-4 min-w-0">
                <Upload className="w-6 h-6 text-[#B1B1B1] dark:text-[#7A7A7A] flex-shrink-0" />
                <span className="text-base font-normal leading-6 tracking-[-0.2px] text-[#B1B1B1] dark:text-[#7A7A7A] break-words">
                  {yourIdFile ? yourIdFile.name : "Upload your license here (JPG, PNG, GIF, or PDF)"}
                </span>
              </div>
            </label>
            {touched.yourIdFile && errors.yourIdFile && (
              <p className="text-xs sm:text-sm text-red-500 dark:text-red-400">
                {errors.yourIdFile}
              </p>
            )}
          </div>
        </div>

        {/* Footer Buttons */}
        {/* Footer Buttons */}
        <div className="px-4 sm:px-8 pb-8 flex flex-col sm:flex-row gap-3 sm:gap-6">
          <Button
            onClick={handleBack}
            type="button"
            variant="outline"
            className="w-full sm:flex-1 h-12 order-2 sm:order-1 bg-white dark:bg-background border border-[#008CFF] dark:border-[#008CFF] text-[#008CFF] dark:text-[#008CFF] rounded-[30px] text-base font-medium hover:bg-[#008CFF]/5 dark:hover:bg-[#008CFF]/10"
          >
            Back
          </Button>

          <Button
            onClick={handleNext}
            type="button"
            disabled={!isFormValid}
            className="w-full sm:flex-1 h-12 order-1 sm:order-2 bg-[#008CFF] hover:bg-[#0077DD] text-white rounded-[30px] text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
