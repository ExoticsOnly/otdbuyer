// app/(site)/dealer/listings/add/page.tsx
"use client";

import VehicleEntry from "@/components/SellCar/VehicleEntry";
import VinDecodedPreview from "@/components/SellCar/VinDecodedPreview";
import VehicleDetails from "@/components/SellCar/VehicleDetails";
import UploadPhoto from "@/components/SellCar/UploadPhoto";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import VehicleColorOptions from "@/components/SellCar/VehicleColorOptions";
import VehicleHistory from "@/components/SellCar/VehicleHistory";
import VehicleCondition from "@/components/SellCar/VehicleCondition";
import AdditionalInformation from "@/components/SellCar/AdditionalInformation";
import OutTheDoorPrice from "@/components/SellCar/OutTheDoorPrice";

// app/(site)/dealer/listings/add/page.tsx
export type VehicleFormData = {
    vin?: string;
    trim?: string;
    style?: string;
    engine?: string;
    mileage?: string;
    licensePlate?: string;
    make?: string;
    model?: string;
    year?: string;
    transmission?: string;
    driveType?: string;
    doors?: string;
    plantCity?: string;
    plantCountry?: string;
    steering?: string;
    photos?: string[];
    vinDecodedRaw?: any[];
    exteriorColor?: string;
    interiorColor?: string;
    packageOptions?: string[];
    titleType?: string;
    ownershipType?: string;
    hasAccident?: boolean;
    numberOfKeys?: string;
    tiresLastReplaced?: string;
    listingPrice?: number; 
    otdPrice?: number; 
    mpg?: string;               // keep string in form; parse on server
    condition?: "New" | "Used";
};


const STORAGE_KEY = "dealer_vehicle_form_data";

const STEPS = [
    { id: 1, name: "vehicle-entry", component: VehicleEntry, progressStep: 1 },
    { id: 2, name: "vin-preview", component: VinDecodedPreview, progressStep: 1 },
    { id: 3, name: "vehicle-details", component: VehicleDetails, progressStep: 1 },
    { id: 4, name: "color-options", component: VehicleColorOptions, progressStep: 2 },
    { id: 5, name: "vehicle-history", component: VehicleHistory, progressStep: 3 },
    { id: 6, name: "vehicle-condition", component: VehicleCondition, progressStep: 4 },
    { id: 7, name: "additional-info", component: AdditionalInformation, progressStep: 5 },
    { id: 8, name: "upload-photos", component: UploadPhoto, progressStep: 6 },
    { id: 9, name: "out-the-door-price", component: OutTheDoorPrice, progressStep: 7 }, 
];

export default function DealerAddListingPage() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [formData, setFormData] = useState<VehicleFormData>({});
    const [isLoading, setIsLoading] = useState(true);

    const fileStorageRef = useRef<File[]>([]);

    const currentStepParam = searchParams.get("step");
    const currentStep = currentStepParam ? parseInt(currentStepParam) : 1;

    

    useEffect(() => {
        const savedData = sessionStorage.getItem(STORAGE_KEY);
        if (savedData) {
            try {
                setFormData(JSON.parse(savedData));
            } catch (error) {
                console.error("Failed to parse saved form data:", error);
            }
        }
        setIsLoading(false);
    }, []);

    useEffect(() => {
        if (!isLoading) {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
        }
    }, [formData, isLoading]);

    const updateFormData = (data: Partial<VehicleFormData>) => {
        setFormData((prev) => ({ ...prev, ...data }));
    };

    const updateFiles = (files: File[]) => {
        fileStorageRef.current = files;
    };

    const goToStep = (step: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("step", step.toString());
        router.push(`${pathname}?${params.toString()}`);
    };

    const handleNext = () => {
        if (currentStep < STEPS.length) {
            goToStep(currentStep + 1);
        }
    };

    const handleBack = () => {
        if (currentStep > 1) {
            goToStep(currentStep - 1);
        }
    };

    const CurrentStepComponent = STEPS[currentStep - 1]?.component;
    const currentProgressStep = STEPS[currentStep - 1]?.progressStep || 1;

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-lg text-foreground">Loading...</div>
            </div>
        );
    }

    if (!CurrentStepComponent) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-lg text-foreground">Invalid step</div>
            </div>
        );
    }

    const componentProps: any = {
        formData,
        updateFormData,
        onNext: handleNext,
        onBack: handleBack,
        isFirstStep: currentStep === 1,
        isLastStep: currentStep === STEPS.length,
        isDealerFlow: true,
        currentProgressStep,
    };

    if (currentStep === 8) {
        componentProps.photoFiles = fileStorageRef.current;
        componentProps.updateFiles = updateFiles;
    }

    return (
        <div className="max-w-max mx-auto my-20">
            <CurrentStepComponent {...componentProps} />
        </div>
    );
}
