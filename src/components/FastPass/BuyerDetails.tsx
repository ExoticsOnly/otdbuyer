// components/FastPass/BuyerDetails.tsx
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
import { X } from "lucide-react";
import { useFastPass } from "@/app/context/FastPassContext"; 
import Image from "next/image";

interface BuyerDetailsProps {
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
}

export default function BuyerDetails({ isOpen, onClose, vehicleData }: BuyerDetailsProps) {
    const { formData, updateFormData, setCurrentStep } = useFastPass();
    const [email, setEmail] = useState(formData.email);
    const [phoneNumber, setPhoneNumber] = useState(formData.phoneNumber);

    const handleNext = () => {
        updateFormData({
            email,
            phoneNumber
        });
        setCurrentStep(3); // Move to next step
    };

    const handleBack = () => {
        updateFormData({
            email,
            phoneNumber
        });
        setCurrentStep(1); // Go back to step 1
    };

    const isFormValid = email.trim() !== "" && phoneNumber.trim() !== "";

    return (
        <Dialog open={isOpen} onOpenChange={onClose} modal={true}>
            <DialogContent className="max-w-[670px] p-0 gap-0 bg-white dark:bg-slate-900 border border-[#E2E2E2] dark:border-slate-700">
                {/* Header */}
                <DialogHeader className="px-8 pt-6 pb-0">
                    <div className="flex flex-row justify-between items-start gap-2">
                        <div className="flex flex-col items-start gap-0.5">
                            <DialogTitle className="text-[28px] font-bold leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-slate-50">
                                Fast Pass
                            </DialogTitle>
                            <DialogDescription className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#2E2E2E] dark:text-slate-400 opacity-80">
                                Lorem Ipsme
                            </DialogDescription>
                        </div>
                        <button
                            onClick={onClose}
                            className="w-6 h-6 flex items-center justify-center hover:opacity-70 transition-opacity"
                        >
                            <X className="w-6 h-6 text-[#1C274C] dark:text-slate-400" />
                        </button>
                    </div>
                </DialogHeader>

                {/* Content */}
                <div className="px-8 py-10 flex flex-col gap-10">
                    {/* Divider */}
                    <div className="w-full h-px bg-[#E8E8E8] dark:bg-slate-700" />

                    {/* Vehicle Info */}
                    <div className="flex items-center gap-8">
                        {/* Vehicle Image */}
                        <div className="w-[216px] h-[99px] bg-white dark:bg-slate-800 rounded-lg flex items-center justify-center overflow-hidden">
                            {vehicleData?.image ? (
                                <Image
                                    src={vehicleData.image}
                                    alt={`${vehicleData.year} ${vehicleData.make} ${vehicleData.model}`}
                                    width={216}
                                    height={82}
                                    className="object-contain"
                                />
                            ) : (
                                <div className="w-full h-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center">
                                    <span className="text-slate-400 text-sm">No image</span>
                                </div>
                            )}
                        </div>

                        {/* Vehicle Details */}
                        <div className="flex-1 flex flex-col gap-0.5">
                            <h3 className="text-2xl font-medium leading-[30px] tracking-[-0.5px] text-[#424242] dark:text-slate-50">
                                {vehicleData?.year} {vehicleData?.make} {vehicleData?.model}
                            </h3>
                            {vehicleData?.trim && (
                                <p className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-400">
                                    {vehicleData.trim}
                                </p>
                            )}
                            {vehicleData?.engine && (
                                <p className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-400">
                                    {vehicleData.engine}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Divider */}
                    <div className="w-full h-px bg-[#E8E8E8] dark:bg-slate-700" />

                    {/* Form Fields */}
                    <div className="flex gap-6">
                        {/* Email Input */}
                        <div className="flex-1 flex flex-col gap-2.5">
                            <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                Email
                            </label>
                            <Input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Type here"
                                className="h-[46px] px-5 py-3 bg-[#F9FAFB] dark:bg-slate-800 border border-[#E2E2E2] dark:border-slate-700 rounded-md text-base leading-6 tracking-[-0.2px] text-[#737373] dark:text-slate-300 placeholder:text-[#737373] dark:placeholder:text-slate-500 focus-visible:ring-[#008CFF] focus-visible:ring-offset-0"
                            />
                        </div>

                        {/* Phone Number Input */}
                        <div className="flex-1 flex flex-col gap-2.5">
                            <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                Phone number
                            </label>
                            <Input
                                type="tel"
                                value={phoneNumber}
                                onChange={(e) => setPhoneNumber(e.target.value)}
                                placeholder="Type here"
                                className="h-[46px] px-5 py-3 bg-[#F9FAFB] dark:bg-slate-800 border border-[#E2E2E2] dark:border-slate-700 rounded-md text-base leading-6 tracking-[-0.2px] text-[#737373] dark:text-slate-300 placeholder:text-[#737373] dark:placeholder:text-slate-500 focus-visible:ring-[#008CFF] focus-visible:ring-offset-0"
                            />
                        </div>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="px-8 pb-8 flex gap-6">
                    <Button
                        onClick={handleBack}
                        variant="outline"
                        className="flex-1 h-12 bg-white dark:bg-slate-800 border border-[#008CFF] dark:border-blue-500 text-[#008CFF] dark:text-blue-400 rounded-[30px] text-base font-medium hover:bg-[#008CFF]/5 dark:hover:bg-blue-500/10"
                    >
                        Back
                    </Button>
                    <Button
                        onClick={handleNext}
                        disabled={!isFormValid}
                        className="flex-1 h-12 bg-[#008CFF] hover:bg-[#0077DD] text-white rounded-[30px] text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
