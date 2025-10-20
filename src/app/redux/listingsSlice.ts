import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface Listing {
  dateAdded: Date,
  id: number,
  inquiries: number,
  listingPrice: number,
  make: string,
  mileage: number,
  model: string,
  otdPrice: number,
  status: string,
  stock: number,
  vin: string,
  year: number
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
