// components/FastPass/PaymentMethod.tsx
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
import { X } from "lucide-react";
import { useFastPass } from "@/app/context/FastPassContext"; 
import Image from "next/image";

interface PaymentMethodProps {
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

export default function PaymentMethod({ isOpen, onClose, vehicleData }: PaymentMethodProps) {
    const { formData, updateFormData, setCurrentStep } = useFastPass();
    const [hopeToPurchase, setHopeToPurchase] = useState<'yes' | 'no' | ''>(formData.hopeToPurchase);
    const [paymentMethod, setPaymentMethod] = useState<'cash' | 'finance' | ''>(formData.paymentMethod);

    const handleNext = () => {
        updateFormData({
            hopeToPurchase,
            paymentMethod,
        });
        setCurrentStep(5); // Move to next step
    };

    const handleBack = () => {
        updateFormData({
            hopeToPurchase,
            paymentMethod,
        });
        setCurrentStep(3); // Go back to step 3
    };

    const isFormValid = hopeToPurchase !== '' && paymentMethod !== '';

    return (
        <Dialog open={isOpen} onOpenChange={onClose} modal={true}>
            <DialogContent className="max-w-[670px] p-0 gap-0 bg-white dark:bg-slate-900 border border-[#E2E2E2] dark:border-slate-700">
                {/* Header */}
                <DialogHeader className="px-8 pt-6 pb-4">
                    <div className="flex flex-row justify-between items-start gap-2">
                        <div className="flex flex-col items-start gap-0.5">
                            <DialogTitle className="text-[28px] font-bold leading-10 tracking-[-0.5px] text-[#2E2E2E] dark:text-slate-50">
                                Payment Method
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
                <div className="px-8 flex flex-col gap-6">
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

                    {/* Hope to Purchase Question */}
                    <div className="flex flex-col gap-2">
                        <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                            Do you hope to purchase during your appointment
                        </label>
                        <div className="flex items-center gap-6">
                            {/* Yes Radio */}
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="purchase"
                                    checked={hopeToPurchase === 'yes'}
                                    onChange={() => setHopeToPurchase('yes')}
                                    className="sr-only"
                                />
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${hopeToPurchase === 'yes'
                                            ? "bg-[#008CFF]"
                                            : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                        }`}
                                >
                                    {hopeToPurchase === 'yes' && (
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
                                </span>
                                <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    Yes
                                </span>
                            </label>

                            {/* No Radio */}
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="purchase"
                                    checked={hopeToPurchase === 'no'}
                                    onChange={() => setHopeToPurchase('no')}
                                    className="sr-only"
                                />
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${hopeToPurchase === 'no'
                                            ? "bg-[#008CFF]"
                                            : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                        }`}
                                >
                                    {hopeToPurchase === 'no' && (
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
                                </span>
                                <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    No just test drive and see
                                </span>
                            </label>
                        </div>
                    </div>

                    {/* Payment Method Question */}
                    <div className="flex flex-col gap-2 pb-6">
                        <label className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                            Do you plan to cash/check or Finance
                        </label>
                        <div className="flex items-center gap-6">
                            {/* Cash/Check Radio */}
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="payment"
                                    checked={paymentMethod === 'cash'}
                                    onChange={() => setPaymentMethod('cash')}
                                    className="sr-only"
                                />
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${paymentMethod === 'cash'
                                            ? "bg-[#008CFF]"
                                            : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                        }`}
                                >
                                    {paymentMethod === 'cash' && (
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
                                </span>
                                <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    Cash/Check
                                </span>
                            </label>

                            {/* Finance Radio */}
                            <label className="flex items-center gap-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="payment"
                                    checked={paymentMethod === 'finance'}
                                    onChange={() => setPaymentMethod('finance')}
                                    className="sr-only"
                                />
                                <span
                                    className={`w-6 h-6 rounded-full flex items-center justify-center transition-all shrink-0 ${paymentMethod === 'finance'
                                            ? "bg-[#008CFF]"
                                            : "border border-[#D1D5DB] bg-[#F7F7F7] dark:bg-slate-800 dark:border-slate-600"
                                        }`}
                                >
                                    {paymentMethod === 'finance' && (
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
                                </span>
                                <span className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    Finance
                                </span>
                            </label>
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
