// components/FastPass/FastPassModalManager.tsx
"use client";

import { useFastPass } from "@/app/context/FastPassContext";
import TermsAndConditions from "./TermsAndConditions";
import BuyerDetails from "./BuyerDetails";
import SetAppointment from "./SetAppointment";
import PaymentMethod from "./PaymentMethod";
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
}


export default function FastPassModalManager({ isOpen, onClose, vehicleData }: FastPassModalManagerProps) {
    const { currentStep } = useFastPass();

    if (!isOpen) return null;

    return (
        <>
            {currentStep === 1 && <TermsAndConditions isOpen={isOpen} onClose={onClose} />}
            {currentStep === 2 && <BuyerDetails isOpen={isOpen} onClose={onClose} vehicleData={vehicleData} />}
            {currentStep === 3 && <SetAppointment isOpen={isOpen} onClose={onClose} vehicleData={vehicleData} />}
            {currentStep === 4 && <PaymentMethod isOpen={isOpen} onClose={onClose} vehicleData={vehicleData} />}
            {/* {currentStep === 2 && <FastPassStep2 isOpen={isOpen} onClose={onClose} />} */}
            {/* {currentStep === 3 && <FastPassStep3 isOpen={isOpen} onClose={onClose} />} */}
            {/* Add other steps here */}
        </>
    );
}
