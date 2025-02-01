import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ScreenTimeState {
  hasPermission: boolean;
  restrictedApps: string[];
}

const initialState: ScreenTimeState = {
  hasPermission: false,
  restrictedApps: [],
};

const screenTimeSlice = createSlice({
  name: "screenTime",
  initialState,
  reducers: {
    setPermission: (state, action: PayloadAction<boolean>) => {
      state.hasPermission = action.payload;
    },
    setRestrictedApps: (state, action: PayloadAction<string[]>) => {
      state.restrictedApps = action.payload;
    },
  },
});

export const { setPermission, setRestrictedApps } = screenTimeSlice.actions;
export default screenTimeSlice.reducer;