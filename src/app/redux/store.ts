import { configureStore, combineReducers } from "@reduxjs/toolkit";
import notificationReducer, { notificationName } from "./notificationSlice"
import leadsReducer, { leadsName } from "./leadsSlice";
import listingsReducer, { listingsName } from "./listingsSlice";
import usersReducer, { usersName } from "./usersSlice";

const rootReducer = combineReducers({
  [leadsName]: leadsReducer,
  [listingsName]: listingsReducer,
  [notificationName]: notificationReducer,
  [usersName]: usersReducer,
});

const store = configureStore({
  reducer: rootReducer,
  devTools: process.env.NODE_ENV !== 'production',
});

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch

export default store;