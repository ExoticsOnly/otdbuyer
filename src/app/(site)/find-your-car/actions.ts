
const carDatabase: Car[] = [
  {
    make: "Toyota",
    model: "Camry",
    trim: "XLE",
    bodyType: "sedan",
    fuelType: "Gasoline",
    transmission: "Automatic",
    driveType: "FWD",
    cylinders: "4",
    seats: 5,
    exteriorColor: "#FFFFFF",
    interiorColor: "#000000",
    basePrice: 32000,
    year: 2024,
    mileage: 1200,
    zipcode: "90210",
    distanceMeter: 15, // 15 miles away
    features: [
      "heated_seats",
      "apple_carplay",
      "bluetooth",
      "cruise_control",
      "keyless_entry",
    ],
    sellerType: "dealer", 
  },
  {
    make: "Honda",
    model: "Accord",
    trim: "Sport",
    bodyType: "sedan",
    fuelType: "Gasoline",
    transmission: "Automatic",
    driveType: "FWD",
    cylinders: "4",
    seats: 5,
    exteriorColor: "#000000",
    interiorColor: "#000000",
    basePrice: 33000,
    year: 2024,
    mileage: 2400,
    zipcode: "10001",
    distanceMeter: 25,
    features: [
      "heated_seats",
      "sunroof",
      "android_auto",
      "lane_departure_warning",
      "premium_wheels",
    ],
    sellerType: "private", 
  },
  {
    make: "BMW",
    model: "328i",
    trim: "M Sport",
    bodyType: "sedan",
    fuelType: "Gasoline",
    transmission: "Automatic",
    driveType: "RWD",
    cylinders: "4",
    seats: 5,
    exteriorColor: "#FF3232",
    interiorColor: "#000000",
    basePrice: 45000,
    year: 2023,
    mileage: 15000,
    zipcode: "60601",
    distanceMeter: 50,
    features: [
      "leather_seats",
      "heated_seats",
      "sunroof",
      "navigation",
      "memory_seats",
      "premium_audio",
    ],
    sellerType: "dealer", 
  },
  {
    make: "Tesla",
    model: "Model 3",
    trim: "Long Range",
    bodyType: "sedan",
    fuelType: "Electric",
    transmission: "Automatic",
    driveType: "RWD",
    cylinders: "0",
    seats: 5,
    exteriorColor: "#FFFFFF",
    interiorColor: "#FFFFFF",
    basePrice: 42000,
    year: 2024,
    mileage: 3500,
    zipcode: "94102",
    distanceMeter: 120,
    features: [
      "automatic_parking",
      "adaptive_cruise_control",
      "navigation",
      "wifi_hotspot",
      "premium_audio",
    ],
    sellerType: "private", 
  },
  {
    make: "Nissan",
    model: "Altima",
    trim: "SV",
    bodyType: "sedan",
    fuelType: "Gasoline",
    transmission: "CVT",
    driveType: "FWD",
    cylinders: "4",
    seats: 5,
    exteriorColor: "#9E9E9E",
    interiorColor: "#000000",
    basePrice: 28000,
    year: 2023,
    mileage: 18000,
    zipcode: "75201",
    distanceMeter: 200,
    features: ["bluetooth", "cruise_control", "keyless_entry"],
    sellerType: "dealer", 
  },
  {
    make: "Toyota",
    model: "Corolla",
    trim: "LE",
    bodyType: "sedan",
    fuelType: "Gasoline",
    transmission: "Automatic",
    driveType: "FWD",
    cylinders: "4",
    seats: 5,
    exteriorColor: "#008CFF",
    interiorColor: "#9E9E9E",
    basePrice: 22000,
    year: 2022,
    mileage: 28000,
    zipcode: "33101",
    distanceMeter: 75,
    features: ["bluetooth", "cruise_control", "apple_carplay"],
    sellerType: "private", 
  },

  // SUVs - 6 cars
  {
    make: "Toyota",
    model: "RAV4",
    trim: "XLE Hybrid",
    bodyType: "suv",
    fuelType: "Hybrid",
    transmission: "Automatic",
    driveType: "AWD",
    cylinders: "4",
    seats: 5,
    exteriorColor: "#22B800",
    interiorColor: "#000000",
    basePrice: 35000,
    year: 2024,
    mileage: 4200,
    zipcode: "98101",
    distanceMeter: 180,
    features: [
      "3rd_row_seats",
      "leather_seats",
      "navigation",
      "blind_spot_monitor",
      "roof_rack",
    ],
    sellerType: "dealer", 
  },
  {
    make: "Honda",
    model: "CR-V",
    trim: "EX-L",
    bodyType: "suv",
    fuelType: "Gasoline",
    transmission: "Automatic",
    driveType: "AWD",
    cylinders: "4",
    seats: 7,
    exteriorColor: "#FFFFFF",
    interiorColor: "#9E9E9E",
    basePrice: 36000,
    year: 2024,
    mileage: 2800,
    zipcode: "02101",
    distanceMeter: 35,
    features: [
      "power_seats",
      "premium_wheels",
      "adaptive_cruise_control",
      "keyless_entry",
      "sunroof",
    ],
    sellerType: "private", 
  },
  {
    make: "Ford",
    model: "Explorer",
    trim: "Limited",
    bodyType: "suv",
    fuelType: "Gasoline",
    transmission: "Automatic",
    driveType: "4WD",
    cylinders: "6",
    seats: 7,
    exteriorColor: "#000000",
    interiorColor: "#000000",
    basePrice: 38000,
    year: 2023,
    mileage: 16000,
    zipcode: "80202",
    distanceMeter: 250,
    features: [
      "3rd_row_seats",
      "navigation",
      "remote_engine_start",
      "trailer_hitch",
    ],
    sellerType: "dealer", 
  },
  {
    make: "BMW",
    model: "X5",
    trim: "xDrive40i",
    bodyType: "suv",
    fuelType: "Diesel",
    transmission: "Automatic",
    driveType: "AWD",
    cylinders: "6",
    seats: 7,
    exteriorColor: "#FF3232",
    interiorColor: "#FFFFFF",
    basePrice: 62000,
    year: 2024,
    mileage: 5000,
    zipcode: "30303",
    distanceMeter: 90,
    features: [
      "3rd_row_seats",
      "leather_seats",
      "navigation",
      "premium_audio",
      "memory_seats",
      "cooled_seats",
    ],
    sellerType: "private", 
  },
  {
    make: "Nissan",
    model: "Rogue",
    trim: "SL",
    bodyType: "suv",
    fuelType: "Gasoline",
    transmission: "CVT",
    driveType: "AWD",
    cylinders: "4",
    seats: 5,
    exteriorColor: "#9E9E9E",
    interiorColor: "#000000",
    basePrice: 32000,
    year: 2023,
    mileage: 22000,
    zipcode: "85001",
    distanceMeter: 300,
    features: [
      "bluetooth",
      "cruise_control",
      "keyless_entry",
      "adaptive_cruise_control",
    ],
    sellerType: "dealer", 
  },
  {
    make: "Toyota",
    model: "Highlander",
    trim: "XLE",
    bodyType: "suv",
    fuelType: "Gasoline",
    transmission: "Automatic",
    driveType: "AWD",
    cylinders: "6",
    seats: 8,
    exteriorColor: "#008CFF",
    interiorColor: "#000000",
    basePrice: 42000,
    year: 2021,
    mileage: 45000,
    zipcode: "19102",
    distanceMeter: 150,
    features: ["3rd_row_seats", "power_seats", "navigation", "bluetooth"],
    sellerType: "private", 
  },

  // TRUCKS - 3 cars
  {
    make: "Ford",
    model: "F-150",
    trim: "Lariat",
    bodyType: "truck",
    fuelType: "Gasoline",
    transmission: "Automatic",
    driveType: "4WD",
    cylinders: "8",
    seats: 6,
    exteriorColor: "#000000",
    interiorColor: "#9E9E9E",
    basePrice: 48000,
    year: 2024,
    mileage: 8500,
    zipcode: "78701",
    distanceMeter: 220,
    features: [
      "trailer_hitch",
      "navigation",
      "remote_engine_start",
      "bluetooth",
    ],
    sellerType: "dealer", 
  },
  {
    make: "Chevrolet",
    model: "Silverado",
    trim: "LTZ",
    bodyType: "truck",
    fuelType: "Gasoline",
    transmission: "Automatic",
    driveType: "4WD",
    cylinders: "8",
    seats: 6,
    exteriorColor: "#FF3232",
    interiorColor: "#000000",
    basePrice: 46000,
    year: 2023,
    mileage: 19000,
    zipcode: "37201",
    distanceMeter: 280,
    features: ["trailer_hitch", "bluetooth", "cruise_control", "apple_carplay"],
    sellerType: "private", 
  },
  {
    make: "Toyota",
    model: "Tacoma",
    trim: "TRD Sport",
    bodyType: "truck",
    fuelType: "Gasoline",
    transmission: "Manual",
    driveType: "4WD",
    cylinders: "6",
    seats: 5,
    exteriorColor: "#22B800",
    interiorColor: "#000000",
    basePrice: 35000,
    year: 2023,
    mileage: 14000,
    zipcode: "97201",
    distanceMeter: 400,
    features: ["trailer_hitch", "bluetooth", "roof_rack"],
    sellerType: "dealer", 
  },

  // VANS - 2 cars
  {
    make: "Honda",
    model: "Odyssey",
    trim: "EX-L",
    bodyType: "van",
    fuelType: "Gasoline",
    transmission: "Automatic",
    driveType: "FWD",
    cylinders: "6",
    seats: 8,
    exteriorColor: "#9E9E9E",
    interiorColor: "#000000",
    basePrice: 38000,
    year: 2024,
    mileage: 6200,
    zipcode: "89101",
    distanceMeter: 320,
    features: [
      "3rd_row_seats",
      "rear_entertainment",
      "bluetooth",
      "power_seats",
    ],
    sellerType: "private", 
  },
  {
    make: "Chrysler",
    model: "Pacifica",
    trim: "Hybrid Touring L",
    bodyType: "van",
    fuelType: "Hybrid",
    transmission: "Automatic",
    driveType: "FWD",
    cylinders: "6",
    seats: 8,
    exteriorColor: "#008CFF",
    interiorColor: "#9E9E9E",
    basePrice: 45000,
    year: 2023,
    mileage: 12000,
    zipcode: "63101",
    distanceMeter: 450,
    features: [
      "3rd_row_seats",
      "rear_entertainment",
      "navigation",
      "heated_seats",
    ],
    sellerType: "dealer", 
  },

  // COUPE & HATCHBACK - 2 cars
  {
    make: "Honda",
    model: "Civic",
    trim: "Si",
    bodyType: "coupe",
    fuelType: "Gasoline",
    transmission: "Manual",
    driveType: "FWD",
    cylinders: "4",
    seats: 4,
    exteriorColor: "#FF3232",
    interiorColor: "#000000",
    basePrice: 25000,
    year: 2023,
    mileage: 16500,
    zipcode: "92101",
    distanceMeter: 45,
    features: ["apple_carplay", "heated_seats", "keyless_start"],
    sellerType: "private", 
  },
  {
    make: "Mazda",
    model: "3",
    trim: "Premium",
    bodyType: "hatchback",
    fuelType: "Gasoline",
    transmission: "Automatic",
    driveType: "FWD",
    cylinders: "4",
    seats: 5,
    exteriorColor: "#22B800",
    interiorColor: "#000000",
    basePrice: 24000,
    year: 2024,
    mileage: 3100,
    zipcode: "55401",
    distanceMeter: 350,
    features: ["bluetooth", "cruise_control", "apple_carplay"],
    sellerType: "dealer", 
  },

  // CONVERTIBLE - 1 car
  {
    make: "BMW",
    model: "M4",
    trim: "Competition",
    bodyType: "convertible",
    fuelType: "Gasoline",
    transmission: "Automatic",
    driveType: "RWD",
    cylinders: "6",
    seats: 4,
    exteriorColor: "#FFFFFF",
    interiorColor: "#FF3232",
    basePrice: 75000,
    year: 2024,
    mileage: 2500,
    zipcode: "33139",
    distanceMeter: 10,
    features: [
      "leather_seats",
      "heated_seats",
      "navigation",
      "premium_audio",
      "adaptive_cruise_control",
    ],
    sellerType: "private", 
  },
];


