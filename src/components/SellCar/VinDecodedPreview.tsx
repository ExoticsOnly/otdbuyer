// components/SellCar/VinDecodedPreview.tsx
'use client';

import React from 'react';

type VehicleFormData = {
    vin?: string;
    trim?: string;
    style?: string;
    engine?: string;
    mileage?: string;
    exteriorColor?: string; // may be name or hex
    licensePlate?: string;
    photos?: string[];
};

type Props = {
    formData: VehicleFormData;
    updateFormData: (data: Partial<VehicleFormData>) => void;
    onNext: () => void;
    onBack: () => void;
    isFirstStep?: boolean;
    isLastStep?: boolean;
};

const PRIMARY = '#008CFF';

const colorHex = (nameOrHex?: string) => {
    if (!nameOrHex) return '#2A2C2E';
    if (nameOrHex.startsWith('#')) return nameOrHex;
    const map: Record<string, string> = {
        Black: '#000000',
        White: '#FFFFFF',
        Silver: '#C0C0C0',
        Gray: '#808080',
        Blue: '#1E90FF',
        'Phantom Black': '#2A2C2E',
    };
    return map[nameOrHex] ?? '#2A2C2E';
};

export default function VinDecodedPreview({
    formData,
    onNext,
    onBack,
}: Props) {
    const {
        vin,
        trim,
        style,
        engine,
        mileage,
        exteriorColor,
        licensePlate,
        photos,
    } = formData;

    const yearMakeModel = '2018 Hyundai Elantra';
    const subline1 = trim ?? 'Limited 2.0L Sedan';
    const subline2 = engine ?? '2.0L I4';

    return (
        <div className="mx-auto w-full max-w-[829px] flex flex-col gap-8">
            {/* Top vehicle card */}
            <div className="flex justify-center items-start p-8 gap-10 bg-white dark:bg-[#070708] border border-neutral-200 dark:border-[#424242] rounded-xl">
                <div className="relative w-[366px] h-[130px] bg-white rounded-lg overflow-hidden">
                    {/* {photos?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={photos[0]}
                            alt="Vehicle"
                            className="absolute inset-0 m-auto max-w-[293px] max-h-[159px] object-contain"
                        />
                    ) : ( */}
                        <img
                            src="/assets/car-placeholder.png"
                            alt="Vehicle placeholder"
                            className="absolute inset-0 m-auto max-w-[293px] max-h-[409px] object-contain"
                        />
                    {/* )} */}
                </div>

                <div className="flex flex-col gap-2 w-[366px]">
                    <h5 className="font-bold text-[28px] leading-10 tracking-[-0.5px] text-neutral-900 dark:text-white">
                        {yearMakeModel}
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
            <div className="flex flex-col p-8 gap-10 bg-white dark:bg-[#070708] border border-neutral-200 dark:border-[#424242] rounded-xl">
                <div className="flex flex-col gap-1 max-w-[512px]">
                    <span className="font-bold">VIN: {vin ?? '—'}</span>
                    <p className="text-[20px] leading-7 font-medium tracking-[-0.3px] text-neutral-900 dark:text-white whitespace-nowrap">
                        Automatically populated vehicle details based on your VIN:&nbsp;
                      
                    </p>
                </div>

                {/* Aligned rows: label | value | optional swatch */}
                <div className="grid grid-cols-[206px_minmax(0,1fr)_auto] gap-y-2">
                    {[
                        ['Make:', 'Excellent (4.8/5)'],
                        ['Model:', '25,000 miles'],
                        ['Year:', '2018'],
                        ['Trim:', trim || 'Limited'],
                        ['Engine Type:', engine || '2.0L I4'],
                        ['Transmission:', 'Automatic'],
                        ['Fuel Type:', 'Gasoline'],
                        ['Mileage:', mileage || '30,000 miles'],
                    ].map(([label, value]) => (
                        <div key={label} className="contents">
                            <span className="text-[18px] leading-7 font-medium text-neutral-900 dark:text-white whitespace-nowrap">
                                {label}
                            </span>
                            <span className="min-w-0 text-[18px] leading-7 text-neutral-900 dark:text-white whitespace-nowrap truncate">
                                {value}
                            </span>
                            <span />
                        </div>
                    ))}

                    {/* Color with swatch */}
                    <div className="contents">
                        {/* 1st column: label */}
                        <span className="text-[18px] leading-7 font-medium text-neutral-900 dark:text-white whitespace-nowrap">
                            Color:
                        </span>

                        {/* 2nd column: value + swatch together */}
                        <div className="min-w-0 flex items-center gap-2">
                            <span className="min-w-0 text-[18px] leading-7 text-neutral-900 dark:text-white whitespace-nowrap truncate">
                                {exteriorColor || 'Phantom Black'}
                            </span>
                            <span
                                aria-hidden
                                className="shrink-0 w-7 h-7 rounded-full border border-neutral-300 dark:border-[#424242]"
                                style={{ background: colorHex(exteriorColor ?? 'Phantom Black') }}
                            />
                        </div>

                        {/* 3rd column: empty to keep the grid structure consistent */}
                        <span />
                    </div>


                    {[
                        ['Body Style:', 'Sedan'],
                        ['Drive Type:', 'Front-Wheel Drive'],
                        ['VIN:', vin || '5NPD84LF1JH382237'],
                        ['License Plate Number:', licensePlate || 'XYZ9876'],
                    ].map(([label, value]) => (
                        <div key={label} className="contents">
                            <span className="text-[18px] leading-7 font-medium text-neutral-900 dark:text-white whitespace-nowrap">
                                {label}
                            </span>
                            <span className="min-w-0 text-[18px] leading-7 text-neutral-900 dark:text-white whitespace-nowrap truncate">
                                {value}
                            </span>
                            <span />
                        </div>
                    ))}
                </div>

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
                        Next
                    </button>
                </div>

            </div>
        </div>
    );
}
