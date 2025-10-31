import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface Notification {
  type: string;
  message: string;
}

const initialState: Notification[] = [];

const notificationSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    addNotification: (state, action: PayloadAction<Notification>) => {
      state.push(action.payload);
    },
    removeNotification: (state) => {
      state.shift();
    },
  },
});

export const { addNotification, removeNotification  } = notificationSlice.actions;
export const notificationName = notificationSlice.name;
export default notificationSlice.reducer;