interface Car {
  make: string;
  model: string;
  trim: string;
  bodyType: string;
  fuelType: string;
  transmission: string;
  driveType: string;
  cylinders: string;
  seats: number;
  exteriorColor: string;
  interiorColor: string;
  basePrice: number;
  year: number;
  mileage: number;
  zipcode: string;
  distanceMeter: number;
  sellerType: "private" | "dealer"; 
  features?: string[];
}


interface Listing {
  id: number;
  listingPrice: number;
  mileage: number;
  model: string;
  otdPrice: number;
  thumbnailS3: string;
  year: number;
  make: string;
  trim: string;
  bodyType: string;
  fuelType: string;
  transmission: string;
  driveType: string;
  cylinders: string;
  seats: number;
  exteriorColor: string;
  interiorColor: string;
  zipcode: string;
  distanceMeter: number;
  sellerType: "private" | "dealer"; // Added
  features: string[];
}

function generateFakeListings(): Listing[] {
  const listings: Listing[] = [];

  // Generate exactly 1 listing per car (20 total)
  carDatabase.forEach((car: Car, index: number) => {
    // Price calculation with slight variation
    const priceVariation = 0.95 + Math.random() * 0.1;
    const listingPrice = Math.floor(car.basePrice * priceVariation);

    // OTD price (add realistic taxes, fees, and dealer markup)
    const taxRate = 0.085;
    const dealerMarkup = listingPrice * 0.05;
    const registrationFees = 250 + Math.random() * 150;
    const dealerDocFees = 300 + Math.random() * 200;
    const otdPrice = Math.floor(
      listingPrice * (1 + taxRate) +
        dealerMarkup +
        registrationFees +
        dealerDocFees
    );

    listings.push({
      id: index + 1,
      listingPrice,
      mileage: car.mileage,
      model: `${car.year} ${car.make} ${car.model}`,
      otdPrice,
      thumbnailS3: generateCarImageUrl(car.make, car.model, index + 1),
      year: car.year,
      make: car.make,
      trim: car.trim,
      bodyType: car.bodyType,
      fuelType: car.fuelType,
      transmission: car.transmission,
      driveType: car.driveType,
      cylinders: car.cylinders,
      seats: car.seats,
      exteriorColor: car.exteriorColor,
      interiorColor: car.interiorColor,
      zipcode: car.zipcode,
      distanceMeter: car.distanceMeter,
      sellerType: car.sellerType, // Added
      features: car.features || [],
    });

  });

  return listings;
}


