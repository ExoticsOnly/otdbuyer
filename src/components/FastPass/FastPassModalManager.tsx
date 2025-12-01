// components/FastPass/FastPassModalManager.tsx
"use client";

import { useState } from "react";
import { useFastPass } from "@/app/context/FastPassContext";
import TermsAndConditions from "./TermsAndConditions";
import BuyerDetails from "./BuyerDetails";
import SetAppointment from "./SetAppointment";
import PaymentMethod from "./PaymentMethod";
import FastPassStep4 from "./FastPassStep4";
import FastPassStep5 from "./FastPassStep5";
import FastPassStep6 from "./FastPassStep6";
import FastPassStep7 from "./FastPassStep7";
// Import other steps as we create them

interface FastPassModalManagerProps {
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
}


export default function FastPassModalManager({ isOpen, onClose, vehicleData, listingId }: FastPassModalManagerProps) {
    const { currentStep } = useFastPass();

    const [cosignerIdFile, setCosignerIdFile] = useState<File | null>(null);
    const [yourIdFile, setYourIdFile] = useState<File | null>(null);

    if (!isOpen) return null;

    return (
        <>
            {currentStep === 1 && <TermsAndConditions isOpen={isOpen} onClose={onClose} />}
            {currentStep === 2 && <BuyerDetails isOpen={isOpen} onClose={onClose} vehicleData={vehicleData} yourIdFile={yourIdFile} setYourIdFile={setYourIdFile} />}
            {currentStep === 3 && <SetAppointment isOpen={isOpen} onClose={onClose} vehicleData={vehicleData} />}
            {currentStep === 4 && <PaymentMethod isOpen={isOpen} onClose={onClose} vehicleData={vehicleData} />}
            {currentStep === 4 && <FastPassStep4 isOpen={isOpen} onClose={onClose} vehicleData={vehicleData} />}
            {currentStep === 5 && <FastPassStep5 isOpen={isOpen} onClose={onClose} vehicleData={vehicleData} cosignerIdFile={cosignerIdFile} setCosignerIdFile={setCosignerIdFile} />}
            {currentStep === 6 && <FastPassStep6 isOpen={isOpen} onClose={onClose} vehicleData={vehicleData} listingId={listingId} cosignerIdFile={cosignerIdFile} yourIdFile={yourIdFile} />}
            {currentStep === 7 && <FastPassStep7 isOpen={isOpen} onClose={onClose} />}
        </>
    );
}
