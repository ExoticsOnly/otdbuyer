// components/VehicleCondition.tsx
"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { VehicleFormData } from "@/app/(site)/sell-your-car/page";
import ProgressSidebar from "./ProgressSidebar";

type Props = {
    formData: VehicleFormData;
    updateFormData: (data: Partial<VehicleFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    isFirstStep: boolean;
    isLastStep: boolean;
};

type ConditionTab = "exterior" | "mechanical" | "interior";

export default function VehicleCondition({
    formData,
    updateFormData,
    onNext,
    onBack,
}: Props) {
    const { theme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = useState(false);
    const [activeTab, setActiveTab] = useState<ConditionTab>("exterior");

    // Exterior state
    const [hasBeenRepainted, setHasBeenRepainted] = useState(
        formData.exteriorCondition?.hasBeenRepainted ?? false
    );
    const [hasMinorDefects, setHasMinorDefects] = useState(
        formData.exteriorCondition?.hasMinorDefects ?? false
    );
    const [minorDefectTypes, setMinorDefectTypes] = useState<string[]>(
        formData.exteriorCondition?.minorDefectTypes || []
    );
    const [hasSignificantDamage, setHasSignificantDamage] = useState(
        formData.exteriorCondition?.hasSignificantDamage ?? false
    );
    const [damageLocations, setDamageLocations] = useState<string[]>(
        formData.exteriorCondition?.damageLocations || []
    );
    const [damageTypes, setDamageTypes] = useState<string[]>(
        formData.exteriorCondition?.damageTypes || []
    );
    const [windshieldReplacement, setWindshieldReplacement] = useState(
        formData.exteriorCondition?.windshieldReplacement ?? false
    );
    const [windowMirrorLightDamage, setWindowMirrorLightDamage] = useState(
        formData.exteriorCondition?.windowMirrorLightDamage ?? false
    );
    const [vehicleHistory, setVehicleHistory] = useState<string[]>(
        formData.exteriorCondition?.vehicleHistory || []
    );

    // Mechanical state
    const [hasMechanicalIssues, setHasMechanicalIssues] = useState(
        formData.mechanicalCondition?.hasMechanicalIssues ?? false
    );
    const [hasFluidLeaks, setHasFluidLeaks] = useState(
        formData.mechanicalCondition?.hasFluidLeaks ?? false
    );
    const [hasAftermarketParts, setHasAftermarketParts] = useState(
        formData.mechanicalCondition?.hasAftermarketParts ?? false
    );

    // Interior state
    const [seatMaterial, setSeatMaterial] = useState(
        formData.interiorCondition?.seatMaterial || "Cloth"
    );
    const [hasBeenSmokedIn, setHasBeenSmokedIn] = useState(
        formData.interiorCondition?.hasBeenSmokedIn ?? false
    );
    const [hasSeatDamage, setHasSeatDamage] = useState(
        formData.interiorCondition?.hasSeatDamage ?? false
    );
    const [hasInteriorDamage, setHasInteriorDamage] = useState(
        formData.interiorCondition?.hasInteriorDamage ?? false
    );

    useEffect(() => {
        setMounted(true);
    }, []);

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    const vehicleInfo = {
        year: "2018",
        make: "Hyundai",
        model: "Elantra",
    };

    const handleNext = () => {
        // Save current tab data
        updateFormData({
            exteriorCondition: {
                hasBeenRepainted,
                hasMinorDefects,
                minorDefectTypes,
                hasSignificantDamage,
                damageLocations,
                damageTypes,
                windshieldReplacement,
                vehicleHistory,
            },
            mechanicalCondition: {
                hasMechanicalIssues,
                hasFluidLeaks,
                hasAftermarketParts,
            },
            interiorCondition: {
                seatMaterial,
                hasBeenSmokedIn,
                hasSeatDamage,
                hasInteriorDamage,
            },
        });

        // Navigate tabs: exterior -> mechanical -> interior -> next component
        if (activeTab === "exterior") {
            setActiveTab("mechanical");
        } else if (activeTab === "mechanical") {
            setActiveTab("interior");
        } else {
            // On interior tab, go to next component
            onNext();
        }
    };

    const handleBack = () => {
        // Navigate tabs: interior -> mechanical -> exterior -> previous component
        if (activeTab === "interior") {
            setActiveTab("mechanical");
        } else if (activeTab === "mechanical") {
            setActiveTab("exterior");
        } else {
            // On exterior tab, go to previous component
            onBack();
        }
    };


    const handleEdit = () => {
        onBack();
    };

    const toggleArrayValue = (arr: string[], value: string, setter: Function) => {
        if (arr.includes(value)) {
            setter(arr.filter((v) => v !== value));
        } else {
            setter([...arr, value]);
        }
    };

    const minorDefectOptions = [
        { value: "Dings", label: "Dings", description: "Small dime-sized dents" },
        { value: "Scuffs", label: "Scuffs", description: "Paint damage that doesn't go through all layers of clear coat or paint and can likely be buffed out" },
        { value: "Chipped Paint", label: "Chipped Paint", description: "Small bits of missing paint, typically seen on front side bumpers" },
    ];

    const damageLocationOptions = [
        "Front Driver's Side",
        "Front Passenger's Side",
        "Rear Driver's Side",
        "Rear Passenger's Side",
        "Top/Roof",
    ];

    const damageTypeOptions = [
        "Dents",
        "Scratches",
        "Rust",
        "Faded Paint",
        "Loose/Missing Panel",
    ];

    const vehicleHistoryOptions = [
        "Hail Damage",
        "Undercarriage Damage",
        "Flood Damage",
        "Fire Damage",
        "None of the above",
    ];

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="flex flex-row justify-center items-start p-8 gap-10 w-full min-w-[1171px] mx-auto bg-white dark:bg-[#070708] rounded-xl">
                {/* Progress Sidebar */}
                <ProgressSidebar currentStep={6} vehicleInfo={vehicleInfo} onEdit={handleEdit} />

                {/* Main Form */}
                <div
                    className={`flex flex-col items-start p-8 gap-10 flex-1 max-w-[880px] border rounded-xl ${isDark ? "border-[#424242] bg-[#191919]" : "border-[#E2E2E2] bg-white"
                        }`}
                >
                    <div className="flex flex-col items-start gap-4 w-full">
                        {/* Heading with Tab */}
                        <div className="flex flex-row items-center justify-between w-full">
                            <h2
                                className={`font-bold text-[28px] leading-[40px] tracking-[-0.5px] ${isDark ? "text-white" : "text-[#424242]"
                                    }`}
                            >
                                Vehicle Condition
                            </h2>
                            <span
                                className={`text-base font-medium px-3 py-1 rounded ${isDark ? "text-[#0A84FF]" : "text-[#008CFF]"
                                    }`}
                            >
                                {activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}
                            </span>
                        </div>

                        {/* Tabs */}
                        {/* <div className={`flex gap-1 w-full border-b ${isDark ? "border-[#38383A]" : "border-[#E2E2E2]"}`}>
                            <button
                                onClick={() => setActiveTab("exterior")}
                                className={`pb-3 px-4 font-medium text-base rounded-none transition-all ${activeTab === "exterior"
                                    ? isDark
                                        ? "border-b-2 border-[#0A84FF] text-[#0A84FF]"
                                        : "border-b-2 border-[#008CFF] text-[#008CFF]"
                                    : isDark
                                        ? "text-[#8E8E93]"
                                        : "text-[#737373]"
                                    }`}
                            >
                                Exterior
                            </button>
                            <button
                                onClick={() => setActiveTab("mechanical")}
                                className={`pb-3 px-4 font-medium text-base rounded-none transition-all ${activeTab === "mechanical"
                                    ? isDark
                                        ? "border-b-2 border-[#0A84FF] text-[#0A84FF]"
                                        : "border-b-2 border-[#008CFF] text-[#008CFF]"
                                    : isDark
                                        ? "text-[#8E8E93]"
                                        : "text-[#737373]"
                                    }`}
                            >
                                Mechanical
                            </button>
                            <button
                                onClick={() => setActiveTab("interior")}
                                className={`pb-3 px-4 font-medium text-base rounded-none transition-all ${activeTab === "interior"
                                    ? isDark
                                        ? "border-b-2 border-[#0A84FF] text-[#0A84FF]"
                                        : "border-b-2 border-[#008CFF] text-[#008CFF]"
                                    : isDark
                                        ? "text-[#8E8E93]"
                                        : "text-[#737373]"
                                    }`}
                            >
                                Interior
                            </button>
                        </div> */}

                        {/* Form Content */}
                        <div className="flex flex-col items-start gap-6 w-full max-h-[500px] overflow-y-auto pr-2">
                            {/* Exterior Condition */}
                            {activeTab === "exterior" && (
                                <div className="flex flex-col items-start gap-6 w-full">
                                    {/* Has Been Repainted */}
                                    <div className="flex flex-col items-start gap-2.5 w-full">
                                        <label
                                            className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                                }`}
                                        >
                                            Has the vehicle ever been re-painted?
                                        </label>
                                        <select
                                            value={hasBeenRepainted ? "Yes" : "No"}
                                            onChange={(e) => setHasBeenRepainted(e.target.value === "Yes")}
                                            className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                                ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                                                : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                                }`}
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                                backgroundRepeat: "no-repeat",
                                                backgroundPosition: "right 20px center",
                                            }}
                                        >
                                            <option value="No">No</option>
                                            <option value="Yes">Yes</option>
                                        </select>
                                    </div>

                                    {/* Has Minor Defects */}
                                    <div className="flex flex-col items-start gap-3 w-full">
                                        <div className="flex flex-col items-start gap-2.5 w-full">
                                            <label
                                                className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                                    }`}
                                            >
                                                Are there any minor defects or damage to the body panels?
                                            </label>
                                            <select
                                                value={hasMinorDefects ? "Yes" : "No"}
                                                onChange={(e) => setHasMinorDefects(e.target.value === "Yes")}
                                                className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                                    ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                                                    : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                                    }`}
                                                style={{
                                                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                                    backgroundRepeat: "no-repeat",
                                                    backgroundPosition: "right 20px center",
                                                }}
                                            >
                                                <option value="No">No</option>
                                                <option value="Yes">Yes</option>
                                            </select>
                                        </div>

                                        {/* Nested Minor Defects */}
                                        {hasMinorDefects && (
                                            <div
                                                className={`flex flex-col items-start gap-4 w-full pl-8 pb-3 border-l-2 ${isDark ? "border-[#38383A]" : "border-[#E2E2E2]"
                                                    }`}
                                            >
                                                <p className={`text-sm ${isDark ? "text-[#8E8E93]" : "text-[#737373]"}`}>
                                                    Example: Dents, dings, and/or scratches
                                                </p>
                                                <div className="flex flex-col gap-2 w-full">
                                                    <p className={`font-medium text-base ${isDark ? "text-white" : "text-[#424242]"}`}>
                                                        What defect or damage exists?
                                                    </p>
                                                    <p className={`text-sm ${isDark ? "text-[#8E8E93]" : "text-[#737373]"}`}>
                                                        (Select all that apply)
                                                    </p>
                                                    {minorDefectOptions.map((option) => (
                                                        <label key={option.value} className="flex items-start gap-3 cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                checked={minorDefectTypes.includes(option.value)}
                                                                onChange={() =>
                                                                    toggleArrayValue(minorDefectTypes, option.value, setMinorDefectTypes)
                                                                }
                                                                className="mt-1 w-5 h-5 accent-blue-500"
                                                            />
                                                            <div className="flex flex-col">
                                                                <span className={`font-medium ${isDark ? "text-white" : "text-[#424242]"}`}>
                                                                    {option.label}
                                                                </span>
                                                                <span className={`text-sm ${isDark ? "text-[#8E8E93]" : "text-[#737373]"}`}>
                                                                    {option.description}
                                                                </span>
                                                            </div>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Has Significant Damage */}
                                    <div className="flex flex-col items-start gap-3 w-full">
                                        <div className="flex flex-col items-start gap-2.5 w-full">
                                            <label
                                                className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                                    }`}
                                            >
                                                Is there significant damage to the body panels?
                                            </label>
                                            <select
                                                value={hasSignificantDamage ? "Yes" : "No"}
                                                onChange={(e) => setHasSignificantDamage(e.target.value === "Yes")}
                                                className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                                    ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                                                    : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                                    }`}
                                                style={{
                                                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                                    backgroundRepeat: "no-repeat",
                                                    backgroundPosition: "right 20px center",
                                                }}
                                            >
                                                <option value="No">No</option>
                                                <option value="Yes">Yes</option>
                                            </select>
                                        </div>

                                        {/* Nested Significant Damage */}
                                        {hasSignificantDamage && (
                                            <div
                                                className={`flex flex-col items-start gap-4 w-full pl-8 pb-3 border-l-2 ${isDark ? "border-[#38383A]" : "border-[#E2E2E2]"
                                                    }`}
                                            >
                                                <p className={`text-sm ${isDark ? "text-[#8E8E93]" : "text-[#737373]"}`}>
                                                    Example: Baseball sized damage or larger
                                                </p>

                                                {/* Damage Locations */}
                                                <div className="flex flex-col gap-2 w-full">
                                                    <p className={`font-medium text-base ${isDark ? "text-white" : "text-[#424242]"}`}>
                                                        Where is the damage
                                                    </p>
                                                    <p className={`text-sm ${isDark ? "text-[#8E8E93]" : "text-[#737373]"}`}>
                                                        (Select all that apply)
                                                    </p>
                                                    {damageLocationOptions.map((location) => (
                                                        <label key={location} className="flex items-center gap-3 cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                checked={damageLocations.includes(location)}
                                                                onChange={() =>
                                                                    toggleArrayValue(damageLocations, location, setDamageLocations)
                                                                }
                                                                className="w-5 h-5 accent-blue-500"
                                                            />
                                                            <span className={`font-medium ${isDark ? "text-white" : "text-[#424242]"}`}>
                                                                {location}
                                                            </span>
                                                        </label>
                                                    ))}
                                                </div>

                                                {/* Nested Damage Types */}
                                                {damageLocations.length > 0 && (
                                                    <div
                                                        className={`flex flex-col items-start gap-4 w-full pl-8 pb-3 border-l-2 ${isDark ? "border-[#38383A]" : "border-[#E2E2E2]"
                                                            }`}
                                                    >
                                                        <div className="flex flex-col gap-2 w-full">
                                                            <p className={`font-medium text-base ${isDark ? "text-white" : "text-[#424242]"}`}>
                                                                Where is the damage
                                                            </p>
                                                            <p className={`text-sm ${isDark ? "text-[#8E8E93]" : "text-[#737373]"}`}>
                                                                (Select all that apply)
                                                            </p>
                                                            {damageTypeOptions.map((type) => (
                                                                <label key={type} className="flex items-center gap-3 cursor-pointer">
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={damageTypes.includes(type)}
                                                                        onChange={() =>
                                                                            toggleArrayValue(damageTypes, type, setDamageTypes)
                                                                        }
                                                                        className="w-5 h-5 accent-blue-500"
                                                                    />
                                                                    <span className={`font-medium ${isDark ? "text-white" : "text-[#424242]"}`}>
                                                                        {type}
                                                                    </span>
                                                                </label>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Windshield Replacement */}
                                    <div className="flex flex-col items-start gap-2.5 w-full">
                                        <label
                                            className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                                }`}
                                        >
                                            Does the windshield require replacement?
                                        </label>
                                        <select
                                            value={windshieldReplacement ? "Yes" : "No"}
                                            onChange={(e) => setWindshieldReplacement(e.target.value === "Yes")}
                                            className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                                ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                                                : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                                }`}
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                                backgroundRepeat: "no-repeat",
                                                backgroundPosition: "right 20px center",
                                            }}
                                        >
                                            <option value="No">No</option>
                                            <option value="Yes">Yes</option>
                                        </select>
                                        <p className={`text-sm ${isDark ? "text-[#8E8E93]" : "text-[#737373]"}`}>
                                            Example: Cracks, chips or severe scratches.
                                        </p>
                                    </div>

                                    {/* Other Damage */}
                                    <div className="flex flex-col items-start gap-2.5 w-full">
                                        <label
                                            className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                                }`}
                                        >
                                            Any damage to the other windows, mirrors, or lights?
                                        </label>
                                        <select
                                            value={windowMirrorLightDamage ? "Yes" : "No"}
                                            onChange={(e) => setWindowMirrorLightDamage(e.target.value === "Yes")}
                                            className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                                ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                                                : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                                }`}
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                                backgroundRepeat: "no-repeat",
                                                backgroundPosition: "right 20px center",
                                            }}
                                        >
                                            <option value="No">No</option>
                                            <option value="Yes">Yes</option>
                                        </select>
                                    </div>

                                    {/* Vehicle History */}
                                    <div className="flex flex-col gap-2 w-full">
                                        <p className={`font-medium text-base ${isDark ? "text-white" : "text-[#424242]"}`}>
                                            Has any of the following happened to the vehicle?
                                        </p>
                                        <p className={`text-sm ${isDark ? "text-[#8E8E93]" : "text-[#737373]"}`}>
                                            (Select all that apply)
                                        </p>
                                        {vehicleHistoryOptions.map((option) => (
                                            <label key={option} className="flex items-center gap-3 cursor-pointer">
                                                <input
                                                    type="radio"
                                                    name="vehicleHistory"
                                                    checked={vehicleHistory.includes(option)}
                                                    onChange={() => {
                                                        if (option === "None of the above") {
                                                            setVehicleHistory(["None of the above"]);
                                                        } else {
                                                            setVehicleHistory([option]);
                                                        }
                                                    }}
                                                    className="w-5 h-5 accent-blue-500"
                                                />
                                                <span className={`font-medium ${isDark ? "text-white" : "text-[#424242]"}`}>
                                                    {option}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Mechanical Condition */}
                            {activeTab === "mechanical" && (
                                <div className="flex flex-col items-start gap-6 w-full">
                                    <div className="flex flex-col items-start gap-2.5 w-full">
                                        <label
                                            className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                                }`}
                                        >
                                            Are there any mechanical issues with the vehicle?
                                        </label>
                                        <select
                                            value={hasMechanicalIssues ? "Yes" : "No"}
                                            onChange={(e) => setHasMechanicalIssues(e.target.value === "Yes")}
                                            className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                                ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                                                : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                                }`}
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                                backgroundRepeat: "no-repeat",
                                                backgroundPosition: "right 20px center",
                                            }}
                                        >
                                            <option value="No">No</option>
                                            <option value="Yes">Yes</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col items-start gap-2.5 w-full">
                                        <label
                                            className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                                }`}
                                        >
                                            Are there any fluid leaks?
                                        </label>
                                        <select
                                            value={hasFluidLeaks ? "Yes" : "No"}
                                            onChange={(e) => setHasFluidLeaks(e.target.value === "Yes")}
                                            className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                                ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                                                : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                                }`}
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                                backgroundRepeat: "no-repeat",
                                                backgroundPosition: "right 20px center",
                                            }}
                                        >
                                            <option value="No">No</option>
                                            <option value="Yes">Yes</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col items-start gap-2.5 w-full">
                                        <label
                                            className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                                }`}
                                        >
                                            Are there any aftermarket parts installed?
                                        </label>
                                        <select
                                            value={hasAftermarketParts ? "Yes" : "No"}
                                            onChange={(e) => setHasAftermarketParts(e.target.value === "Yes")}
                                            className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                                ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                                                : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                                }`}
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                                backgroundRepeat: "no-repeat",
                                                backgroundPosition: "right 20px center",
                                            }}
                                        >
                                            <option value="No">No</option>
                                            <option value="Yes">Yes</option>
                                        </select>
                                    </div>
                                </div>
                            )}

                            {/* Interior Condition */}
                            {activeTab === "interior" && (
                                <div className="flex flex-col items-start gap-6 w-full">
                                    <div className="flex flex-col items-start gap-2.5 w-full">
                                        <label
                                            className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                                }`}
                                        >
                                            What is the seat material?
                                        </label>
                                        <select
                                            value={seatMaterial}
                                            onChange={(e) => setSeatMaterial(e.target.value)}
                                            className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                                ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                                                : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                                }`}
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                                backgroundRepeat: "no-repeat",
                                                backgroundPosition: "right 20px center",
                                            }}
                                        >
                                            <option value="Cloth">Cloth</option>
                                            <option value="Leather">Leather</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col items-start gap-2.5 w-full">
                                        <label
                                            className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                                }`}
                                        >
                                            Has the vehicle been smoked in?
                                        </label>
                                        <select
                                            value={hasBeenSmokedIn ? "Yes" : "No"}
                                            onChange={(e) => setHasBeenSmokedIn(e.target.value === "Yes")}
                                            className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                                ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                                                : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                                }`}
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                                backgroundRepeat: "no-repeat",
                                                backgroundPosition: "right 20px center",
                                            }}
                                        >
                                            <option value="No">No</option>
                                            <option value="Yes">Yes</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col items-start gap-2.5 w-full">
                                        <label
                                            className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                                }`}
                                        >
                                            Do the seats have any burns, stains, rips or tears?
                                        </label>
                                        <select
                                            value={hasSeatDamage ? "Yes" : "No"}
                                            onChange={(e) => setHasSeatDamage(e.target.value === "Yes")}
                                            className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                                ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                                                : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                                }`}
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                                backgroundRepeat: "no-repeat",
                                                backgroundPosition: "right 20px center",
                                            }}
                                        >
                                            <option value="No">No</option>
                                            <option value="Yes">Yes</option>
                                        </select>
                                    </div>

                                    <div className="flex flex-col items-start gap-2.5 w-full">
                                        <label
                                            className={`font-medium text-base leading-6 tracking-[-0.2px] ${isDark ? "text-white" : "text-[#424242]"
                                                }`}
                                        >
                                            Is anything damaged or inoperable?
                                        </label>
                                        <select
                                            value={hasInteriorDamage ? "Yes" : "No"}
                                            onChange={(e) => setHasInteriorDamage(e.target.value === "Yes")}
                                            className={`w-full px-5 py-3 rounded-md font-normal text-base leading-6 tracking-[-0.2px] appearance-none ${isDark
                                                ? "bg-[#1C1C1E] text-[#737373] border border-[#38383A]"
                                                : "bg-[#F9FAFB] text-[#737373] border border-[#E2E2E2]"
                                                }`}
                                            style={{
                                                backgroundImage: `url("data:image/svg+xml,%3Csvg width='16' height='16' viewBox='0 0 16 16' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M4 6L8 10L12 6' stroke='%23737373' stroke-width='1.5' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E")`,
                                                backgroundRepeat: "no-repeat",
                                                backgroundPosition: "right 20px center",
                                            }}
                                        >
                                            <option value="No">No</option>
                                            <option value="Yes">Yes</option>
                                        </select>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-row justify-center items-start gap-6 w-full">
                        <button
                            onClick={handleBack}
                            className={`flex-1 flex justify-center items-center py-3 px-7 h-12 rounded-[30px] font-medium text-base leading-6 tracking-[-0.2px] transition-all ${isDark
                                ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                                }`}
                        >
                            Back
                        </button>
                        <button
                            onClick={handleNext}
                            className={`flex-1 flex justify-center items-center py-3 px-7 h-12 rounded-[30px] font-medium text-base leading-6 text-center tracking-[-0.2px] text-white transition-all ${isDark
                                ? "bg-[#0A84FF] hover:bg-[#0077DD]"
                                : "bg-[#008CFF] hover:bg-[#0077DD]"
                                }`}
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
