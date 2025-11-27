// components/FastPass/FastPassStep6.tsx
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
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

interface FastPassStep6Props {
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
    listingId?: number;
    cosignerIdFile?: File | null;
    yourIdFile?: File | null;
}

export default function FastPassStep6({ isOpen, onClose, vehicleData, listingId, cosignerIdFile, yourIdFile }: FastPassStep6Props) {
    const { formData, updateFormData, setCurrentStep } = useFastPass();
    const [isSubmitting, setIsSubmitting] = useState(false);


    const [hasExistingInsurance, setHasExistingInsurance] = useState<'yes' | 'no' | ''>(
        formData.hasExistingInsurance || ''
    );
    const [insuranceCardFile, setInsuranceCardFile] = useState<File | null>(null);

    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setInsuranceCardFile(e.target.files[0]);
        }
    };

    const handleSubmit = async () => {
        if (isSubmitting) return;
        setIsSubmitting(true);

        try {
            updateFormData({
                hasExistingInsurance,
            });

            console.log("Format selected date and time", formData.selectedDate, formData.selectedTime);

            const fd = new FormData();
            fd.append("listingId", String(listingId));
            fd.append("yourName", formData.yourName);
            fd.append("yourEmail", formData.yourEmail);
            fd.append("yourPhone", formData.yourPhone);
            fd.append("yourAddress", formData.yourAddress);
            fd.append("hopeToPurchase", formData.hopeToPurchase);
            fd.append(
                "selectedDate",
                formData.selectedDate ? formData.selectedDate.toISOString().slice(0, 10) : ""
            );
            fd.append("selectedTime", formData.selectedTime);
            fd.append("paymentMethod", formData.paymentMethod);
            fd.append("hasPreapprovedCheck", formData.hasPreapprovedCheck);
            fd.append("hasCosigner", formData.hasCosigner);
            fd.append("cosignerName", formData.cosignerName);
            fd.append("cosignerEmail", formData.cosignerEmail);
            fd.append("cosignerPhone", formData.cosignerPhone);
            fd.append("cosignerAddress", formData.cosignerAddress);
            fd.append("hasExistingInsurance", formData.hasExistingInsurance);

            if (yourIdFile) fd.append("licenseFile", yourIdFile);
            if (cosignerIdFile) fd.append("cosignerIdFile", cosignerIdFile);
            if (insuranceCardFile) fd.append("insuranceCardFile", insuranceCardFile);

            const res = await fetch("/api/fast-pass", {
                method: "POST",
                body: fd,
            });

            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || "Failed to submit fast pass");
            }

            setCurrentStep(7);
        } catch (err) {
            console.error(err);
            // optional: toast here
        } finally {
            setIsSubmitting(false);
        }
    };

    const submitFastPass = async () => {
   

        // on success -> show FastPassStep8 / thank you
    };

    const handleBack = () => {
        updateFormData({
            hasExistingInsurance,
        });
        setCurrentStep(6);
    };

    const isFormValid = () => {
        if (hasExistingInsurance === '') return false;
        if (hasExistingInsurance === 'no') return true;
        // If yes, insurance card file should be uploaded
        return insuranceCardFile !== null;
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose} modal={true}>
            <DialogContent className="max-w-[670px] p-0 gap-0 bg-white dark:bg-slate-900 border border-[#E2E2E2] dark:border-slate-700">
                {/* Header */}
                <DialogHeader className="px-8 pt-6 pb-4">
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
                <div className="px-8 flex flex-col gap-6 pb-6">
                    {/* Divider */}
                    <div className="w-full h-px bg-[#E8E8E8] dark:bg-slate-700" />

                    {/* Vehicle Info */}
                    <div className="flex items-center gap-8">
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

                    {/* Insurance Question */}
                    <div className="flex flex-col gap-2">
                        <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                            Do you plan on adding this to your existing insurance policy
                        </label>
                        <div className="flex items-center gap-6">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="insurance"
                                    checked={hasExistingInsurance === 'yes'}
                                    onChange={() => setHasExistingInsurance('yes')}
                                    className="sr-only"
                                />
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${hasExistingInsurance === 'yes'
                                            ? "bg-[#008CFF]"
                                            : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                        }`}
                                >
                                    {hasExistingInsurance === 'yes' && (
                                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                            <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                </span>
                                <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    Yes
                                </span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer flex-1">
                                <input
                                    type="radio"
                                    name="insurance"
                                    checked={hasExistingInsurance === 'no'}
                                    onChange={() => setHasExistingInsurance('no')}
                                    className="sr-only"
                                />
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${hasExistingInsurance === 'no'
                                            ? "bg-[#008CFF]"
                                            : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                        }`}
                                >
                                    {hasExistingInsurance === 'no' && (
                                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                            <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                </span>
                                <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    No, I'll get insurance at purchase or via an affiliate company.
                                </span>
                            </label>
                        </div>
                    </div>

                    {/* Insurance Card Upload - Only show if "Yes" */}
                    {hasExistingInsurance === 'yes' && (
                        <div className="flex flex-col gap-2">
                            <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                Upload insurance card picture
                            </label>
                            <label className={`w-full h-[117px] flex items-center justify-center border rounded-lg cursor-pointer transition-colors ${insuranceCardFile
                                    ? 'border-[#008CFF] bg-blue-50 dark:bg-blue-950/20'
                                    : 'border-dashed border-[#E8E8E8] dark:border-slate-600 bg-white dark:bg-slate-900 hover:bg-gray-50 dark:hover:bg-slate-800'
                                }`}>
                                <input
                                    type="file"
                                    accept="image/*,.pdf"
                                    onChange={handleFileUpload}
                                    className="hidden"
                                />
                                <div className="flex items-center gap-4">
                                    <Upload className={`w-6 h-6 ${insuranceCardFile
                                            ? 'text-[#008CFF]'
                                            : 'text-[#B1B1B1] dark:text-slate-500'
                                        }`} />
                                    <span className={`text-base font-normal leading-6 tracking-[-0.2px] ${insuranceCardFile
                                            ? 'text-[#008CFF] font-medium'
                                            : 'text-[#B1B1B1] dark:text-slate-500'
                                        }`}>
                                        {insuranceCardFile ? insuranceCardFile.name : 'Upload your license here'}
                                    </span>
                                </div>
                            </label>
                        </div>
                    )}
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
                        onClick={handleSubmit}
                        disabled={!isFormValid() || isSubmitting}
                        className="flex-1 h-12 bg-[#008CFF] hover:bg-[#0077DD] text-white rounded-[30px] text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isSubmitting ? "In process..." : "Submit"}
                    </Button>

                </div>
            </DialogContent>
        </Dialog>
    );
}
