// contexts/FastPassContext.tsx
"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface FastPassData {
    // Step 1: Terms acceptance
    termsAccepted: boolean;

    // Step 2: Buyer Details
    email: string;
    phoneNumber: string;

    // Step 3: Appointment Scheduling
    hopeToPurchase: 'yes' | 'no' | '';
    selectedDate: Date | null;
    selectedTime: string;

    // Step 3b: Payment Method (conditional)
    paymentMethod: 'cash' | 'finance' | '';

    // Step 3c: Preapproved Check (conditional)
    hasPreapprovedCheck: 'yes' | 'no' | '';

    // Add fields for other steps here later
}

const initialData: FastPassData = {
    termsAccepted: false,
    email: "",
    phoneNumber: "",
    hopeToPurchase: "",
    selectedDate: null,
    selectedTime: "",
    paymentMethod: "",
    hasPreapprovedCheck: "",
};

interface FastPassContextType {
    formData: FastPassData;
    updateFormData: (data: Partial<FastPassData>) => void;
    resetFormData: () => void;
    currentStep: number;
    setCurrentStep: (step: number) => void;
}


const FastPassContext = createContext<FastPassContextType | undefined>(undefined);

export function FastPassProvider({ children }: { children: ReactNode }) {
    const [formData, setFormData] = useState<FastPassData>(initialData);
    const [currentStep, setCurrentStep] = useState(1);

    const updateFormData = (data: Partial<FastPassData>) => {
        setFormData(prev => ({ ...prev, ...data }));
    };

    const resetFormData = () => {
        setFormData(initialData);
        setCurrentStep(1);
    };

    return (
        <FastPassContext.Provider
            value={{
                formData,
                updateFormData,
                resetFormData,
                currentStep,
                setCurrentStep,
            }}
        >
            {children}
        </FastPassContext.Provider>
    );
}

export function useFastPass() {
    const context = useContext(FastPassContext);
    if (!context) {
        throw new Error('useFastPass must be used within FastPassProvider');
    }
    return context;
}
