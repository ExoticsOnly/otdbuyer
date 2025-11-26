"use client";

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface FastPassData {
    // Step 1
    termsAccepted: boolean;

    // Step 2
    email: string;
    phoneNumber: string;

    // Step 3
    hopeToPurchase: 'yes' | 'no' | '';
    selectedDate: Date | null;
    selectedTime: string;
    paymentMethod: 'cash' | 'finance' | '';
    hasPreapprovedCheck: 'yes' | 'no' | '';

    // Step 5: Co-signer
    hasCosigner: 'yes' | 'no' | '';
    cosignerName: string;
    cosignerEmail: string;
    cosignerPhone: string;
    cosignerAddress: string;

    // Step 6: Your Info
    yourName: string;
    yourEmail: string;
    yourPhone: string;
    yourAddress: string;

    // Step 7: Insurance
    hasExistingInsurance: 'yes' | 'no' | '';
}

const initialData: FastPassData = {
    termsAccepted: false,
    email: '',
    phoneNumber: '',
    hopeToPurchase: '',
    selectedDate: null,
    selectedTime: '',
    paymentMethod: '',
    hasPreapprovedCheck: '',
    hasCosigner: '',
    cosignerName: '',
    cosignerEmail: '',
    cosignerPhone: '',
    cosignerAddress: '',
    yourName: '',
    yourEmail: '',
    yourPhone: '',
    yourAddress: '',
    hasExistingInsurance: '',
};

interface FastPassContextType {
    formData: FastPassData;
    updateFormData: (data: Partial<FastPassData>) => void;
    resetForm: () => void;
    currentStep: number;
    setCurrentStep: (step: number) => void;
}

const FastPassContext = createContext<FastPassContextType | undefined>(undefined);

export function FastPassProvider({ children }: { children: ReactNode }) {
    const [formData, setFormData] = useState<FastPassData>(initialData);
    const [currentStep, setCurrentStep] = useState(1);

    const updateFormData = (data: Partial<FastPassData>) => {
        setFormData((prev) => ({ ...prev, ...data }));
    };

    // Unified reset function for flow & state
    const resetForm = () => {
        setFormData(initialData);
        setCurrentStep(1);
    };

    return (
        <FastPassContext.Provider
            value={{
                formData,
                updateFormData,
                resetForm,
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
