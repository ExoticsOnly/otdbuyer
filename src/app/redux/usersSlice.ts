import { createSlice, PayloadAction } from "@reduxjs/toolkit";

// import { IUser } from ";


const initialState: {
  currentUser: Partial<any>;
  users: any[];
} = {
  currentUser: {},
  users: [],
};

const usersSlice = createSlice({
  name: "users",
  initialState,
  reducers: {
    setCurrentUser: (state, action: PayloadAction<any>) => {
      state.currentUser = action.payload;
      return state;
    },
    setUsers: (state, action: PayloadAction<any[]>) => {
      state.users = action.payload;
      return state;
    },
  },
});

export const { setCurrentUser, setUsers } = usersSlice.actions;
export const usersName = usersSlice.name;
export default usersSlice.reducer;
