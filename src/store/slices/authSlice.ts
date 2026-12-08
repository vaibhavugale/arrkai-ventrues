import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { accessTokenStorage } from "@/lib/tokenStorage";
import type { UserResponse } from "@/types/api";

export interface AuthState {
  user: UserResponse | null;
  accessToken: string | null;
  isInitialized: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  isInitialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    hydrateAccessToken(state) {
      state.accessToken = accessTokenStorage.getAccessToken();
    },
    setAccessToken(state, action: PayloadAction<string>) {
      accessTokenStorage.setAccessToken(action.payload);
      state.accessToken = action.payload;
    },
    setUser(state, action: PayloadAction<UserResponse | null>) {
      state.user = action.payload;
    },
    setInitialized(state, action: PayloadAction<boolean>) {
      state.isInitialized = action.payload;
    },
    clearAuth(state) {
      accessTokenStorage.clearAccessToken();
      state.user = null;
      state.accessToken = null;
      state.isInitialized = true;
    },
    logout(state) {
      accessTokenStorage.markSignedOut();
      state.user = null;
      state.accessToken = null;
      state.isInitialized = true;
    },
  },
});

export const {
  hydrateAccessToken,
  setAccessToken,
  setUser,
  setInitialized,
  clearAuth,
  logout,
} = authSlice.actions;

export default authSlice.reducer;
