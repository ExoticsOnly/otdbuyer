// components/SellCar/SellerInformation.tsx
"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { VehicleFormData } from "@/app/(site)/sell-your-car/page";
import ProgressSidebar from "./ProgressSidebar";

import { useRef } from "react";
import { createListingAction } from "@/app/actions/private/createListing";

type Props = {
    formData: VehicleFormData;
    updateFormData: (data: Partial<VehicleFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    isFirstStep: boolean;
    isLastStep: boolean;
};

const STORAGE_KEY = "vehicle_form_data";

export default function SellerInformation({
    formData,
    updateFormData,
    onNext,
    onBack,
    isFirstStep,
    isLastStep,
}: Props) {
    const { theme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    const [contactName, setContactName] = useState(formData.contactName || "");
    const [contactPhone, setContactPhone] = useState(formData.contactPhone || "");
    const [zipCode, setZipCode] = useState(formData.zipCode || "");

    const [errors, setErrors] = useState({
        contactName: "",
        contactPhone: "",
        zipCode: "",
    });

    useEffect(() => {
        setMounted(true);
    }, []);

    const fileStorageRef = useRef<File[]>([]);

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    const vehicleInfo = {
        year: formData.year || "2018",
        make: formData.make || "Hyundai",
        model: formData.model || "Elantra",
    };

    // Validation functions
    const validateName = (name: string): string => {
        if (!name.trim()) return "Contact name is required";
        if (name.trim().length < 2) return "Name must be at least 2 characters";
        if (name.trim().length > 50) return "Name must not exceed 50 characters";
        return "";
    };

    const validatePhone = (phone: string): string => {
        if (!phone.trim()) return "Phone number is required";
        // US phone number format: (123) 456-7890 or 123-456-7890 or 1234567890
        const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
        if (!phoneRegex.test(phone.replace(/\s/g, ""))) {
            return "Please enter a valid phone number";
        }
        return "";
    };

    const validateZipCode = (zip: string): string => {
        if (!zip.trim()) return "ZIP code is required";
        // US ZIP code format: 12345 or 12345-6789
        const zipRegex = /^\d{5}(-\d{4})?$/;
        if (!zipRegex.test(zip)) {
            return "Please enter a valid ZIP code (12345 or 12345-6789)";
        }
        return "";
    };

    const handleNext = () => {
        const nameError = validateName(contactName);
        const phoneError = validatePhone(contactPhone);
        const zipError = validateZipCode(zipCode);

        setErrors({
            contactName: nameError,
            contactPhone: phoneError,
            zipCode: zipError,
        });

        if (!nameError && !phoneError && !zipError) {
            updateFormData({
                contactName,
                contactPhone,
                zipCode,
            });
            onNext();
        }
    };

    const formatPhoneNumber = (value: string) => {
        // Remove all non-numeric characters
        const phone = value.replace(/\D/g, "");

        // Format as (XXX) XXX-XXXX
        if (phone.length <= 3) return phone;
        if (phone.length <= 6) return `(${phone.slice(0, 3)}) ${phone.slice(3)}`;
        return `(${phone.slice(0, 3)}) ${phone.slice(3, 6)}-${phone.slice(6, 10)}`;
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const formatted = formatPhoneNumber(e.target.value);
        setContactPhone(formatted);
        if (errors.contactPhone) {
            setErrors({ ...errors, contactPhone: "" });
        }
    };

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setContactName(e.target.value);
        if (errors.contactName) {
            setErrors({ ...errors, contactName: "" });
        }
    };

    const handleZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setZipCode(e.target.value);
        if (errors.zipCode) {
            setErrors({ ...errors, zipCode: "" });
        }
    };


    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="flex flex-row justify-center items-start p-8 gap-10 w-full min-w-[1171px] mx-auto bg-white dark:bg-[#070708] rounded-xl">
                <ProgressSidebar currentStep={7} vehicleInfo={vehicleInfo} />

                <div
                    className={`flex flex-col items-start p-8 gap-10 flex-1 max-w-[680px] border rounded-xl ${isDark ? "border-[#424242] bg-[#191919]" : "border-[#E2E2E2] bg-white"
                        }`}
                >
                    <div className="flex flex-col items-start gap-4 w-full">
                        <h2
                            className={`font-bold text-[28px] leading-[40px] tracking-[-0.5px] ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            Seller Information
                        </h2>

                        <p
                            className={`text-base leading-6 tracking-[-0.2px] ${isDark ? "text-[#8E8E93]" : "text-[#737373]"
                                }`}
                        >
                            Please provide your contact information for potential buyers.
                        </p>

                        {/* Contact Name */}
                        <div className="flex flex-col gap-2.5 w-full">
                            <label
                                className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                    }`}
                            >
                                Contact Name
                            </label>
                            <input
                                type="text"
                                value={contactName}
                                onChange={handleNameChange}
                                placeholder="Enter your full name"
                                className={`w-full px-4 py-3 rounded-lg border text-base leading-6 tracking-[-0.2px] transition-colors ${errors.contactName
                                        ? "border-red-500 focus:border-red-500"
                                        : isDark
                                            ? "bg-[#1C1C1E] border-[#636366] text-white placeholder:text-[#636366] focus:border-[#0A84FF]"
                                            : "bg-white border-[#B1B1B1] text-[#424242] placeholder:text-[#B1B1B1] focus:border-[#008CFF]"
                                    } outline-none`}
                            />
                            {errors.contactName && (
                                <span className="text-sm text-red-500">{errors.contactName}</span>
                            )}
                        </div>

                        {/* Contact Phone */}
                        <div className="flex flex-col gap-2.5 w-full">
                            <label
                                className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                    }`}
                            >
                                Contact Phone Number
                            </label>
                            <input
                                type="tel"
                                value={contactPhone}
                                onChange={handlePhoneChange}
                                placeholder="(123) 456-7890"
                                maxLength={14}
                                className={`w-full px-4 py-3 rounded-lg border text-base leading-6 tracking-[-0.2px] transition-colors ${errors.contactPhone
                                        ? "border-red-500 focus:border-red-500"
                                        : isDark
                                            ? "bg-[#1C1C1E] border-[#636366] text-white placeholder:text-[#636366] focus:border-[#0A84FF]"
                                            : "bg-white border-[#B1B1B1] text-[#424242] placeholder:text-[#B1B1B1] focus:border-[#008CFF]"
                                    } outline-none`}
                            />
                            {errors.contactPhone && (
                                <span className="text-sm text-red-500">{errors.contactPhone}</span>
                            )}
                        </div>

                        {/* Vehicle Location (ZIP Code) */}
                        <div className="flex flex-col gap-2.5 w-full">
                            <label
                                className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                    }`}
                            >
                                Vehicle Location (ZIP Code)
                            </label>
                            <input
                                type="text"
                                value={zipCode}
                                onChange={handleZipChange}
                                placeholder="12345"
                                maxLength={10}
                                className={`w-full px-4 py-3 rounded-lg border text-base leading-6 tracking-[-0.2px] transition-colors ${errors.zipCode
                                        ? "border-red-500 focus:border-red-500"
                                        : isDark
                                            ? "bg-[#1C1C1E] border-[#636366] text-white placeholder:text-[#636366] focus:border-[#0A84FF]"
                                            : "bg-white border-[#B1B1B1] text-[#424242] placeholder:text-[#B1B1B1] focus:border-[#008CFF]"
                                    } outline-none`}
                            />
                            {errors.zipCode && (
                                <span className="text-sm text-red-500">{errors.zipCode}</span>
                            )}
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-row justify-center items-start gap-6 w-full">
                        {!isFirstStep && (
                            <button
                                onClick={onBack}
                                className={`flex-1 flex justify-center items-center py-3 px-7 h-12 rounded-[30px] font-medium text-base leading-6 tracking-[-0.2px] transition-all ${isDark
                                        ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                        : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                                    }`}
                            >
                                Back
                            </button>
                        )}
                        <button
                            onClick={handleNext}
                            className={`flex-1 flex justify-center items-center py-3 px-7 h-12 rounded-[30px] font-medium text-base leading-6 text-center tracking-[-0.2px] text-white transition-all ${isDark
                                    ? "bg-[#0A84FF] hover:bg-[#0077DD]"
                                    : "bg-[#008CFF] hover:bg-[#0077DD]"
                                }`}
                        >
                            {isLastStep ? "Submit" : "Next"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
