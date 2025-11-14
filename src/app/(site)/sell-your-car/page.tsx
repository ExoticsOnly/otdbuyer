"use client";

import AdditionalInformation from "@/components/SellCar/AdditionalInformation";
import ChooseListingType from "@/components/SellCar/ChooseListingType";
import UploadPhoto from "@/components/SellCar/UploadPhoto";
import VehicleColorOptions from "@/components/SellCar/VehicleColorOptions";
import VehicleCondition from "@/components/SellCar/VehicleCondition";
import VehicleDetails from "@/components/SellCar/VehicleDetails";
import VehicleEntry from "@/components/SellCar/VehicleEntry";
import VehicleHistory from "@/components/SellCar/VehicleHistory";
import VinDecodedPreview from "@/components/SellCar/VinDecodedPreview";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";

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

    // Step 8: Photos
    photos?: string[];

    // Step 3/4 core
    make?: string;
    model?: string;
    year?: string;      // already exists; we'll compose a summary string
    transmission?: string;   // new
    driveType?: string;      // new
    doors?: string;          // new
    plantCity?: string;      // new
    plantCountry?: string;   // new
    steering?: string;       // new

    // raw NHTSA rows for debugging/preview
    vinDecodedRaw?: any[];

};

const STORAGE_KEY = "vehicle_form_data";

// Define steps configuration
const STEPS = [
    { id: 1, name: "listing-type", component: ChooseListingType },
    { id: 2, name: "vehicle-entry", component: VehicleEntry },

    // NEW: VIN preview after entry
    { id: 3, name: "vin-preview", component: VinDecodedPreview },

    { id: 4, name: "vehicle-details", component: VehicleDetails },
    { id: 5, name: "color-options", component: VehicleColorOptions },
    { id: 6, name: "vehicle-history", component: VehicleHistory },
    { id: 7, name: "vehicle-condition", component: VehicleCondition },
    { id: 8, name: "additional-info", component: AdditionalInformation },
    { id: 9, name: "upload-photos", component: UploadPhoto },
];

export default function SellYouCarClient() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();

    const [formData, setFormData] = useState<VehicleFormData>({});
    const [isLoading, setIsLoading] = useState(true);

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
    useEffect(() => {
        if (!isLoading) {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(formData));
        }
    }, [formData, isLoading]);

    // Update form data
    const updateFormData = (data: Partial<VehicleFormData>) => {
        setFormData((prev) => ({ ...prev, ...data }));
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

    return (
        <div className="max-w-5xl mx-auto px-4 py-8 my-40 ">
            {/* Current step component */}
            <CurrentStepComponent
                formData={formData}
                updateFormData={updateFormData}
                onNext={handleNext}
                onBack={handleBack}
                isFirstStep={currentStep === 1}
                isLastStep={currentStep === STEPS.length}
            />
        </div>
    );
}
