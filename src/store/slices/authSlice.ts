import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { tokenStorage } from "@/lib/tokenStorage";
import type { TokenPair, UserResponse } from "@/types/api";

export interface AuthState {
  user: UserResponse | null;
  accessToken: string | null;
  refreshToken: string | null;
  isInitialized: boolean;
}

const initialState: AuthState = {
  user: null,
  accessToken: null,
  refreshToken: null,
  isInitialized: false,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    hydrateTokens(state) {
      state.accessToken = tokenStorage.getAccess();
      state.refreshToken = tokenStorage.getRefresh();
    },
    setCredentials(
      state,
      action: PayloadAction<{ tokens?: TokenPair; user?: UserResponse | null }>,
    ) {
      if (action.payload.tokens) {
        tokenStorage.setTokens(action.payload.tokens);
        state.accessToken = action.payload.tokens.access_token;
        state.refreshToken = action.payload.tokens.refresh_token;
      }
      if (action.payload.user !== undefined) {
        state.user = action.payload.user;
      }
    },
    setUser(state, action: PayloadAction<UserResponse | null>) {
      state.user = action.payload;
    },
    setInitialized(state, action: PayloadAction<boolean>) {
      state.isInitialized = action.payload;
    },
    clearAuth(state) {
      tokenStorage.clear();
      state.user = null;
      state.accessToken = null;
      state.refreshToken = null;
      state.isInitialized = true;
    },
  },
});

export const {
  hydrateTokens,
  setCredentials,
  setUser,
  setInitialized,
  clearAuth,
} = authSlice.actions;

export default authSlice.reducer;

