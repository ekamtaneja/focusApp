import { configureStore } from "@reduxjs/toolkit";
import screenTimeReducer from "./screenTimeSlice";

export const store = configureStore({
  reducer: {
    screenTime: screenTimeReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export default store;