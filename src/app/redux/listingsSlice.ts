import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Listing {
  id: number;

  // Pricing & basic info
  listingPrice: number | null;
  otdPrice: number | null;
  mileage: number | null;
  year: number | null;
  make: string | null;
  model: string | null;
  trim: string | null;

  // Newly added fields
  vin: string | null;
  stock: number | null;
  dateAdded: string; // ISO string from Prisma DateTime
  status: string | null;
  inquiries: number;

  // Media
  thumbnailS3: string;
  images: string[];

  // Vehicle specs
  bodyType: string | null;
  fuelType: string | null;
  transmission: string | null;
  driveType: string | null;
  cylinders: string | null;
  seats: number | null;
  exteriorColor: string | null;
  interiorColor: string | null;
  distanceMeter: number | null;

  // Location
  zipcode: string | null;

  // Seller info
  sellerType: string | null;

  // Categorized features
  exteriorFeatures: string[];
  interiorFeatures: string[];
  technologyFeatures: string[];
  safetyFeatures: string[];
  otherFeatures: string[];

  // Combined features (legacy support)
  features: string[];
}


export interface ListingsResponse {
  data: Listing[];
  totalCount: number;
  totalPages: number;
  currentPage: number;
}

const initialState: Listing[] = [];

const listingsSlice = createSlice({
  name: "listings",
  initialState,
  reducers: {
    setListings: (_, action: PayloadAction<Listing[]>) => {
      return action.payload
    },
  },
});

export const { setListings } = listingsSlice.actions;
export const listingsName = listingsSlice.name;
export default listingsSlice.reducer;
