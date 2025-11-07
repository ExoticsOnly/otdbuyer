export async function getIndividualListing({ id }: { id: string }) {
  try {
    // Generate fake individual listing data
    const listing = generateFakeListing(parseInt(id));

    if (!listing) {
      return {
        error: "Listing not found",
        data: null,
      };
    }

    return {
      success: true,
      data: listing,
    };
  } catch (err) {
    console.error("Error in getIndividualListing:", err);
    return {
      error: "Failed to fetch listing",
      success: false,
      data: null,
    };
  }
}

// Realistic car database with market prices
const carDatabase = [
  {
    make: "Toyota",
    model: "Camry",
    basePrice: 32000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "2.5L I4",
    horsepower: 203,
    torque: 184,
  },
  {
    make: "Toyota",
    model: "RAV4",
    basePrice: 35000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "2.5L I4",
    horsepower: 203,
    torque: 184,
  },
  {
    make: "Honda",
    model: "Accord",
    basePrice: 33000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "1.5L I4 Turbo",
    horsepower: 192,
    torque: 192,
  },
  {
    make: "Honda",
    model: "CR-V",
    basePrice: 36000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "1.5L I4 Turbo",
    horsepower: 190,
    torque: 179,
  },
  {
    make: "Toyota",
    model: "Corolla",
    basePrice: 25000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "1.8L I4",
    horsepower: 168,
    torque: 163,
  },
  {
    make: "Honda",
    model: "Civic",
    basePrice: 26000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "2.0L I4",
    horsepower: 158,
    torque: 138,
  },
  {
    make: "Ford",
    model: "F-150",
    basePrice: 45000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "3.5L V6",
    horsepower: 400,
    torque: 410,
  },
  {
    make: "Tesla",
    model: "Model 3",
    basePrice: 45000,
    transmission: "Automatic",
    fuelType: "Electric",
    engine: "Electric Motor",
    horsepower: 261,
    torque: 419,
  },
  {
    make: "Toyota",
    model: "Highlander",
    basePrice: 40000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "3.5L V6",
    horsepower: 295,
    torque: 263,
  },
  {
    make: "Honda",
    model: "Pilot",
    basePrice: 42000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "3.5L V6",
    horsepower: 280,
    torque: 262,
  },
  {
    make: "BMW",
    model: "X5",
    basePrice: 55000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "3.0L I6",
    horsepower: 335,
    torque: 330,
  },
  {
    make: "Mercedes-Benz",
    model: "C-Class",
    basePrice: 48000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "2.0L I4 Turbo",
    horsepower: 255,
    torque: 295,
  },
  {
    make: "Audi",
    model: "A4",
    basePrice: 50000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "2.0L I4 Turbo",
    horsepower: 201,
    torque: 236,
  },
  {
    make: "Volkswagen",
    model: "Jetta",
    basePrice: 22000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "1.5L I4",
    horsepower: 158,
    torque: 184,
  },
  {
    make: "Nissan",
    model: "Altima",
    basePrice: 28000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "2.5L I4",
    horsepower: 182,
    torque: 178,
  },
  {
    make: "Chevrolet",
    model: "Malibu",
    basePrice: 26000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "1.5L I4 Turbo",
    horsepower: 160,
    torque: 184,
  },
  {
    make: "Nissan",
    model: "Rogue",
    basePrice: 32000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "2.5L I4",
    horsepower: 181,
    torque: 181,
  },
  {
    make: "Honda",
    model: "Odyssey",
    basePrice: 38000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "3.5L V6",
    horsepower: 280,
    torque: 262,
  },
  {
    make: "Toyota",
    model: "Tacoma",
    basePrice: 35000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "3.5L V6",
    horsepower: 278,
    torque: 265,
  },
  {
    make: "Nissan",
    model: "Maxima",
    basePrice: 32000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "3.5L V6",
    horsepower: 300,
    torque: 261,
  },
  {
    make: "Tesla",
    model: "Model S",
    basePrice: 75000,
    transmission: "Automatic",
    fuelType: "Electric",
    engine: "Dual Motor",
    horsepower: 515,
    torque: 660,
  },
  {
    make: "BMW",
    model: "328i",
    basePrice: 42000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "2.0L I4 Turbo",
    horsepower: 248,
    torque: 258,
  },
  {
    make: "Mercedes-Benz",
    model: "E-Class",
    basePrice: 60000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "2.0L I4 Turbo",
    horsepower: 255,
    torque: 295,
  },
  {
    make: "Audi",
    model: "A6",
    basePrice: 58000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "2.0L I4 Turbo",
    horsepower: 261,
    torque: 273,
  },
  {
    make: "Ford",
    model: "Explorer",
    basePrice: 38000,
    transmission: "Automatic",
    fuelType: "Gasoline",
    engine: "2.3L I4 Turbo",
    horsepower: 300,
    torque: 310,
  },
];

