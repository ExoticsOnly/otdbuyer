// carHierarchy.ts - Make -> Model -> Trim hierarchy

export interface TrimOption {
    value: string;
    label: string;
}

export interface ModelOption {
    value: string;
    label: string;
    trims: TrimOption[];
}

export interface MakeOption {
    value: string;
    label: string;
    models: ModelOption[];
}

export const carHierarchy: MakeOption[] = [
    {
        value: "Toyota",
        label: "Toyota",
        models: [
            {
                value: "Camry",
                label: "Camry",
                trims: [
                    { value: "LE", label: "LE" },
                    { value: "SE", label: "SE" },
                    { value: "XLE", label: "XLE" },
                    { value: "XSE", label: "XSE" },
                    { value: "TRD", label: "TRD" },
                ],
            },
            {
                value: "Corolla",
                label: "Corolla",
                trims: [
                    { value: "L", label: "L" },
                    { value: "LE", label: "LE" },
                    { value: "SE", label: "SE" },
                    { value: "XLE", label: "XLE" },
                    { value: "XSE", label: "XSE" },
                ],
            },
            {
                value: "RAV4",
                label: "RAV4",
                trims: [
                    { value: "LE", label: "LE" },
                    { value: "XLE", label: "XLE" },
                    { value: "XLE Hybrid", label: "XLE Hybrid" },
                    { value: "Limited", label: "Limited" },
                    { value: "TRD Off-Road", label: "TRD Off-Road" },
                ],
            },
            {
                value: "Highlander",
                label: "Highlander",
                trims: [
                    { value: "L", label: "L" },
                    { value: "LE", label: "LE" },
                    { value: "XLE", label: "XLE" },
                    { value: "Limited", label: "Limited" },
                    { value: "Platinum", label: "Platinum" },
                ],
            },
            {
                value: "Tacoma",
                label: "Tacoma",
                trims: [
                    { value: "SR", label: "SR" },
                    { value: "SR5", label: "SR5" },
                    { value: "TRD Sport", label: "TRD Sport" },
                    { value: "TRD Off-Road", label: "TRD Off-Road" },
                    { value: "Limited", label: "Limited" },
                ],
            },
        ],
    },
    {
        value: "Honda",
        label: "Honda",
        models: [
            {
                value: "Accord",
                label: "Accord",
                trims: [
                    { value: "LX", label: "LX" },
                    { value: "Sport", label: "Sport" },
                    { value: "EX", label: "EX" },
                    { value: "EX-L", label: "EX-L" },
                    { value: "Touring", label: "Touring" },
                ],
            },
            {
                value: "Civic",
                label: "Civic",
                trims: [
                    { value: "LX", label: "LX" },
                    { value: "Sport", label: "Sport" },
                    { value: "EX", label: "EX" },
                    { value: "Si", label: "Si" },
                    { value: "Type R", label: "Type R" },
                ],
            },
            {
                value: "CR-V",
                label: "CR-V",
                trims: [
                    { value: "LX", label: "LX" },
                    { value: "EX", label: "EX" },
                    { value: "EX-L", label: "EX-L" },
                    { value: "Touring", label: "Touring" },
                ],
            },
            {
                value: "Odyssey",
                label: "Odyssey",
                trims: [
                    { value: "LX", label: "LX" },
                    { value: "EX", label: "EX" },
                    { value: "EX-L", label: "EX-L" },
                    { value: "Touring", label: "Touring" },
                    { value: "Elite", label: "Elite" },
                ],
            },
        ],
    },
    {
        value: "Ford",
        label: "Ford",
        models: [
            {
                value: "F-150",
                label: "F-150",
                trims: [
                    { value: "XL", label: "XL" },
                    { value: "XLT", label: "XLT" },
                    { value: "Lariat", label: "Lariat" },
                    { value: "King Ranch", label: "King Ranch" },
                    { value: "Platinum", label: "Platinum" },
                    { value: "Limited", label: "Limited" },
                ],
            },
            {
                value: "Explorer",
                label: "Explorer",
                trims: [
                    { value: "Base", label: "Base" },
                    { value: "XLT", label: "XLT" },
                    { value: "Limited", label: "Limited" },
                    { value: "ST", label: "ST" },
                    { value: "Platinum", label: "Platinum" },
                ],
            },
        ],
    },
    {
        value: "Chevrolet",
        label: "Chevrolet",
        models: [
            {
                value: "Silverado",
                label: "Silverado",
                trims: [
                    { value: "WT", label: "WT" },
                    { value: "Custom", label: "Custom" },
                    { value: "LT", label: "LT" },
                    { value: "LTZ", label: "LTZ" },
                    { value: "High Country", label: "High Country" },
                ],
            },
        ],
    },
    {
        value: "BMW",
        label: "BMW",
        models: [
            {
                value: "328i",
                label: "328i",
                trims: [
                    { value: "Base", label: "Base" },
                    { value: "Sport Line", label: "Sport Line" },
                    { value: "Luxury Line", label: "Luxury Line" },
                    { value: "M Sport", label: "M Sport" },
                ],
            },
            {
                value: "X5",
                label: "X5",
                trims: [
                    { value: "sDrive40i", label: "sDrive40i" },
                    { value: "xDrive40i", label: "xDrive40i" },
                    { value: "xDrive45e", label: "xDrive45e" },
                    { value: "M50i", label: "M50i" },
                ],
            },
            {
                value: "M4",
                label: "M4",
                trims: [
                    { value: "Base", label: "Base" },
                    { value: "Competition", label: "Competition" },
                    { value: "CS", label: "CS" },
                ],
            },
        ],
    },
    {
        value: "Tesla",
        label: "Tesla",
        models: [
            {
                value: "Model 3",
                label: "Model 3",
                trims: [
                    { value: "Standard Range", label: "Standard Range" },
                    { value: "Long Range", label: "Long Range" },
                    { value: "Performance", label: "Performance" },
                ],
            },
            {
                value: "Model S",
                label: "Model S",
                trims: [
                    { value: "Long Range", label: "Long Range" },
                    { value: "Plaid", label: "Plaid" },
                ],
            },
        ],
    },
    {
        value: "Nissan",
        label: "Nissan",
        models: [
            {
                value: "Altima",
                label: "Altima",
                trims: [
                    { value: "S", label: "S" },
                    { value: "SV", label: "SV" },
                    { value: "SR", label: "SR" },
                    { value: "SL", label: "SL" },
                    { value: "Platinum", label: "Platinum" },
                ],
            },
            {
                value: "Rogue",
                label: "Rogue",
                trims: [
                    { value: "S", label: "S" },
                    { value: "SV", label: "SV" },
                    { value: "SL", label: "SL" },
                    { value: "Platinum", label: "Platinum" },
                ],
            },
        ],
    },
    {
        value: "Chrysler",
        label: "Chrysler",
        models: [
            {
                value: "Pacifica",
                label: "Pacifica",
                trims: [
                    { value: "Touring", label: "Touring" },
                    { value: "Touring L", label: "Touring L" },
                    { value: "Hybrid Touring L", label: "Hybrid Touring L" },
                    { value: "Limited", label: "Limited" },
                    { value: "Pinnacle", label: "Pinnacle" },
                ],
            },
        ],
    },
    {
        value: "Mazda",
        label: "Mazda",
        models: [
            {
                value: "3",
                label: "3",
                trims: [
                    { value: "Base", label: "Base" },
                    { value: "Select", label: "Select" },
                    { value: "Preferred", label: "Preferred" },
                    { value: "Premium", label: "Premium" },
                ],
            },
        ],
    },
];

// Helper functions to get models and trims based on selections
export const getModelsForMake = (make: string): ModelOption[] => {
    const makeData = carHierarchy.find((m) => m.value === make);
    return makeData?.models || [];
};

export const getTrimsForModel = (make: string, model: string): TrimOption[] => {
    const makeData = carHierarchy.find((m) => m.value === make);
    const modelData = makeData?.models.find((mod) => mod.value === model);
    return modelData?.trims || [];
};
