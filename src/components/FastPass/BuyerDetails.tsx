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

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setYourIdFile(e.target.files[0]);
    }
  };

  const handleNext = () => {
    updateFormData({
      email,
      phoneNumber,
      yourName,
      yourEmail: email,
      yourPhone: phoneNumber,
      yourAddress,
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

  const isFormValid = () =>
    email.trim() !== "" &&
    phoneNumber.trim() !== "" &&
    yourName.trim() !== "" &&
    yourAddress.trim() !== "";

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
          // Fit viewport on mobile
          "w-[95vw] sm:w-full max-w-[670px]",
          // Keep modal inside screen and scroll content inside
          "max-h-[90dvh] overflow-hidden",
          // Prevent accidental horizontal scroll from inner flex rows
          "overflow-x-hidden",
          // Layout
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
              {/* <DialogDescription className="text-base sm:text-lg font-normal leading-7 tracking-[-0.2px] text-[#2E2E2E] dark:text-[#B1B1B1] opacity-80">
                Lorem Ipsme
              </DialogDescription> */}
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

          {/* Vehicle Info (stack on mobile) */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-8 min-w-0">
            <div className="w-full sm:w-[216px] h-[99px] bg-white dark:bg-[#1F1F1F] rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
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

          {/* Inputs: stack on mobile */}
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 min-w-0">
            <div className="flex-1 flex flex-col gap-2.5 min-w-0">
              <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Your name
              </label>
              <Input
                type="text"
                placeholder="Type here"
                value={yourName}
                onChange={(e) => setYourName(e.target.value)}
                className="h-[46px] bg-[#F9FAFB] dark:bg-[#1F1F1F] border-[#E2E2E2] dark:border-[#4B4B4B] rounded-md px-5 text-base dark:text-[#FFFFFF] dark:placeholder:text-[#7A7A7A]"
              />
            </div>

            <div className="flex-1 flex flex-col gap-2.5 min-w-0">
              <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Email
              </label>
              <Input
                type="email"
                placeholder="Type here"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-[46px] bg-[#F9FAFB] dark:bg-[#1F1F1F] border-[#E2E2E2] dark:border-[#4B4B4B] rounded-md px-5 text-base dark:text-[#FFFFFF] dark:placeholder:text-[#7A7A7A]"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 min-w-0">
            <div className="flex-1 flex flex-col gap-2.5 min-w-0">
              <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Phone number
              </label>
              <Input
                type="tel"
                placeholder="Type here"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="h-[46px] bg-[#F9FAFB] dark:bg-[#1F1F1F] border-[#E2E2E2] dark:border-[#4B4B4B] rounded-md px-5 text-base dark:text-[#FFFFFF] dark:placeholder:text-[#7A7A7A]"
              />
            </div>

            <div className="flex-1 flex flex-col gap-2.5 min-w-0">
              <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
                Address
              </label>
              <Input
                type="text"
                placeholder="Type here"
                value={yourAddress}
                onChange={(e) => setYourAddress(e.target.value)}
                className="h-[46px] bg-[#F9FAFB] dark:bg-[#1F1F1F] border-[#E2E2E2] dark:border-[#4B4B4B] rounded-md px-5 text-base dark:text-[#FFFFFF] dark:placeholder:text-[#7A7A7A]"
              />
            </div>
          </div>

          {/* Your ID Upload */}
          <div className="flex flex-col gap-2 pb-6 min-w-0">
            <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-[#D1D1D1]">
              Your ID
            </label>

            <label className="w-full min-h-[117px] flex items-center justify-center border border-dashed border-[#E8E8E8] dark:border-[#4B4B4B] rounded-lg bg-white dark:bg-[#282828] cursor-pointer hover:bg-gray-50 dark:hover:bg-[#1F1F1F] transition-colors px-4">
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                className="hidden"
              />

              <div className="flex items-center gap-4 min-w-0">
                <Upload className="w-6 h-6 text-[#B1B1B1] dark:text-[#7A7A7A] flex-shrink-0" />
                <span className="text-base font-normal leading-6 tracking-[-0.2px] text-[#B1B1B1] dark:text-[#7A7A7A] break-words">
                  {yourIdFile ? yourIdFile.name : "Upload your license here"}
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Footer Buttons (wrap on mobile) */}
        <div className="px-4 sm:px-8 pb-8 flex flex-col sm:flex-row gap-3 sm:gap-6">
          <Button
            onClick={handleNext}
            type="button"
            disabled={!isFormValid()}
            className="w-full sm:flex-1 h-12 order-1 sm:order-none bg-[#008CFF] hover:bg-[#0077DD] text-white rounded-[30px] text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </Button>

          <Button
            onClick={handleBack}
            type="button"
            variant="outline"
            className="w-full sm:flex-1 h-12 order-2 sm:order-none bg-white dark:bg-[#1F1F1F] border border-[#008CFF] dark:border-[#008CFF] text-[#008CFF] dark:text-[#008CFF] rounded-[30px] text-base font-medium hover:bg-[#008CFF]/5 dark:hover:bg-[#008CFF]/10"
          >
            Back
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
