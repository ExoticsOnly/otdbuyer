// components/SellCar/VinDecodedPreview.tsx
"use client";

import React, { useMemo } from "react";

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

const PRIMARY = "#008CFF";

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
        <div className="mx-auto w-full max-w-[829px] flex flex-col gap-8">
            {/* Top vehicle card */}
            <div className="flex justify-center items-start p-8 gap-10 bg-white dark:bg-[#070708] border border-neutral-200 dark:border-[#424242] rounded-xl">
                <div className="relative w-[366px] h-[130px] bg-white rounded-lg overflow-hidden">
                    {/* If you later store decoded image, swap here; fallback to placeholder */}
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={photos?.[0] || "/assets/car-placeholder.png"}
                        alt="Vehicle"
                        className="absolute inset-0 m-auto max-w-[293px] max-h-[409px] object-contain"
                    />
                </div>

                <div className="flex flex-col gap-2 w-[366px]">
                    <h5 className="font-bold text-[28px] leading-10 tracking-[-0.5px] text-neutral-900 dark:text-white">
                        {title}
                    </h5>
                    <p className="text-[20px] leading-7 tracking-[-0.3px] text-neutral-900 dark:text-white">
                        {subline1}
                    </p>
                    <p className="text-[15px] leading-7 tracking-[-0.3px] text-neutral-900 dark:text-white">
                        {subline2}
                    </p>
                </div>
            </div>

            {/* Details card */}
            <div className="flex flex-col p-8 gap-8 bg-white dark:bg-[#070708] border border-neutral-200 dark:border-[#424242] rounded-xl">
                <div className="flex flex-col gap-1 max-w-[512px]">
                    <span className="font-bold">VIN: {vin ?? "—"}</span>
                    <p className="text-[20px] leading-7 font-medium tracking-[-0.3px] text-neutral-900 dark:text-white">
                        Automatically populated vehicle details decoded from your VIN:
                    </p>
                </div>

                {/* Key specs */}
                <div className="grid grid-cols-[206px_minmax(0,1fr)_auto] gap-y-2">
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
                        <div key={label} className="contents">
                            <span className="text-[18px] leading-7 font-medium text-neutral-900 dark:text-white whitespace-nowrap">
                                {label}
                            </span>
                            <span className="min-w-0 text-[18px] leading-7 text-neutral-900 dark:text-white whitespace-nowrap truncate">
                                {value as string}
                            </span>
                            <span />
                        </div>
                    ))}

                    {/* Color with swatch */}
                    <div className="contents">
                        <span className="text-[18px] leading-7 font-medium text-neutral-900 dark:text-white whitespace-nowrap">
                            Color:
                        </span>
                        <div className="min-w-0 flex items-center gap-2">
                            <span className="min-w-0 text-[18px] leading-7 text-neutral-900 dark:text-white whitespace-nowrap truncate">
                                {exteriorColor || "Phantom Black"}
                            </span>
                            <span
                                aria-hidden
                                className="shrink-0 w-7 h-7 rounded-full border border-neutral-300 dark:border-[#424242]"
                                style={{ background: colorHex(exteriorColor ?? "Phantom Black") }}
                            />
                        </div>
                        <span />
                    </div>

                    {/* VIN and Plate */}
                    {[
                        ["VIN:", vin || "—"],
                        ["License Plate Number:", licensePlate || "—"],
                    ].map(([label, value]) => (
                        <div key={label} className="contents">
                            <span className="text-[18px] leading-7 font-medium text-neutral-900 dark:text-white whitespace-nowrap">
                                {label}
                            </span>
                            <span className="min-w-0 text-[18px] leading-7 text-neutral-900 dark:text-white whitespace-nowrap truncate">
                                {value as string}
                            </span>
                            <span />
                        </div>
                    ))}
                </div>

                {/* Safety / ADAS chips */}
                {safetyChips.length > 0 && (
                    <div className="flex flex-col gap-2">
                        <div className="text-[18px] leading-7 font-medium text-neutral-900 dark:text-white">
                            Safety & ADAS:
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {safetyChips.map((chip) => (
                                <span
                                    key={chip}
                                    className="px-3 py-1 rounded-full text-sm border border-neutral-300 dark:border-[#424242] text-neutral-800 dark:text-neutral-200"
                                >
                                    {chip}
                                </span>
                            ))}
                        </div>
                    </div>
                )}

                {/* Raw VIN data (optional for debugging) */}
                {vinDecodedRaw?.length ? (
                    <details className="mt-2">
                        <summary className="cursor-pointer text-sm text-[#008CFF] dark:text-[#0A84FF]">
                            Show VIN data (raw)
                        </summary>
                        <pre className="mt-2 text-xs overflow-x-auto border rounded-md p-3">
                            {JSON.stringify(vinDecodedRaw, null, 2)}
                        </pre>
                    </details>
                ) : null}

                {/* Actions */}
                <div className="grid grid-cols-2 gap-6 w-full">
                    <button
                        type="button"
                        onClick={onBack}
                        className="h-12 rounded-[30px] border text-[16px] font-medium text-[#008CFF] border-[#008CFF] bg-white dark:bg-[rgba(40,40,40,0.35)]"
                    >
                        Back
                    </button>

                    <button
                        type="button"
                        onClick={onNext}
                        className="h-12 rounded-[30px] bg-[#008CFF] text-white"
                    >
                        Looks good
                    </button>
                </div>
            </div>
        </div>
    );
}
