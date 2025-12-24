import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface ILead {
  createdAt: Date | string;
  email: string;
  id: number;
  followupDate?: string;
  make: string;
  model: string;
  name: string;
  note?: string;
  phone: string;
  priority?: string;
  status: string;
  type: string;
  updatedAt: string;
  userId?: string;
  year: number;
  CarListing: {
    id: number
  }
}

const initialState: ILead[] = [];

const leadsSlice = createSlice({
  name: "leads",
  initialState,
  reducers: {
    setLeads: (_, action: PayloadAction<ILead[]>) => {
      return action.payload;
    },
  },
});

export const { setLeads } = leadsSlice.actions;
export const leadsName = leadsSlice.name;
export default leadsSlice.reducer;
