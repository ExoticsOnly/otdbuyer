// components/SellCar/SellerInformation.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { VehicleFormData } from "@/app/(site)/sell-your-car/page";
import ProgressSidebar from "./ProgressSidebar";

type Props = {
    formData: VehicleFormData;
    updateFormData: (data: Partial<VehicleFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    isFirstStep: boolean;
    isLastStep: boolean;
    isDealerFlow?: boolean;
};


const baseBtn =
    "flex justify-center items-center py-3 px-6 h-12 rounded-[30px] font-medium text-sm leading-5 tracking-[-0.2px] transition-colors";


const STORAGE_KEY = "vehicle_form_data";

export default function SellerInformation({
    formData,
    updateFormData,
    onNext,
    onBack,
    isFirstStep,
    isLastStep,
    isDealerFlow
}: Props) {
    const { theme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);

    const [contactName, setContactName] = useState(formData.contactName || "");
    const [contactPhone, setContactPhone] = useState(formData.contactPhone || "");
    const [contactEmail, setContactEmail] = useState(formData.contactEmail || "");
    const [zipCode, setZipCode] = useState(formData.zipCode || "");

    const [errors, setErrors] = useState({
        contactName: "",
        contactPhone: "",
        contactEmail: "",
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

    // Validation helpers
    const validateName = (name: string): string => {
        if (!name.trim()) return "Contact name is required";
        if (name.trim().length < 2) return "Name must be at least 2 characters";
        if (name.trim().length > 50) return "Name must not exceed 50 characters";
        return "";
    };

    const validatePhone = (phone: string): string => {
        if (!phone.trim()) return "Phone number is required";
        const phoneRegex =
            /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/;
        if (!phoneRegex.test(phone.replace(/\s/g, ""))) {
            return "Please enter a valid phone number";
        }
        return "";
    };

    const validateEmail = (email: string): string => {
        if (!email.trim()) return "Email is required";
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // common pattern[web:5][web:12]
        if (!emailRegex.test(email)) return "Please enter a valid email address";
        return "";
    };

    const validateZipCode = (zip: string): string => {
        if (!zip.trim()) return "ZIP code is required";
        const zipRegex = /^\d{5}(-\d{4})?$/;
        if (!zipRegex.test(zip)) {
            return "Please enter a valid ZIP code (12345 or 12345-6789)";
        }
        return "";
    };

    const handleNext = () => {
        const nameError = validateName(contactName);
        const phoneError = validatePhone(contactPhone);
        const emailError = validateEmail(contactEmail);
        const zipError = validateZipCode(zipCode);

        setErrors({
            contactName: nameError,
            contactPhone: phoneError,
            contactEmail: emailError,
            zipCode: zipError,
        });

        if (!nameError && !phoneError && !emailError && !zipError) {
            updateFormData({
                contactName,
                contactPhone,
                contactEmail,
                zipCode,
            });

            onNext();
        }
    };

    const formatPhoneNumber = (value: string) => {
        const phone = value.replace(/\D/g, "");
        if (phone.length <= 3) return phone;
        if (phone.length <= 6) return `(${phone.slice(0, 3)}) ${phone.slice(3)}`;
        return `(${phone.slice(0, 3)}) ${phone.slice(3, 6)}-${phone.slice(
            6,
            10
        )}`;
    };

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const formatted = formatPhoneNumber(e.target.value);
        setContactPhone(formatted);
        if (errors.contactPhone) {
            setErrors((prev) => ({ ...prev, contactPhone: "" }));
        }
    };

    const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setContactName(e.target.value);
        if (errors.contactName) {
            setErrors((prev) => ({ ...prev, contactName: "" }));
        }
    };

    const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setContactEmail(e.target.value);
        if (errors.contactEmail) {
            setErrors((prev) => ({ ...prev, contactEmail: "" }));
        }
    };

    const handleZipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setZipCode(e.target.value);
        if (errors.zipCode) {
            setErrors((prev) => ({ ...prev, zipCode: "" }));
        }
    };

    // UI helpers
    const labelClass = `font-medium text-sm leading-5 tracking-[-0.1px] ${isDark ? "text-[#737373]" : "text-[#9B9B9B]"
        }`;

    const baseInput =
        "w-full px-4 py-3 rounded-lg border text-sm leading-5 tracking-[-0.1px] outline-none transition-colors";

    const inputClass = (error?: string, filledLight = false) => {
        if (error) return `${baseInput} border-red-500 focus:border-red-500`;
        if (isDark)
            return `${baseInput} bg-[#1C1C1E] border-[#636366] text-white placeholder:text-[#636366] focus:border-[#0A84FF]`;
        // light mode – slight difference for “filled” look (name/email/phone in screenshot[image:1])
        if (filledLight)
            return `${baseInput} bg-[#F9FAFB] border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1] focus:border-[#008CFF]`;
        return `${baseInput} bg-white border-[#E2E2E2] text-[#424242] placeholder:text-[#B1B1B1] focus:border-[#008CFF]`;
    };

    return (
        <div className="min-h-screen flex items-start justify-center p-4">
            <div className="flex flex-row justify-center items-start p-8 gap-10 w-full max-w-5xl mx-auto bg-[#F5F7FA] dark:bg-[#070708]">
                <ProgressSidebar currentStep={7} vehicleInfo={vehicleInfo} />

                {/* Card */}
                <div className="flex flex-col flex-1">
                    <div className="bg-white dark:bg-[#191919] border border-[#E8E8E8] dark:border-[#424242] rounded-xl px-10 py-8">
                        <h2 className="font-bold text-2xl leading-7 tracking-[-0.3px] text-[#242424] dark:text-white mb-6">
                            Contact information
                        </h2>

                        {/* grid 2x2 */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Seller name */}
                            <div className="flex flex-col gap-1.5">
                                <label className={labelClass}>Seller name</label>
                                <input
                                    type="text"
                                    value={contactName}
                                    onChange={handleNameChange}
                                    placeholder="John Doe"
                                    className={inputClass(errors.contactName, true)}
                                />
                                {errors.contactName && (
                                    <span className="text-xs text-red-500">
                                        {errors.contactName}
                                    </span>
                                )}
                            </div>

                            {/* ZIP Code */}
                            <div className="flex flex-col gap-1.5">
                                <label className={labelClass}>ZIP Code</label>
                                <input
                                    type="text"
                                    value={zipCode}
                                    onChange={handleZipChange}
                                    placeholder="Enter ZIP Code"
                                    maxLength={10}
                                    className={inputClass(errors.zipCode)}
                                />
                                {errors.zipCode && (
                                    <span className="text-xs text-red-500">
                                        {errors.zipCode}
                                    </span>
                                )}
                            </div>

                            {/* Email */}
                            <div className="flex flex-col gap-1.5">
                                <label className={labelClass}>Email</label>
                                <input
                                    type="email"
                                    value={contactEmail}
                                    onChange={handleEmailChange}
                                    placeholder="john.do@company.com"
                                    className={inputClass(errors.contactEmail, true)}
                                />
                                {errors.contactEmail && (
                                    <span className="text-xs text-red-500">
                                        {errors.contactEmail}
                                    </span>
                                )}
                            </div>

                            {/* Phone Number */}
                            <div className="flex flex-col gap-1.5">
                                <label className={labelClass}>Phone Number</label>
                                <input
                                    type="tel"
                                    value={contactPhone}
                                    onChange={handlePhoneChange}
                                    placeholder="+1 4233 5663 1234"
                                    maxLength={18}
                                    className={inputClass(errors.contactPhone, true)}
                                />
                                {errors.contactPhone && (
                                    <span className="text-xs text-red-500">
                                        {errors.contactPhone}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-row justify-center items-start gap-4 w-full mt-5">
                        <button
                            onClick={onBack}
                            className={`${baseBtn} w-1/2 ${isDark
                                ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                                }`}
                        >
                            Back
                        </button>
                        <button
                            onClick={handleNext}
                            className={`${baseBtn} w-1/2 text-white ${isDark
                                    ? "bg-[#0A84FF] hover:bg-[#0077DD]"
                                    : "bg-[#008CFF] hover:bg-[#0077DD]"
                                }`}
                        >
                            Next
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}