function generateFakeListing(id: number) {
  // Ensure ID is within valid range (50 total listings = 25 cars * 2 variants each)
  if (id < 1 || id > 50) {
    return null;
  }

  // Get the car from database (each car has 2 variants)
  const carIndex = Math.floor((id - 1) / 2);
  const variant = (id - 1) % 2;
  const car = carDatabase[carIndex];

  // Calculate year based on variant (newer and older versions)
  const yearVariance = variant === 0 ? 0 : -1;
  const year = new Date().getFullYear() + yearVariance;

  // Calculate realistic mileage
  const yearDifference = new Date().getFullYear() - year;
  const avgMileagePerYear = 12000;
  const baselineMileage = yearDifference * avgMileagePerYear;
  const mileageVariance = Math.random() * 8000 - 4000;
  const mileage = Math.max(100, Math.floor(baselineMileage + mileageVariance));

  // Price depreciation
  const depreciationFactor = Math.pow(0.85, yearDifference);
  const listingPrice = Math.floor(car.basePrice * depreciationFactor);

  // OTD price with realistic breakdown
  const taxRate = 0.085;
  const dealerMarkup = listingPrice * 0.05;
  const registrationFees = 250 + Math.random() * 150;
  const dealerDocFees = 300 + Math.random() * 200;
  const taxes = Math.floor(listingPrice * taxRate);
  const otdPrice = Math.floor(
    listingPrice + taxes + dealerMarkup + registrationFees + dealerDocFees
  );

  // Colors with probability
  const colors = [
    "Pearl White",
    "Midnight Black",
    "Blue",
    "Silver",
    "Red",
    "Gray",
  ];
  const color = colors[id % colors.length];

  // Conditions based on mileage
  let condition = "Excellent";
  if (mileage > 80000) condition = "Fair";
  else if (mileage > 40000) condition = "Good";

  // Features based on year and model category
  const allFeatures = [
    "Backup Camera",
    "Bluetooth",
    "Apple CarPlay",
    "Android Auto",
    "Cruise Control",
    "Power Windows",
    "Power Locks",
    "Air Conditioning",
    "Heated Seats",
    "Sunroof",
    "Touchscreen Infotainment",
    "Navigation System",
    "USB Ports",
    "Wireless Charging",
    "Adaptive Headlights",
    "Panoramic Sunroof",
  ];

  // Newer cars get more features
  const featureCount = year >= 2023 ? 12 : year >= 2021 ? 10 : 8;
  const features = allFeatures.slice(0, featureCount);

  // Safety features
  const safetyFeatures = [
    "ABS",
    "Electronic Stability Control",
    "Forward Collision Warning",
    "Automatic Emergency Braking",
    "Lane Keeping Assist",
    "Blind Spot Detection",
    "Airbags",
    "Traction Control",
  ];

  const safetyFeatureCount = year >= 2023 ? 7 : year >= 2021 ? 6 : 5;

  // Vehicle history
  const owners = Math.max(1, Math.floor(Math.random() * 3));
  const previousAccidents = mileage > 100000 && Math.random() > 0.6 ? 1 : 0;
  const serviceHistory = condition !== "Fair";

  // Warranty based on age
  let warranty = null;
  if (year >= 2023) {
    warranty = "5 years / 60,000 miles";
  } else if (year >= 2021) {
    warranty = "3 years / 36,000 miles";
  }

  const dealerNames = [
    "Premium Auto Dealer",
    "City Motors",
    "AutoHub Sales",
    "Express Auto",
    "Elite Car Deals",
  ];
  const dealerName = dealerNames[id % dealerNames.length];

  const images = getCarImages(car.make, car.model);

  const description = `Beautiful ${year} ${car.make} ${car.model} with ${mileage.toLocaleString()} miles. This ${condition.toLowerCase()} condition vehicle features ${features.length} premium amenities and ${safetyFeatures.slice(0, safetyFeatureCount).length} advanced safety features. ${serviceHistory ? "Complete service history available." : ""} Ready for immediate delivery!`;

  const listedDate = new Date(
    Date.now() - Math.random() * 45 * 24 * 60 * 60 * 1000
  );

  return {
    id,
    listingPrice,
    otdPrice,
    mileage,
    model: `${year} ${car.make} ${car.model}`,
    year,

    // Vehicle details
    make: car.make,
    modelName: car.model,
    color,
    transmission: car.transmission,
    fuelType: car.fuelType,
    condition,

    // Engine specifications
    engine: car.engine,
    horsepower: car.horsepower,
    torque: car.torque,

    // Pricing breakdown
    taxes,
    registrationFees: Math.floor(registrationFees),
    dealerFees: Math.floor(dealerDocFees),

    // Vehicle history
    owners,
    previousAccidents,
    serviceHistory,

    // Features
    features,
    safetyFeatures: safetyFeatures.slice(0, safetyFeatureCount),

    // Images
    images,
    thumbnailS3: images[0],

    // Dealer information
    dealerName,
    dealerPhone: `(${Math.floor(Math.random() * 900) + 100}) ${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 9000) + 1000}`,
    dealerEmail: dealerName.toLowerCase().replace(/\s+/g, "") + "@dealer.com",
    dealerAddress: `${Math.floor(Math.random() * 9000) + 1000} Auto Lane, Car City, CC ${Math.floor(Math.random() * 90000) + 10000}`,

    // Description and warranty
    description,
    warranty,

    // Timestamps
    listedDate: listedDate.toISOString(),
    lastUpdated: new Date().toISOString(),
  };
}