// Better image URLs based on car type
function generateCarImageUrl(make: string, model: string, id: number): string {
  const carImages: Record<string, string> = {
    "Toyota-Camry":
      "https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?w=400&h=300&fit=crop",
    "Toyota-Corolla":
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
    "Toyota-Highlander":
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=400&h=300&fit=crop",
    "Toyota-RAV4":
      "https://images.unsplash.com/photo-1581540222194-0def2dda95b8?w=400&h=300&fit=crop",
    "Toyota-Tacoma":
      "https://images.unsplash.com/photo-1606611013016-969c19d14e71?w=400&h=300&fit=crop",
    "Honda-Accord":
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop",
    "Honda-CR-V":
      "https://images.unsplash.com/photo-1606611013016-969c19d14e71?w=400&h=300&fit=crop",
    "Honda-Civic":
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
    "Honda-Odyssey":
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=400&h=300&fit=crop",
    "Ford-Explorer":
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=400&h=300&fit=crop",
    "Ford-F-150":
      "https://images.unsplash.com/photo-1606611013016-969c19d14e71?w=400&h=300&fit=crop",
    "BMW-328i":
      "https://images.unsplash.com/photo-1552820728-8ac41f1ce891?w=400&h=300&fit=crop",
    "BMW-X5":
      "https://images.unsplash.com/photo-1606611013016-969c19d14e71?w=400&h=300&fit=crop",
    "BMW-M4":
      "https://images.unsplash.com/photo-1555215695-3004980ad54e?w=400&h=300&fit=crop",
    "Tesla-Model-3":
      "https://images.unsplash.com/photo-1560958089-b8a63019b94b?w=400&h=300&fit=crop",
    "Nissan-Rogue":
      "https://images.unsplash.com/photo-1605559424843-9e4c3ca4b7f1?w=400&h=300&fit=crop",
    "Nissan-Altima":
      "https://images.unsplash.com/photo-1617654112368-307921291f39?w=400&h=300&fit=crop",
    "Chevrolet-Silverado":
      "https://images.unsplash.com/photo-1606611013016-969c19d14e71?w=400&h=300&fit=crop",
    "Chrysler-Pacifica":
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=400&h=300&fit=crop",
    "Mazda-3":
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
  };

  return (
    carImages[`${make}-${model}`] ||
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&h=300&fit=crop"
  );
}

