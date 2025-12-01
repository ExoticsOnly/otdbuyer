"use client";

import { useState, useEffect } from "react";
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
    currentProgressStep?: number;
};

export default function UploadPhoto({
    formData,
    updateFormData,
    onBack,
    isLastStep,
    onNext,
    isDealerFlow = false,
    currentProgressStep = 6,
}: Props) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const photos = formData.photos || [];

    useEffect(() => {
        setMounted(true);
    }, []);

    const isDark = mounted && resolvedTheme === "dark";

    const vehicleInfo = {
        year: formData.year || "2018",
        make: formData.make || "Hyundai",
        model: formData.model || "Elantra",
    };

    const fileToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result as string);
            reader.onerror = (error) => reject(error);
        });
    };

    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;
        try {
            const filesArray = Array.from(files);
            const base64Strings = await Promise.all(
                filesArray.map((file) => fileToBase64(file))
            );
            const updatedPhotos = [...photos, ...base64Strings];
            updateFormData({ photos: updatedPhotos });
        } catch (error) {
            console.error("Error converting files to base64:", error);
        }
    };

    const handleRemovePhoto = (indexToRemove: number) => {
        const updatedPhotos = photos.filter((_, index) => index !== indexToRemove);
        updateFormData({ photos: updatedPhotos });
    };

    const handleSubmit = () => {
        onNext();
    };

    const baseBtn = "flex-1 flex justify-center items-center py-2 px-5 h-9 rounded-full font-medium text-sm transition-all";

    return (
        <div className="min-h-screen flex items-start justify-center p-4">
            <div className="flex flex-row justify-start items-start p-5 gap-6 w-full bg-white dark:bg-[#070708] rounded-xl max-w-[1400px]">
                {/* Progress Sidebar */}
                <div className="w-[250px] flex-shrink-0">
                    <ProgressSidebar
                        currentStep={currentProgressStep}
                        vehicleInfo={vehicleInfo}
                        onEdit={onBack}
                        isDealerFlow={isDealerFlow}
                    />
                </div>

                {/* Main Form */}
                <div
                    className={`flex flex-col items-start p-6 gap-6 flex-1 min-w-[600px] border rounded-xl ${isDark ? "border-[#424242] bg-[#191919]" : "border-[#E2E2E2] bg-white"
                        }`}
                >
                    {/* Heading */}
                    <h2
                        className={`font-bold text-xl leading-7 tracking-tight ${isDark ? "text-white" : "text-[#424242]"
                            }`}
                    >
                        Upload Your Car Photo
                    </h2>

                    {/* Upload Area - Takes available space */}
                    <div className="flex flex-col items-start gap-4 w-full flex-1">
                        <div
                            className={`w-full flex-1 min-h-[280px] flex flex-col justify-center items-center gap-2 px-4 rounded-lg border border-dashed cursor-pointer transition-colors ${isDark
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
                            <img
                                src="/assets/sellCar/uploadCloud.svg"
                                alt="Upload Icon"
                                className="w-12 h-12"
                            />
                            <div className="flex flex-col items-center">
                                <p
                                    className={`text-sm leading-5 tracking-tight ${isDark ? "text-[#8E8E93]" : "text-[#B1B1B1]"
                                        }`}
                                >
                                    Upload Photo Here
                                </p>
                                <p
                                    className={`text-sm leading-4 tracking-tight ${isDark ? "text-[#636366]" : "text-[#B1B1B1]"
                                        }`}
                                >
                                    Max Size: 2MB
                                </p>
                            </div>
                        </div>

                        {/* Preview uploaded photos */}
                        {photos.length > 0 && (
                            <div className="grid grid-cols-4 gap-3 w-full">
                                {photos.map((base64String, index) => (
                                    <div
                                        key={index}
                                        className="relative w-full h-20 rounded-lg"
                                    >
                                        <img
                                            src={base64String}
                                            alt={`Upload ${index + 1}`}
                                            className="w-full h-full object-cover rounded-lg"
                                        />
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleRemovePhoto(index);
                                            }}
                                            className="absolute top-1 right-1 inline-flex items-center justify-center z-20 transition-all bg-neutral-100 dark:bg-neutral-700 shadow-md border border-neutral-300 dark:border-neutral-600 w-5 h-5 rounded-full shrink-0"
                                            aria-label="Remove photo"
                                        >
                                            <span className="text-black dark:text-white text-xs font-bold leading-none">
                                                ×
                                            </span>
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-row justify-center items-start gap-4 w-full">
                        <button
                            onClick={onBack}
                            className={`${baseBtn} ${isDark
                                ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                                }`}
                        >
                            Back
                        </button>
                        <button
                            onClick={handleSubmit}
                            className={`${baseBtn} text-white ${isDark
                                ? "bg-[#0A84FF] hover:bg-[#0077DD]"
                                : "bg-[#008CFF] hover:bg-[#0077DD]"
                                }`}
                        >
                            {isDealerFlow ? "Next" : isLastStep ? "Submit" : "Next"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