// Get appropriate images based on car make/model
function getCarImages(make: string, model: string): string[] {
  const carImageMap: Record<string, string[]> = {
    "Toyota-Camry": [
      "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1549399542-7e3f8b83ad38?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=800&h=600&fit=crop",
    ],
    "Toyota-RAV4": [
      "https://images.unsplash.com/photo-1605559424843-9e4c3ca4b7f1?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1549399542-7e3f8b83ad38?w=800&h=600&fit=crop",
    ],
    "Honda-Accord": [
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1521531320519-fad299802b41?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1549399542-7e3f8b83ad38?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=800&h=600&fit=crop",
    ],
    "Honda-CR-V": [
      "https://images.unsplash.com/photo-1606611013016-969c19d14e71?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1549399542-7e3f8b83ad38?w=800&h=600&fit=crop",
    ],
    "Tesla-Model-3": [
      "https://images.unsplash.com/photo-1560958089-b8a63019b94b?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1605559424843-9e4c3ca4b7f1?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
    ],
    "BMW-X5": [
      "https://images.unsplash.com/photo-1615906655593-e59b42d76eeb?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1605559424843-9e4c3ca4b7f1?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
    ],
    "Ford-F-150": [
      "https://images.unsplash.com/photo-1606611013016-969c19d14e71?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1549399542-7e3f8b83ad38?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
    ],
  };

  return (
    carImageMap[`${make}-${model}`] || [
      "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1549399542-7e3f8b83ad38?w=800&h=600&fit=crop",
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=800&h=600&fit=crop",
    ]
  );
}