function applyFilters(listings: any[], filters: Array<Record<string, any>>) {
  return listings.filter((listing) => {
    return filters.every((filter) => {
      const [key, value] = Object.entries(filter)[0];

      switch (key) {
        case "make":
          return listing.make.toLowerCase() === value.toLowerCase();

        case "model":
          return listing.model.toLowerCase().includes(value.toLowerCase());

        case "trim":
          return listing.trim.toLowerCase() === value.toLowerCase();

        case "price":
          if (value.max >= 200000) {
            return listing.otdPrice >= value.min;
          }
          return listing.otdPrice >= value.min && listing.otdPrice <= value.max;

        case "mileage":
          return listing.mileage >= value.min && listing.mileage <= value.max;

        case "year":
          // When max is current year, treat it as "current year or newer"
          if (value.max >= new Date().getFullYear()) {
            return listing.year >= value.min;
          }
          return listing.year >= value.min && listing.year <= value.max;

        case "seats":
          return listing.seats >= value.min && listing.seats <= value.max;

        case "zipcode":
          // Check if the listing zipcode starts with the entered zipcode
          // This allows partial matching (e.g., entering "90" matches "90210")
          return listing.zipcode.startsWith(value);

        case "distanceMeter":
          // When max is 500, treat it as "nationwide" (any distance)
          if (value.max >= 500) {
            return listing.distanceMeter >= value.min;
          }
          return (
            listing.distanceMeter >= value.min &&
            listing.distanceMeter <= value.max
          );

        case "fuelType":
          if (Array.isArray(value)) {
            return value.some(
              (type) => listing.fuelType.toLowerCase() === type.toLowerCase()
            );
          }
          return listing.fuelType.toLowerCase() === value.toLowerCase();

        case "driveType":
          if (Array.isArray(value)) {
            return value.some(
              (type) => listing.driveType.toLowerCase() === type.toLowerCase()
            );
          }
          return listing.driveType.toLowerCase() === value.toLowerCase();

        case "transmission":
          if (Array.isArray(value)) {
            return value.some(
              (type) =>
                listing.transmission.toLowerCase() === type.toLowerCase()
            );
          }
          return listing.transmission.toLowerCase() === value.toLowerCase();

        case "bodyType":
          if (Array.isArray(value)) {
            return value.some(
              (type) => listing.bodyType.toLowerCase() === type.toLowerCase()
            );
          }
          return true;

        case "cylinders":
          if (Array.isArray(value)) {
            return value.includes(listing.cylinders);
          }
          return true;

        case "sellerType":
          return listing.sellerType === value;

        case "exteriorColor":
          if (Array.isArray(value)) {
            return value.some((color) => listing.exteriorColor === color);
          }
          return listing.exteriorColor === value;

        case "interiorColor":
          if (Array.isArray(value)) {
            return value.some((color) => listing.interiorColor === color);
          }
          return listing.interiorColor === value;

        case "exteriorFeatures":
        case "interiorFeatures":
        case "otherFeatures":
        case "technologyFeatures":
        case "safetyFeatures":
          if (Array.isArray(value) && value.length > 0) {
            return value.some((feature) => listing.features.includes(feature));
          }
          return true;

        default:
          return true;
      }
    });
  });
}



