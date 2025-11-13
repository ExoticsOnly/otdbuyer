// components/UploadPhoto.tsx
"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { VehicleFormData } from "@/app/(site)/sell-your-car/page";
import ProgressSidebar from "./ProgressSidebar";
import { X } from "lucide-react";

type Props = {
    formData: VehicleFormData;
    updateFormData: (data: Partial<VehicleFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    isFirstStep: boolean;
    isLastStep: boolean;
};

export default function UploadPhoto({
    formData,
    updateFormData,
    onBack,
    isLastStep,
}: Props) {
    const { theme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [photos, setPhotos] = useState<string[]>(formData.photos || []);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [zipCode, setZipCode] = useState(formData.zipCode || "");

    useEffect(() => {
        setMounted(true);
    }, []);

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    const vehicleInfo = {
        year: "2018",
        make: "Hyundai",
        model: "Elantra",
    };

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files) {
            const newPhotos = Array.from(files).map((file) =>
                URL.createObjectURL(file)
            );
            setPhotos([...photos, ...newPhotos]);
        }
    };

    const handleRemovePhoto = (indexToRemove: number) => {
        setPhotos(photos.filter((_, index) => index !== indexToRemove));
    };

    const handleSubmit = () => {
        updateFormData({ photos, zipCode });
        alert("Form submitted successfully!");
    };

    const handleEdit = () => {
        onBack();
    };

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="flex flex-row justify-center items-start p-8 gap-10 w-full min-w-[1171px] mx-auto bg-white dark:bg-[#070708] rounded-xl">
                {/* Progress Sidebar */}
                <ProgressSidebar currentStep={8} vehicleInfo={vehicleInfo} onEdit={handleEdit} />

                {/* Main Form */}
                <div
                    className={`flex flex-col items-start p-8 gap-10 flex-1 max-w-[680px] border rounded-xl ${isDark ? "border-[#424242] bg-[#191919]" : "border-[#E2E2E2] bg-white"
                        }`}
                >
                    <div className="flex flex-col items-start gap-4 w-full space-y-6">
                        {/* Heading */}
                        <h2
                            className={`font-bold text-[28px] leading-[40px] tracking-[-0.5px] ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            Upload Your Car Photo
                        </h2>

                        {/* Form Content */}
                        <div className="flex flex-col items-start gap-2.5 w-full">
                            {/* ZIP Code Label */}
                            <label
                                className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                    }`}
                            >
                                ZIP Code
                            </label>

                            {/* Upload Area */}
                            <div
                                className={`w-full h-[200px] flex flex-col justify-center items-center gap-2.5 px-4 rounded-lg border border-dashed cursor-pointer transition-colors ${isDark
                                        ? "bg-[#1C1C1E] border-[#636366] hover:border-[#8E8E93]"
                                        : "bg-white border-[#B1B1B1] hover:border-[#737373]"
                                    }`}
                                onClick={() => document.getElementById("file-upload")?.click()}
                            >
                                <input
                                    type="file"
                                    multiple
                                    accept="image/*"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                    id="file-upload"
                                />

                                {/* Cloud Upload Icon */}
                                <img src="/assets/sellCar/uploadCloud.svg" alt="Upload Icon" className="w-10 h-10 mt-10" />

                                <div className="flex flex-col items-center gap-0">
                                    <p
                                        className={`text-base leading-6 tracking-[-0.2px] ${isDark ? "text-[#8E8E93]" : "text-[#B1B1B1]"
                                            }`}
                                    >
                                        Upload Photo Here
                                    </p>
                                    <p
                                        className={`text-sm leading-5 tracking-[-0.1px] ${isDark ? "text-[#636366]" : "text-[#B1B1B1]"
                                            }`}
                                    >
                                        Max Size: 2MB
                                    </p>
                                </div>
                            </div>
                            {/* Preview uploaded photos */}
                            {/* Preview uploaded photos */}
                            {photos.length > 0 && (
                                <div className="grid grid-cols-3 gap-4 mt-4 w-full">
                                    {photos.map((photo, index) => (
                                        <div
                                            key={index}
                                            className="relative w-full h-24 rounded-lg"
                                        >
                                            <img
                                                src={photo}
                                                alt={`Upload ${index + 1}`}
                                                className="w-full h-full object-cover rounded-lg"
                                            />
                                            {/* Remove Button with Visible X Icon */}
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleRemovePhoto(index);
                                                }}
                                                className="absolute top-1 right-1 inline-flex items-center justify-center -p-1 z-20 transition-all
             bg-neutral-100 dark:bg-neutral-700 shadow-md border border-neutral-300 dark:border-neutral-600
             !w-7 !h-7 aspect-square !rounded-full shrink-0"
                                                style={{
                                                    width: 24,
                                                    height: 24,
                                                    minWidth: 24,
                                                    minHeight: 24,
                                                    borderRadius: '999px'
                                                }}
                                                aria-label="Remove photo"
                                            >
                                                <span className="text-black dark:text-white text-sm font-bold leading-none">×</span>
                                            </button>



                                        </div>
                                    ))}
                                </div>
                            )}



                        </div>
                    </div>

                    {/* Terms Checkbox */}
                    <div className="flex flex-row items-start gap-3 w-full">
                        <div className="relative w-6 h-6 flex-shrink-0 mt-0.5">
                            <input
                                type="checkbox"
                                checked={agreedToTerms}
                                onChange={(e) => setAgreedToTerms(e.target.checked)}
                                className="sr-only peer"
                                id="terms-checkbox"
                            />
                            <label
                                htmlFor="terms-checkbox"
                                className={`w-6 h-6 rounded-md border-2 flex items-center justify-center cursor-pointer transition-all ${agreedToTerms
                                        ? "bg-[#008CFF] border-[#008CFF]"
                                        : isDark
                                            ? "border-[#636366] bg-transparent"
                                            : "border-[#B1B1B1] bg-transparent"
                                    }`}
                            >
                                {agreedToTerms && (
                                    <svg
                                        width="12"
                                        height="12"
                                        viewBox="0 0 12 12"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M2 6L5 9L10 3"
                                            stroke="white"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                )}
                            </label>
                        </div>
                        <label
                            htmlFor="terms-checkbox"
                            className={`font-medium text-base leading-6 tracking-[-0.2px] cursor-pointer ${isDark ? "text-[#8E8E93]" : "text-[#737373]"
                                }`}
                        >
                            By proceeding, you agree to the platform's Terms of Service and Payment Terms, including the use of Stripe for payment processing.
                        </label>
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-row justify-center items-start gap-6 w-full">
                        <button
                            onClick={onBack}
                            className={`flex-1 flex justify-center items-center py-3 px-7 h-12 rounded-[30px] font-medium text-base leading-6 tracking-[-0.2px] transition-all ${isDark
                                    ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                    : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                                }`}
                        >
                            Back
                        </button>
                        <button
                            onClick={handleSubmit}
                            disabled={!agreedToTerms}
                            className={`flex-1 flex justify-center items-center py-3 px-7 h-12 rounded-[30px] font-medium text-base leading-6 text-center tracking-[-0.2px] text-white transition-all ${agreedToTerms
                                    ? isDark
                                        ? "bg-[#0A84FF] hover:bg-[#0077DD]"
                                        : "bg-[#008CFF] hover:bg-[#0077DD]"
                                    : isDark
                                        ? "bg-[#636366] cursor-not-allowed"
                                        : "bg-[#B1B1B1] cursor-not-allowed"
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
