// components/FastPass/FastPassStep5.tsx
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

interface FastPassStep5Props {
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
    cosignerIdFile?: File | null;
    setCosignerIdFile?: React.Dispatch<React.SetStateAction<File | null>>;
}

export default function FastPassStep5({ isOpen, onClose, vehicleData, cosignerIdFile, setCosignerIdFile }: FastPassStep5Props) {
    const { formData, updateFormData, setCurrentStep } = useFastPass();

    const [hasCosigner, setHasCosigner] = useState<'yes' | 'no' | ''>(formData.hasCosigner || '');
    const [cosignerName, setCosignerName] = useState(formData.cosignerName || '');
    const [cosignerEmail, setCosignerEmail] = useState(formData.cosignerEmail || '');
    const [cosignerPhone, setCosignerPhone] = useState(formData.cosignerPhone || '');
    const [cosignerAddress, setCosignerAddress] = useState(formData.cosignerAddress || '');


    const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            // Only call setter if it's provided
            setCosignerIdFile?.(e.target.files[0]);
        }
    };

    const handleNext = () => {
        updateFormData({
            hasCosigner,
            cosignerName,
            cosignerEmail,
            cosignerPhone,
            cosignerAddress,
        });
        setCurrentStep(6);
    };

    const handleBack = () => {
        updateFormData({
            hasCosigner,
            cosignerName,
            cosignerEmail,
            cosignerPhone,
            cosignerAddress,
        });
        setCurrentStep(4);
    };

    const isFormValid = () => {
        if (hasCosigner === '') return false;
        if (hasCosigner === 'no') return true;
        // If yes, all fields must be filled
        return cosignerName !== '' && cosignerEmail !== '' && cosignerPhone !== '' && cosignerAddress !== '';
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose} modal={true}>
            <DialogContent className="max-w-[670px] p-0 gap-0 bg-white dark:bg-slate-900 border border-[#E2E2E2] dark:border-slate-700 max-h-[90vh] overflow-hidden flex flex-col">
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

                {/* Content - Scrollable */}
                <div className="px-8 flex flex-col gap-6 overflow-y-auto flex-1">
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

                    {/* Co-signer Question */}
                    <div className="flex flex-col gap-2 mb-5">
                        <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                            Are there any co-signers
                        </label>
                        <div className="flex items-center gap-6">
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="cosigner"
                                    checked={hasCosigner === 'yes'}
                                    onChange={() => setHasCosigner('yes')}
                                    className="sr-only"
                                />
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${hasCosigner === 'yes'
                                            ? "bg-[#008CFF]"
                                            : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                        }`}
                                >
                                    {hasCosigner === 'yes' && (
                                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                            <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                </span>
                                <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    Yes
                                </span>
                            </label>

                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="cosigner"
                                    checked={hasCosigner === 'no'}
                                    onChange={() => setHasCosigner('no')}
                                    className="sr-only"
                                />
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${hasCosigner === 'no'
                                            ? "bg-[#008CFF]"
                                            : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                        }`}
                                >
                                    {hasCosigner === 'no' && (
                                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                            <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                        </svg>
                                    )}
                                </span>
                                <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    No
                                </span>
                            </label>
                        </div>
                    </div>

                    {/* Co-signer Details - Only show if "Yes" */}
                    {hasCosigner === 'yes' && (
                        <>
                            {/* Name and Email Row */}
                            <div className="flex gap-6">
                                <div className="flex-1 flex flex-col gap-2.5">
                                    <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                        Cosigner name
                                    </label>
                                    <Input
                                        type="text"
                                        placeholder="Type here"
                                        value={cosignerName}
                                        onChange={(e) => setCosignerName(e.target.value)}
                                        className="h-[46px] bg-[#F9FAFB] dark:bg-slate-800 border-[#E2E2E2] dark:border-slate-600 rounded-md px-5 text-base"
                                    />
                                </div>

                                <div className="flex-1 flex flex-col gap-2.5">
                                    <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                        Email
                                    </label>
                                    <Input
                                        type="email"
                                        placeholder="Type here"
                                        value={cosignerEmail}
                                        onChange={(e) => setCosignerEmail(e.target.value)}
                                        className="h-[46px] bg-[#F9FAFB] dark:bg-slate-800 border-[#E2E2E2] dark:border-slate-600 rounded-md px-5 text-base"
                                    />
                                </div>
                            </div>

                            {/* Phone and Address Row */}
                            <div className="flex gap-6">
                                <div className="flex-1 flex flex-col gap-2.5">
                                    <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                        Phone number
                                    </label>
                                    <Input
                                        type="tel"
                                        placeholder="Type here"
                                        value={cosignerPhone}
                                        onChange={(e) => setCosignerPhone(e.target.value)}
                                        className="h-[46px] bg-[#F9FAFB] dark:bg-slate-800 border-[#E2E2E2] dark:border-slate-600 rounded-md px-5 text-base"
                                    />
                                </div>

                                <div className="flex-1 flex flex-col gap-2.5">
                                    <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                        Address
                                    </label>
                                    <Input
                                        type="text"
                                        placeholder="Type here"
                                        value={cosignerAddress}
                                        onChange={(e) => setCosignerAddress(e.target.value)}
                                        className="h-[46px] bg-[#F9FAFB] dark:bg-slate-800 border-[#E2E2E2] dark:border-slate-600 rounded-md px-5 text-base"
                                    />
                                </div>
                            </div>

                            {/* Cosigner ID Upload */}
                            <div className="flex flex-col gap-2 pb-6">
                                <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    Cosigners ID
                                </label>
                                <label className="w-full h-[117px] flex items-center justify-center border border-dashed border-[#E8E8E8] dark:border-slate-600 rounded-lg bg-white dark:bg-slate-900 cursor-pointer hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
                                    <input
                                        type="file"
                                        accept="image/*,.pdf"
                                        onChange={handleFileUpload}
                                        className="hidden"
                                    />
                                    <div className="flex items-center gap-4">
                                        <Upload className="w-6 h-6 text-[#B1B1B1] dark:text-slate-500" />
                                        <span className="text-base font-normal leading-6 tracking-[-0.2px] text-[#B1B1B1] dark:text-slate-500">
                                            {cosignerIdFile ? cosignerIdFile.name : 'Upload your license here'}
                                        </span>
                                    </div>
                                </label>
                            </div>
                        </>
                    )}

                    {/* Add padding if no cosigner */}
                    {/* {hasCosigner === 'no' && <div className="pb-6" />} */}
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
                        disabled={!isFormValid()}
                        className="flex-1 h-12 bg-[#008CFF] hover:bg-[#0077DD] text-white rounded-[30px] text-base font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