export function getListings({
  searchParams,
  pageSize = 9,
}: {
  searchParams: Record<string, string>;
  pageSize?: number;
}) {
  try {
    const page = searchParams?.page ? parseInt(searchParams.page) : 1;

    // Generate fake listings data
    const fakeListings = generateFakeListings();

    // Parse search parameters
    const { searchKeys } = searchParams;

    // Filter listings based on search parameters
    let filteredListings = fakeListings;

    if (searchKeys) {
      try {
        const filters = JSON.parse(decodeURIComponent(searchKeys));
        filteredListings = applyFilters(fakeListings, filters);
      } catch (err) {
        console.error("Error parsing search keys:", err);
      }
    }

    // Calculate pagination using pageSize
    const totalCount = filteredListings.length;
    const totalPages = Math.ceil(totalCount / pageSize);
    const startIndex = (page - 1) * pageSize;
    const paginatedListings = filteredListings.slice(
      startIndex,
      startIndex + pageSize
    );

    return {
      data: paginatedListings,
      totalCount,
      totalPages,
      currentPage: page,
    };
  } catch (err) {
    console.error("Error in getListings:", err);
    return {
      data: [],
      totalCount: 0,
      totalPages: 0,
      currentPage: 1,
    };
  }
}


export function getAllListings() {
  return generateFakeListings();
}
