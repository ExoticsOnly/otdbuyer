import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Listing {
  id: number;
  listingPrice: number | null;
  mileage: number | null;
  model: string;
  otdPrice: number | null;
  thumbnailS3: string;
  images: string[];
  year: number | null;
  make: string | null;
  trim: string | null;
  bodyType: string | null;
  fuelType: string | null;
  transmission: string | null;
  driveType: string | null;
  cylinders: string | null;
  seats: number | null;
  exteriorColor: string | null;
  interiorColor: string | null;
  zipcode: string | null;
  distanceMeter: number | null;
  sellerType: string | null;
  // Categorized features
  exteriorFeatures: string[];
  interiorFeatures: string[];
  technologyFeatures: string[];
  safetyFeatures: string[];
  otherFeatures: string[];
  // Combined for backward compatibility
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
