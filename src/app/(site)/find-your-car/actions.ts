export async function getListings({
  searchParams,
}: {
  searchParams: Record<string, string>;
}) {
  try {
    // Generate fake listings data
    const fakeListings = generateFakeListings();

    // Parse search parameters
    const { page = "1", searchKeys } = searchParams;

    const pageNum = Math.max(1, parseInt(page) || 1);
    const itemsPerPage = 9;
    const startIndex = (pageNum - 1) * itemsPerPage;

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

    // Calculate pagination
    const totalCount = filteredListings.length;
    const totalPages = Math.ceil(totalCount / itemsPerPage);
    const paginatedListings = filteredListings.slice(
      startIndex,
      startIndex + itemsPerPage
    );

    return {
      data: paginatedListings,
      totalCount,
      totalPages,
      currentPage: pageNum,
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

// Realistic car data with market prices
const carDatabase = [
  // 2024 Models (Premium pricing)
  {
    make: "Toyota",
    model: "Camry",
    basePrice: 32000,
    mileageRange: [100, 5000],
    yearVariance: 0,
  },
  {
    make: "Toyota",
    model: "RAV4",
    basePrice: 35000,
    mileageRange: [150, 8000],
    yearVariance: 0,
  },
  {
    make: "Honda",
    model: "Accord",
    basePrice: 33000,
    mileageRange: [200, 6000],
    yearVariance: 0,
  },
  {
    make: "Honda",
    model: "CR-V",
    basePrice: 36000,
    mileageRange: [100, 7000],
    yearVariance: 0,
  },

  // 2023 Models
  {
    make: "Toyota",
    model: "Camry",
    basePrice: 28500,
    mileageRange: [8000, 25000],
    yearVariance: -1,
  },
  {
    make: "Honda",
    model: "Civic",
    basePrice: 25000,
    mileageRange: [10000, 28000],
    yearVariance: -1,
  },
  {
    make: "Ford",
    model: "F-150",
    basePrice: 38000,
    mileageRange: [15000, 35000],
    yearVariance: -1,
  },
  {
    make: "Tesla",
    model: "Model 3",
    basePrice: 42000,
    mileageRange: [5000, 15000],
    yearVariance: -1,
  },

  // 2022 Models
  {
    make: "Toyota",
    model: "Corolla",
    basePrice: 19000,
    mileageRange: [20000, 50000],
    yearVariance: -2,
  },
  {
    make: "Honda",
    model: "Accord",
    basePrice: 26500,
    mileageRange: [25000, 55000],
    yearVariance: -2,
  },
  {
    make: "BMW",
    model: "X5",
    basePrice: 42000,
    mileageRange: [30000, 60000],
    yearVariance: -2,
  },
  {
    make: "Mercedes-Benz",
    model: "C-Class",
    basePrice: 35000,
    mileageRange: [28000, 58000],
    yearVariance: -2,
  },

  // 2021 Models
  {
    make: "Nissan",
    model: "Altima",
    basePrice: 18000,
    mileageRange: [35000, 70000],
    yearVariance: -3,
  },
  {
    make: "Chevrolet",
    model: "Malibu",
    basePrice: 17500,
    mileageRange: [40000, 75000],
    yearVariance: -3,
  },
  {
    make: "Audi",
    model: "A4",
    basePrice: 30000,
    mileageRange: [35000, 65000],
    yearVariance: -3,
  },
  {
    make: "Volkswagen",
    model: "Jetta",
    basePrice: 16000,
    mileageRange: [38000, 72000],
    yearVariance: -3,
  },

  // 2020 Models
  {
    make: "Toyota",
    model: "Highlander",
    basePrice: 32000,
    mileageRange: [50000, 95000],
    yearVariance: -4,
  },
  {
    make: "Honda",
    model: "Pilot",
    basePrice: 28000,
    mileageRange: [52000, 98000],
    yearVariance: -4,
  },
  {
    make: "Ford",
    model: "Explorer",
    basePrice: 24000,
    mileageRange: [55000, 100000],
    yearVariance: -4,
  },
  {
    make: "Nissan",
    model: "Rogue",
    basePrice: 20000,
    mileageRange: [58000, 105000],
    yearVariance: -4,
  },

  // 2019 Models
  {
    make: "Toyota",
    model: "RAV4",
    basePrice: 22000,
    mileageRange: [65000, 120000],
    yearVariance: -5,
  },
  {
    make: "Honda",
    model: "CR-V",
    basePrice: 21000,
    mileageRange: [68000, 125000],
    yearVariance: -5,
  },
  {
    make: "BMW",
    model: "328i",
    basePrice: 20000,
    mileageRange: [70000, 130000],
    yearVariance: -5,
  },
  {
    make: "Audi",
    model: "A6",
    basePrice: 28000,
    mileageRange: [72000, 135000],
    yearVariance: -5,
  },

  // 2018 Models
  {
    make: "Chevrolet",
    model: "Silverado",
    basePrice: 26000,
    mileageRange: [80000, 145000],
    yearVariance: -6,
  },
  {
    make: "Ford",
    model: "F-150",
    basePrice: 28000,
    mileageRange: [85000, 150000],
    yearVariance: -6,
  },
  {
    make: "Tesla",
    model: "Model S",
    basePrice: 35000,
    mileageRange: [60000, 120000],
    yearVariance: -6,
  },
  {
    make: "Mercedes-Benz",
    model: "E-Class",
    basePrice: 32000,
    mileageRange: [75000, 140000],
    yearVariance: -6,
  },

  // 2017 Models
  {
    make: "Honda",
    model: "Odyssey",
    basePrice: 18000,
    mileageRange: [90000, 160000],
    yearVariance: -7,
  },
  {
    make: "Toyota",
    model: "Tacoma",
    basePrice: 21000,
    mileageRange: [95000, 165000],
    yearVariance: -7,
  },
  {
    make: "Nissan",
    model: "Maxima",
    basePrice: 15000,
    mileageRange: [92000, 162000],
    yearVariance: -7,
  },
  {
    make: "Volkswagen",
    model: "Passat",
    basePrice: 13000,
    mileageRange: [88000, 158000],
    yearVariance: -7,
  },
];

function generateFakeListings() {
  const listings = [];
  let id = 1;

  // Generate 2 listings for each car type
  for (let i = 0; i < carDatabase.length; i++) {
    for (let variant = 0; variant < 2; variant++) {
      const car = carDatabase[i];
      const year = new Date().getFullYear() + car.yearVariance;

      // Calculate realistic mileage based on year
      const yearDifference = new Date().getFullYear() - year;
      const avgMileagePerYear = 12000;
      const baselineMileage = yearDifference * avgMileagePerYear;
      const [minVariance, maxVariance] = car.mileageRange;
      const mileage = Math.floor(
        baselineMileage +
          Math.random() * (maxVariance - minVariance) +
          minVariance
      );

      // Price depreciation (realistic depreciation curve)
      const depreciationFactor = Math.pow(0.85, yearDifference);
      const listingPrice = Math.floor(car.basePrice * depreciationFactor);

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
        id,
        listingPrice,
        mileage,
        model: `${year} ${car.make} ${car.model}`,
        otdPrice,
        thumbnailS3: generateCarImageUrl(car.make, car.model, id),
        year,
      });

      id++;
    }
  }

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
    "Honda-Accord":
      "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=400&h=300&fit=crop",
    "Honda-Pilot":
      "https://images.unsplash.com/photo-1606611013016-969c19d14e71?w=400&h=300&fit=crop",
    "Ford-Explorer":
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=400&h=300&fit=crop",
    "BMW-328i":
      "https://images.unsplash.com/photo-1552820728-8ac41f1ce891?w=400&h=300&fit=crop",
    "Mercedes-Benz-E-Class":
      "https://images.unsplash.com/photo-1552820728-8ac41f1ce891?w=400&h=300&fit=crop",
    "Audi-A6":
      "https://images.unsplash.com/photo-1609708536965-32abab405970?w=400&h=300&fit=crop",
    "Tesla-Model-3":
      "https://images.unsplash.com/photo-1560958089-b8a63019b94b?w=400&h=300&fit=crop",
    "Tesla-Model-S":
      "https://images.unsplash.com/photo-1560958089-b8a63019b94b?w=400&h=300&fit=crop",
    "Nissan-Rogue":
      "https://images.unsplash.com/photo-1605559424843-9e4c3ca4b7f1?w=400&h=300&fit=crop",
    "Nissan-Maxima":
      "https://images.unsplash.com/photo-1617654112368-307921291f39?w=400&h=300&fit=crop",
    "Chevrolet-Silverado":
      "https://images.unsplash.com/photo-1606611013016-969c19d14e71?w=400&h=300&fit=crop",
    "Volkswagen-Jetta":
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
    "Volkswagen-Passat":
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=300&fit=crop",
    "Honda-Odyssey":
      "https://images.unsplash.com/photo-1533473359331-35ef7dcb4ee9?w=400&h=300&fit=crop",
    "Toyota-Tacoma":
      "https://images.unsplash.com/photo-1606611013016-969c19d14e71?w=400&h=300&fit=crop",
  };

  return (
    carImages[`${make}-${model}`] ||
    "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?w=400&h=300&fit=crop"
  );
}

// Apply filters to listings
function applyFilters(listings: any[], filters: Array<Record<string, any>>) {
  return listings.filter((listing) => {
    return filters.every((filter) => {
      const [key, value] = Object.entries(filter)[0];

      switch (key) {
        case "make":
          return listing.model.toLowerCase().includes(value.toLowerCase());

        case "model":
          return listing.model.toLowerCase().includes(value.toLowerCase());

        case "trim":
          return listing.model.toLowerCase().includes(value.toLowerCase());

        case "price":
          return listing.otdPrice >= value.min && listing.otdPrice <= value.max;

        case "mileage":
          return listing.mileage >= value.min && listing.mileage <= value.max;

        case "year":
          return listing.year >= value.min && listing.year <= value.max;

        case "zipcode":
          return true;

        default:
          return true;
      }
    });
  });
}
