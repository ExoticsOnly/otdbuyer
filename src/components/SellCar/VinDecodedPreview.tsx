// components/SellCar/VinDecodedPreview.tsx
"use client";

import React, { useMemo } from "react";
import { useTheme } from "next-themes";

// Align with the extended VehicleFormData used in the flow
type VehicleFormData = {
    // Core decoded fields
    vin?: string;
    zipCode?: string;

    year?: string;
    make?: string;
    model?: string;
    trim?: string;
    style?: string;          // Body Class
    engine?: string;         // Composed string (e.g., "1.3L, 4-Cylinder, Gasoline, Turbo, 177 hp")
    transmission?: string;   // e.g., "9-Speed Automatic"
    driveType?: string;      // e.g., "AWD/All-Wheel Drive"
    doors?: string;          // "4"
    plantCity?: string;
    plantCountry?: string;
    steering?: string;       // "Left-Hand Drive (LHD)"

    mileage?: string;

    // UI fields
    exteriorColor?: string;  // may be name or hex
    licensePlate?: string;
    photos?: string[];

    // Raw NHTSA rows for audit/preview
    vinDecodedRaw?: { Variable: string; Value: string | null }[];
};

type Props = {
    formData: VehicleFormData;
    updateFormData: (data: Partial<VehicleFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    isFirstStep?: boolean;
    isLastStep?: boolean;
};

const colorHex = (nameOrHex?: string) => {
    if (!nameOrHex) return "#2A2C2E";
    if (nameOrHex.startsWith("#")) return nameOrHex;
    const map: Record<string, string> = {
        Black: "#000000",
        White: "#FFFFFF",
        Silver: "#C0C0C0",
        Gray: "#808080",
        Blue: "#1E90FF",
        "Phantom Black": "#2A2C2E",
    };
    return map[nameOrHex] ?? "#2A2C2E";
};

export default function VinDecodedPreview({
    formData,
    onNext,
    onBack,
}: Props) {
    const { theme, resolvedTheme } = useTheme();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => setMounted(true), []);

    const {
        vin,
        year,
        make,
        model,
        trim,
        style,
        engine,
        transmission,
        driveType,
        doors,
        plantCity,
        plantCountry,
        steering,
        mileage,
        exteriorColor,
        licensePlate,
        photos,
        vinDecodedRaw,
    } = formData;

    const currentTheme = mounted ? (resolvedTheme || theme) : "light";
    const isDark = currentTheme === "dark";

    // Helpers to read raw NHTSA variables if present
    const getVar = (key: string) =>
        vinDecodedRaw?.find((r) => r.Variable === key)?.Value ?? null;

    const fuelType = getVar("Fuel Type - Primary") ?? undefined;

    // Safety features: include only when "Standard" or "Optional"
    const safetyChips = useMemo(() => {
        const isOn = (key: string) => {
            const v = getVar(key);
            return v === "Standard" || v === "Optional";
        };
        const chips: string[] = [];
        if (isOn("Anti-lock Braking System (ABS)")) chips.push("ABS");
        if (isOn("Electronic Stability Control (ESC)")) chips.push("ESC");
        if (isOn("Traction Control")) chips.push("Traction Control");
        if (isOn("Forward Collision Warning (FCW)")) chips.push("FCW");
        if (isOn("Crash Imminent Braking (CIB)")) chips.push("CIB");
        if (isOn("Dynamic Brake Support (DBS)")) chips.push("DBS");
        if (isOn("Pedestrian Automatic Emergency Braking (PAEB)")) chips.push("PAEB");
        if (isOn("Blind Spot Warning (BSW)")) chips.push("Blind Spot");
        if (isOn("Lane Departure Warning (LDW)")) chips.push("LDW");
        if (isOn("Lane Keeping Assistance (LKA)")) chips.push("LKA");
        if (isOn("Backup Camera")) chips.push("Backup Camera");
        if (isOn("Daytime Running Light (DRL)")) chips.push("DRL");
        if (isOn("Adaptive Driving Beam (ADB)")) chips.push("ADB");
        if (isOn("Semiautomatic Headlamp Beam Switching")) chips.push("Auto High-Beam");
        return chips;
    }, [vinDecodedRaw]);

    const title = [year, make, model].filter(Boolean).join(" ") || "Vehicle";
    const subline1 = trim || "—";
    const subline2 = engine || "—";
    const plant = [plantCity, plantCountry].filter(Boolean).join(", ") || "—";

    return (
        <div className="min-h-screen flex items-center justify-center p-4">
            <div className="flex flex-row justify-center items-start p-8 gap-10 bg-white min-w-min dark:bg-[#070708] rounded-xl">
                {/* Left side: Vehicle Card */}
                <div className="flex flex-col items-start gap-6 min-w-min shrink-0">
                    <div className="relative w-full h-[200px] bg-[#F9FAFB] dark:bg-[#1C1C1E] rounded-lg overflow-hidden">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={photos?.[0] || "/assets/car-placeholder.png"}
                            alt="Vehicle"
                            className="absolute inset-0 m-auto max-w-full max-h-full object-contain"
                        />
                    </div>

                    <div className="flex flex-col gap-2 w-full">
                        <h5
                            className={`font-bold text-[28px] leading-10 tracking-[-0.5px] ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            {title}
                        </h5>
                        <p
                            className={`text-[20px] leading-7 tracking-[-0.3px] ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            {subline1}
                        </p>
                        <p
                            className={`text-[15px] leading-7 tracking-[-0.3px] ${isDark ? "text-[#A1A1AA]" : "text-[#737373]"
                                }`}
                        >
                            {subline2}
                        </p>
                    </div>
                </div>

                {/* Right side: Details */}
                <div
                    className={`flex flex-col items-start p-8 gap-8 w-auto border rounded-xl ${isDark ? "border-[#38383A]" : "border-[#E2E2E2]"
                        }`}
                >
                    {/* Header */}
                    <div className="flex flex-col gap-1">
                        <span
                            className={`font-bold text-base ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            VIN: {vin ?? "—"}
                        </span>
                        <p
                            className={`text-[18px] leading-7 font-medium tracking-[-0.3px] ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            Automatically populated vehicle details decoded from your VIN:
                        </p>
                    </div>

                    {/* Key specs */}
                    <div className="grid grid-cols-[auto_auto] gap-y-3 gap-x-8">
                        {[
                            ["Make:", make || "—"],
                            ["Model:", model || "—"],
                            ["Year:", year || "—"],
                            ["Trim:", trim || "—"],
                            ["Engine:", engine || "—"],
                            ["Transmission:", transmission || "—"],
                            ["Fuel Type:", fuelType || "—"],
                            ["Drive Type:", driveType || "—"],
                            ["Body Class:", style || "—"],
                            ["Doors:", doors || "—"],
                            ["Steering:", steering || "—"],
                            ["Plant:", plant],
                            ["Mileage:", mileage || "—"],
                        ].map(([label, value]) => (
                            <React.Fragment key={label}>
                                <span
                                    className={`text-[16px] leading-6 font-medium whitespace-nowrap ${isDark ? "text-white" : "text-[#424242]"
                                        }`}
                                >
                                    {label}
                                </span>
                                <span
                                    className={`text-[16px] leading-6 ${isDark ? "text-[#A1A1AA]" : "text-[#737373]"
                                        }`}
                                >
                                    {value as string}
                                </span>
                            </React.Fragment>
                        ))}

                        {/* Color with swatch */}
                        <span
                            className={`text-[16px] leading-6 font-medium whitespace-nowrap ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            Color:
                        </span>
                        <div className="flex items-center gap-2">
                            <span
                                className={`text-[16px] leading-6 ${isDark ? "text-[#A1A1AA]" : "text-[#737373]"
                                    }`}
                            >
                                {exteriorColor || "Phantom Black"}
                            </span>
                            <span
                                aria-hidden
                                className={`shrink-0 w-6 h-6 rounded-full border ${isDark ? "border-[#38383A]" : "border-[#E2E2E2]"
                                    }`}
                                style={{
                                    background: colorHex(exteriorColor ?? "Phantom Black"),
                                }}
                            />
                        </div>

                        {/* License Plate */}
                        <span
                            className={`text-[16px] leading-6 font-medium whitespace-nowrap ${isDark ? "text-white" : "text-[#424242]"
                                }`}
                        >
                            License Plate:
                        </span>
                        <span
                            className={`text-[16px] leading-6 ${isDark ? "text-[#A1A1AA]" : "text-[#737373]"
                                }`}
                        >
                            {licensePlate || "—"}
                        </span>
                    </div>

                    {/* Safety / ADAS chips */}
                    {safetyChips.length > 0 && (
                        <div className="flex flex-col gap-3">
                            <div
                                className={`text-[16px] leading-6 font-medium ${isDark ? "text-white" : "text-[#424242]"
                                    }`}
                            >
                                Safety & ADAS:
                            </div>
                            <div className="flex flex-wrap gap-2">
                                {safetyChips.map((chip) => (
                                    <span
                                        key={chip}
                                        className={`px-3 py-1.5 rounded-full text-sm border ${isDark
                                                ? "border-[#38383A] text-[#A1A1AA]"
                                                : "border-[#E2E2E2] text-[#737373]"
                                            }`}
                                    >
                                        {chip}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Actions */}
                    <div className="flex flex-row justify-center items-start gap-6 w-full">
                        <button
                            type="button"
                            onClick={onBack}
                            className={`flex-1 flex justify-center items-center py-3 px-7 h-12 rounded-[30px] font-medium text-base leading-6 tracking-[-0.2px] transition-all ${isDark
                                    ? "bg-transparent border border-[#0A84FF] text-[#0A84FF] hover:bg-[#0A84FF]/10"
                                    : "bg-white border border-[#008CFF] text-[#008CFF] hover:bg-[#008CFF]/5"
                                }`}
                        >
                            Back
                        </button>

                        <button
                            type="button"
                            onClick={onNext}
                            className={`flex-1 flex justify-center items-center py-3 px-7 h-12 rounded-[30px] font-medium text-base leading-6 text-center tracking-[-0.2px] text-white transition-all ${isDark
                                    ? "bg-[#0A84FF] hover:bg-[#0077DD]"
                                    : "bg-[#008CFF] hover:bg-[#0077DD]"
                                }`}
                        >
                            Looks good
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
