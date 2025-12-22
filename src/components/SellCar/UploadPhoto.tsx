"use client";

import React, { useState, useEffect, useMemo } from "react";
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

  const vehicleInfo = useMemo(
    () => ({
      year: formData.year || "2018",
      make: formData.make || "Hyundai",
      model: formData.model || "Elantra",
    }),
    [formData.year, formData.make, formData.model]
  );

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
      const base64Strings = await Promise.all(filesArray.map((file) => fileToBase64(file)));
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
    // Validate that at least one photo has been uploaded
    if (photos.length === 0) {
      alert("Please upload at least one photo before proceeding.");
      return;
    }
    onNext();
  };

  const baseBtn =
    "w-full sm:w-auto flex-1 flex justify-center items-center py-2 px-5 h-9 rounded-full font-medium text-sm transition-all";

  // Check if photos are uploaded to enable/disable the Next button
  const canProceed = photos.length > 0;

  return (
    <div className="min-h-dvh flex items-start justify-center px-4 py-4 sm:p-5 w-full min-w-[50vw]">
      <div className="flex w-full flex-col lg:flex-row justify-start items-start p-4 sm:p-5 gap-4 sm:gap-6 bg-white dark:bg-[#070708] rounded-xl max-w-[1400px]">
        {/* Progress Sidebar: top on mobile, left on desktop */}
        <div className="w-full lg:w-[250px] flex-shrink-0 order-1 lg:order-none">
          <ProgressSidebar
            currentStep={currentProgressStep}
            vehicleInfo={vehicleInfo}
            onEdit={onBack}
            isDealerFlow={isDealerFlow}
          />
        </div>

        {/* Main Form */}
        <div
          className={`flex flex-col items-start p-4 sm:p-6 gap-6 flex-1 w-full min-w-0 border rounded-xl order-2 lg:order-none ${
            isDark ? "border-[#424242] bg-background" : "border-[#E2E2E2] bg-white"
          }`}
        >
          {/* Heading */}
          <h2
            className={`font-bold text-xl leading-7 tracking-tight ${
              isDark ? "text-white" : "text-[#424242]"
            }`}
          >
            Upload Your Car Photo
          </h2>

          {/* Upload Area */}
          <div className="flex flex-col items-start gap-4 w-full flex-1">
            <div
              className={`w-full flex-1 min-h-[220px] sm:min-h-[280px] flex flex-col justify-center items-center gap-2 px-4 rounded-lg border border-dashed cursor-pointer transition-colors ${
                isDark
                  ? "bg-[#1C1C1E] border-[#636366] hover:border-[#8E8E93]"
                  : "bg-white border-[#B1B1B1] hover:border-[#737373]"
              }`}
              onClick={() => document.getElementById("file-upload")?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  document.getElementById("file-upload")?.click();
                }
              }}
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
                className="w-10 h-10 sm:w-12 sm:h-12"
              />

              <div className="flex flex-col items-center">
                <p
                  className={`text-sm leading-5 tracking-tight ${
                    isDark ? "text-[#8E8E93]" : "text-[#B1B1B1]"
                  }`}
                >
                  Upload Photo Here
                </p>
                <p
                  className={`text-sm leading-4 tracking-tight ${
                    isDark ? "text-[#636366]" : "text-[#B1B1B1]"
                  }`}
                >
                  Max Size: 2MB
                </p>
              </div>
            </div>

            {/* Preview uploaded photos */}
            {photos.length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 w-full">
                {photos.map((base64String, index) => (
                  <div key={index} className="relative w-full h-20 sm:h-24 rounded-lg">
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
                      className="absolute top-1 right-1 inline-flex items-center justify-center z-20 transition-all bg-neutral-100 dark:bg-neutral-700 shadow-md border border-neutral-300 dark:border-neutral-600 w-6 h-6 sm:w-5 sm:h-5 rounded-full shrink-0"
                      aria-label="Remove photo"
                      type="button"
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

          {/* Buttons: Next/Submit above Back on small screens */}
         <div className="flex flex-col-reverse sm:flex-row justify-center items-stretch sm:items-start gap-3 sm:gap-4 w-full">
             <button
              onClick={onBack}
              className={`${baseBtn}${
                isDark
                  ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                  : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
              }`}
              type="button"
            >
              Back
            </button>
            <button
              onClick={handleSubmit}
              disabled={!canProceed}
              className={`${baseBtn} text-white ${
                canProceed
                  ? isDark
                    ? "bg-[#0A84FF] hover:bg-[#0077DD]"
                    : "bg-[#008CFF] hover:bg-[#0077DD]"
                  : "bg-gray-400 dark:bg-gray-600 cursor-not-allowed opacity-50"
              }`}
              type="button"
            >
              {isDealerFlow ? "Next" : isLastStep ? "Submit" : "Next"}
            </button>

         
          </div>
        </div>
      </div>
    </div>
  );
}
