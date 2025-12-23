"use client";

import React, { useMemo } from "react";
import { useTheme } from "next-themes";
import ProgressSidebar from "./ProgressSidebar";

type VehicleFormData = {
    vin?: string;
    zipCode?: string;
    year?: string;
    make?: string;
    model?: string;
    trim?: string;
    style?: string;
    engine?: string;
    transmission?: string;
    driveType?: string;
    doors?: string;
    plantCity?: string;
    plantCountry?: string;
    steering?: string;
    mileage?: string;
    exteriorColor?: string;
    licensePlate?: string;
    photos?: string[];
    vinDecodedRaw?: { Variable: string; Value: string | null }[];
    agreedToTerms?: boolean;
};

type Props = {
    formData: VehicleFormData;
    updateFormData: (data: Partial<VehicleFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    isFirstStep?: boolean;
    isLastStep?: boolean;
};

const COLOR_MAP: Record<string, string> = {
    Black: "#000000",
    White: "#FFFFFF",
    Silver: "#C0C0C0",
    Gray: "#808080",
    Blue: "#1E90FF",
    "Phantom Black": "#2A2C2E",
};

const SAFETY_VARS = [
    ["Anti-lock Braking System (ABS)", "ABS"],
    ["Electronic Stability Control (ESC)", "ESC"],
    ["Traction Control", "Traction Control"],
    ["Forward Collision Warning (FCW)", "FCW"],
    ["Crash Imminent Braking (CIB)", "CIB"],
    ["Dynamic Brake Support (DBS)", "DBS"],
    ["Pedestrian Automatic Emergency Braking (PAEB)", "PAEB"],
    ["Blind Spot Warning (BSW)", "Blind Spot"],
    ["Lane Departure Warning (LDW)", "LDW"],
    ["Lane Keeping Assistance (LKA)", "LKA"],
    ["Backup Camera", "Backup Camera"],
    ["Daytime Running Light (DRL)", "DRL"],
    ["Adaptive Driving Beam (ADB)", "ADB"],
    ["Semiautomatic Headlamp Beam Switching", "Auto High-Beam"],
] as const;

export default function VinDecodedPreview({ formData, onNext, onBack }: Props) {
    const { resolvedTheme } = useTheme();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => setMounted(true), []);

    const isDark = mounted && resolvedTheme === "dark";

    const getVar = (key: string) => formData.vinDecodedRaw?.find((r) => r.Variable === key)?.Value ?? null;

    const safetyChips = SAFETY_VARS.filter(([key]) => {
        const v = getVar(key);
        return v === "Standard" || v === "Optional";
    }).map(([, label]) => label);

    const colorHex = formData.exteriorColor?.startsWith("#")
        ? formData.exteriorColor
        : COLOR_MAP[formData.exteriorColor ?? ""] ?? "#2A2C2E";

    const plant = [formData.plantCity, formData.plantCountry].filter(Boolean).join(", ") || "—";

    const specs: Array<[string, any]> = [
        ["Make:", formData.make],
        ["Model:", formData.model],
        ["Year:", formData.year],
        ["Trim:", formData.trim],
        ["Engine:", formData.engine],
        ["Transmission:", formData.transmission],
        ["Fuel Type:", getVar("Fuel Type - Primary")],
        ["Drive Type:", formData.driveType],
        ["Body Class:", formData.style],
        ["Doors:", formData.doors],
        ["Steering:", formData.steering],
        ["Plant:", plant],
        ["Mileage:", formData.mileage],
    ];

    const vehicleInfo = useMemo(
        () => ({
            year: formData.year || "—",
            make: formData.make || "—",
            model: formData.model || "—",
        }),
        [formData.year, formData.make, formData.model],
    );

    const baseBtn =
        "flex-1 flex justify-center items-center py-2 px-5 h-10 sm:h-9 rounded-full font-medium text-sm transition-all";
    const primaryBtn = isDark ? "bg-[#0A84FF] hover:bg-[#0077DD]" : "bg-[#008CFF] hover:bg-[#0077DD]";
    const secondaryBtn = isDark
        ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
        : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5";

    return (
        <div className="min-h-screen w-full flex items-start justify-center px-4 py-6 sm:px-6 sm:py-8">
            {/* Outer container: stack on mobile, row on desktop */}
            <div className="w-full max-w-5xl rounded-xl bg-white dark:bg-[#070708] p-4 sm:p-5">
                <div className="flex flex-col lg:flex-row items-stretch lg:items-start gap-4 sm:gap-6">
                    {/* Sidebar: full width on mobile, fixed on desktop */}
                    <div className="w-full lg:w-[280px] lg:flex-shrink-0">
                        <ProgressSidebar currentStep={0} vehicleInfo={vehicleInfo} />
                    </div>

                    {/* Main content */}
                    <div className="w-full flex flex-col items-start gap-5 border rounded-xl dark:border-[#38383A] border-[#E2E2E2] p-4 sm:p-5">
                        <div className="flex flex-col gap-0.5">
                            <span className="font-semibold text-sm dark:text-white text-[#424242] break-all">
                                VIN: {formData.vin ?? "—"}
                            </span>
                            <p className="text-sm leading-5 font-medium tracking-tight dark:text-white text-[#424242]">
                                Automatically populated vehicle details decoded from your VIN:
                            </p>
                        </div>

                        {/* Specs: 1-col on mobile, 2-col label/value on sm+ */}
                        <div className="w-full grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-y-3 sm:gap-y-2 sm:gap-x-6 text-sm">
                            {specs.map(([label, value]) => (
                                <React.Fragment key={label}>
                                    <span className="leading-5 font-medium dark:text-white text-[#424242] sm:whitespace-nowrap">
                                        {label}
                                    </span>
                                    <span className="leading-5 dark:text-[#A1A1AA] text-[#737373] break-words">
                                        {value || "—"}
                                    </span>
                                </React.Fragment>
                            ))}

                            <span className="leading-5 font-medium dark:text-white text-[#424242] sm:whitespace-nowrap">
                                Color:
                            </span>
                            <div className="flex items-center gap-2 min-w-0">
                                <span className="leading-5 dark:text-[#A1A1AA] text-[#737373] break-words">
                                    {formData.exteriorColor || "Phantom Black"}
                                </span>
                                <span
                                    className="shrink-0 w-5 h-5 rounded-full border dark:border-[#38383A] border-[#E2E2E2]"
                                    style={{ background: colorHex }}
                                />
                            </div>

                            <span className="leading-5 font-medium dark:text-white text-[#424242] sm:whitespace-nowrap">
                                License Plate:
                            </span>
                            <span className="leading-5 dark:text-[#A1A1AA] text-[#737373] break-words">
                                {formData.licensePlate || "—"}
                            </span>
                        </div>

                        {safetyChips.length > 0 && (
                            <div className="flex flex-col gap-2 w-full">
                                <div className="text-sm leading-5 font-medium dark:text-white text-[#424242]">
                                    Safety & ADAS:
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {safetyChips.map((chip) => (
                                        <span
                                            key={chip}
                                            className="px-2.5 py-1 rounded-full text-xs border dark:border-[#38383A] dark:text-[#A1A1AA] border-[#E2E2E2] text-[#737373]"
                                        >
                                            {chip}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Buttons: stack on mobile, row on sm+ */}
                        <div className="flex flex-col-reverse sm:flex-row justify-center items-stretch sm:items-start gap-3 sm:gap-4 w-full">
                            <button type="button" onClick={onBack} className={`${baseBtn} ${secondaryBtn} w-full`}>
                                Back
                            </button>
                            <button type="button" onClick={onNext} className={`${baseBtn} ${primaryBtn} text-white w-full`}>
                                Looks good
                            </button>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
}
