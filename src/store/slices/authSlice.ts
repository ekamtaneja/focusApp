import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { User, Session } from "@supabase/supabase-js";

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isCompletingSignup: boolean; // Track if user is in the middle of signup flow
}

const initialState: AuthState = {
  user: null,
  session: null,
  isLoading: true, // Start with loading true
  isAuthenticated: false,
  isCompletingSignup: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setAuth: (
      state,
      action: PayloadAction<{ user: User | null; session: Session | null }>,
    ) => {
      state.user = action.payload.user;
      state.session = action.payload.session;
      // Only mark as authenticated if not in the middle of signup
      state.isAuthenticated =
        !!action.payload.user && !state.isCompletingSignup;
      state.isLoading = false;
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },
    setCompletingSignup: (state, action: PayloadAction<boolean>) => {
      state.isCompletingSignup = action.payload;
      // If we're starting signup, make sure isAuthenticated is false even if user exists
      if (action.payload && state.user) {
        state.isAuthenticated = false;
      }
      // If we're finishing signup and have a user, mark as authenticated
      if (!action.payload && state.user) {
        state.isAuthenticated = true;
      }
    },
    logout: (state) => {
      state.user = null;
      state.session = null;
      state.isAuthenticated = false;
      state.isLoading = false;
      state.isCompletingSignup = false;
    },
  },
});

export const { setAuth, setLoading, setCompletingSignup, logout } =
  authSlice.actions;
export default authSlice.reducer;
