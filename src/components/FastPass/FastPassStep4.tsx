// components/FastPass/FastPassStep4.tsx
"use client";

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

interface FastPassStep4Props {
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
    priceData?: {
        listingPrice: number;
        taxes: number;
        registrationFees: number;
        dealerFees: number;
        outTheDoorPrice: number;
    };
}

export default function FastPassStep4({
    isOpen,
    onClose,
    vehicleData,
    priceData = {
        listingPrice: 20000,
        taxes: 2000,
        registrationFees: 1000,
        dealerFees: 1000,
        outTheDoorPrice: 24000,
    }
}: FastPassStep4Props) {
    const { setCurrentStep } = useFastPass();

    const handleNext = () => {
        setCurrentStep(5);
    };

    const handleBack = () => {
        setCurrentStep(3);
    };

    const formatCurrency = (amount: number) => {
        return `$${amount.toLocaleString()}`;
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

                    {/* Price Breakdown Section */}
                    <div className="flex flex-col gap-4 pb-6">
                        {/* Title */}
                        <h3 className="text-2xl font-medium leading-[30px] tracking-[-0.5px] text-[#424242] dark:text-slate-50">
                            OutTheDoor Price Breakdown
                        </h3>

                        {/* Description */}
                        <p className="text-base font-medium leading-6 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                            This is your out the door price please bring cash or certified casher check of this amount
                        </p>

                        {/* Price Items */}
                        <div className="flex flex-col gap-2">
                            {/* Listing Price */}
                            <div className="flex items-center justify-between px-4 py-2 bg-[#F4F4F5] dark:bg-slate-800 rounded">
                                <span className="text-lg font-bold leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-50">
                                    Listing Price
                                </span>
                                <span className="text-lg font-bold leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-50">
                                    {formatCurrency(priceData.listingPrice)}
                                </span>
                            </div>

                            {/* Taxes */}
                            <div className="flex items-center justify-between px-4 py-2 rounded">
                                <span className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    Taxes
                                </span>
                                <span className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    {formatCurrency(priceData.taxes)}
                                </span>
                            </div>

                            {/* Registration and Title Fees */}
                            <div className="flex items-center justify-between px-4 py-2 rounded">
                                <span className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    Registration and Title Fees
                                </span>
                                <span className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    {formatCurrency(priceData.registrationFees)}
                                </span>
                            </div>

                            {/* Dealer Fees */}
                            <div className="flex items-center justify-between px-4 py-2 rounded">
                                <span className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    Dealer Fees
                                </span>
                                <span className="text-lg font-normal leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-300">
                                    {formatCurrency(priceData.dealerFees)}
                                </span>
                            </div>

                            {/* OutTheDoor Price */}
                            <div className="flex items-center justify-between px-4 py-2 bg-[#F4F4F5] dark:bg-slate-800 rounded">
                                <span className="text-lg font-bold leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-50">
                                    OutTheDoor Price
                                </span>
                                <span className="text-lg font-bold leading-7 tracking-[-0.2px] text-[#424242] dark:text-slate-50">
                                    {formatCurrency(priceData.outTheDoorPrice)}
                                </span>
                            </div>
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
                        className="flex-1 h-12 bg-[#008CFF] hover:bg-[#0077DD] text-white rounded-[30px] text-base font-medium"
                    >
                        Next
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
