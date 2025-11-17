"use client";

import AdditionalInformation from "@/components/SellCar/AdditionalInformation";
import ChooseListingType from "@/components/SellCar/ChooseListingType";
import PaymentSuccess from "@/components/SellCar/PaymentSuccess";
import PricingPayment from "@/components/SellCar/PricingPayment";
import SellerInformation from "@/components/SellCar/SellerInformation";
import UploadPhoto from "@/components/SellCar/UploadPhoto";
import VehicleColorOptions from "@/components/SellCar/VehicleColorOptions";
import VehicleCondition from "@/components/SellCar/VehicleCondition";
import VehicleDetails from "@/components/SellCar/VehicleDetails";
import VehicleEntry from "@/components/SellCar/VehicleEntry";
import VehicleHistory from "@/components/SellCar/VehicleHistory";
import VinDecodedPreview from "@/components/SellCar/VinDecodedPreview";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useEffect, useState, useRef } from "react";

// Define the form data type
export type VehicleFormData = {
    // Step 1: Listing Type
    listingType?: "instant_offer" | "list_for_sale";

    // Step 2: Vehicle Entry
    vin?: string;
    zipCode?: string;

    // Step 3: Vehicle Details
    trim?: string;
    style?: string;
    engine?: string;
    mileage?: string;

    licensePlate?: string;
    licenseState?: string;

    // Step 4: Color & Options
    exteriorColor?: string;
    interiorColor?: string;
    packageOptions?: string[];

    // Step 5: Vehicle History
    titleType?: string;
    isOwnedOutright?: boolean;
    ownershipType?: string;
    amountOwed?: string;
    hasAccident?: boolean;
    isStolen?: boolean;

    contactName?: string;
    contactPhone?: string;
    vehicleLocation?: string; // ZIP code

    // Step 6: Vehicle Condition
    exteriorCondition?: {
        hasBeenRepainted?: boolean;
        hasMinorDefects?: boolean;
        minorDefectTypes?: string[];
        hasSignificantDamage?: boolean;
        damageLocations?: string[];
        damageTypes?: string[];
        windshieldReplacement?: boolean;
        windowMirrorLightDamage?: boolean;
        vehicleHistory?: string[];
    };
    mechanicalCondition?: {
        hasMechanicalIssues?: boolean;
        hasFluidLeaks?: boolean;
        hasAftermarketParts?: boolean;
    };
    interiorCondition?: {
        seatMaterial?: string;
        hasBeenSmokedIn?: boolean;
        hasSeatDamage?: boolean;
        hasInteriorDamage?: boolean;
    };

    // Step 7: Additional Information
    numberOfKeys?: string;
    hasOpenRecall?: boolean;
    tiresLastReplaced?: string;
    hasTireIssues?: boolean;
    hasWheelIssues?: boolean;

    // Step 8: Photos - Note: File objects are NOT stored here
    // They are stored separately in fileStorageRef
    photos?: string[];

    selectedPriceId?: string;
    contactEmail?: string;

    // Step 3/4 core
    make?: string;
    model?: string;
    year?: string;
    transmission?: string;
    driveType?: string;
    doors?: string;
    plantCity?: string;
    plantCountry?: string;
    steering?: string;

    // raw NHTSA rows for debugging/preview
    vinDecodedRaw?: any[];
};

const STORAGE_KEY = "vehicle_form_data";

const STEPS = [
    { id: 1, name: "listing-type", component: ChooseListingType },
    { id: 2, name: "vehicle-entry", component: VehicleEntry },
    { id: 3, name: "vin-preview", component: VinDecodedPreview },
    { id: 4, name: "vehicle-details", component: VehicleDetails },
    { id: 5, name: "color-options", component: VehicleColorOptions },
    { id: 6, name: "vehicle-history", component: VehicleHistory },
    { id: 7, name: "vehicle-condition", component: VehicleCondition },
    { id: 8, name: "additional-info", component: AdditionalInformation },
    { id: 9, name: "upload-photos", component: UploadPhoto },
    { id: 10, name: "seller-information", component: SellerInformation },
    { id: 11, name: "pricing-payment", component: PricingPayment },
    { id: 12, name: "payment-success", component: PaymentSuccess },
];

export default function SellYouCarClient() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [formData, setFormData] = useState<VehicleFormData>({});
    const [isLoading, setIsLoading] = useState(true);

    // Store File objects separately in a ref (not serializable to JSON)
    const fileStorageRef = useRef<File[]>([]);

    // Get current step from URL, default to 1
    const currentStepParam = searchParams.get("step");
    const currentStep = currentStepParam ? parseInt(currentStepParam) : 1;

    // Load form data from sessionStorage on mount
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

    // Save form data to sessionStorage whenever it changes
    // Note: File objects are stored separately in fileStorageRef
    useEffect(() => {
        if (!isLoading) {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
        }
    }, [formData, isLoading]);

    // Update form data
    const updateFormData = (data: Partial<VehicleFormData>) => {
        setFormData((prev) => ({ ...prev, ...data }));
    };

    // Update file storage
    const updateFiles = (files: File[]) => {
        fileStorageRef.current = files;
    };

    // Navigate to a specific step
    const goToStep = (step: number) => {
        const params = new URLSearchParams(searchParams.toString());
        params.set("step", step.toString());
        router.push(`${pathname}?${params.toString()}`);
    };

    // Navigation handlers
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

    // Clear form data (optional, for testing or reset)
    const clearFormData = () => {
        sessionStorage.removeItem(STORAGE_KEY);
        setFormData({});
        fileStorageRef.current = [];
        goToStep(1);
    };

    // Get current step component
    const CurrentStepComponent = STEPS[currentStep - 1]?.component;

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

    // For UploadPhoto component, pass additional props
    const componentProps: any = {
        formData,
        updateFormData,
        onNext: handleNext,
        onBack: handleBack,
        isFirstStep: currentStep === 1,
        isLastStep: currentStep === STEPS.length,
    };

    // Add file-specific props for UploadPhoto
    if (currentStep === 9) {
        componentProps.photoFiles = fileStorageRef.current;
        componentProps.updateFiles = updateFiles;
    }

    return (
        <div className="max-w-5xl mx-auto px-4 py-8 my-20 ">
            {/* Debug: Show photo count */}
            {currentStep === 9 && (
                <div className="mb-4 p-2 bg-blue-100 dark:bg-blue-900 rounded">
                    Photos in storage: {fileStorageRef.current.length}
                </div>
            )}

            {/* Current step component */}
            <CurrentStepComponent {...componentProps} />
        </div>
    );
}
