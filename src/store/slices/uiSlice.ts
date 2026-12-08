import { createSlice } from "@reduxjs/toolkit";

export interface UiState {
  sidebarCollapsed: boolean;
  masterDataExpanded: boolean;
}

const initialState: UiState = {
  sidebarCollapsed: false,
  masterDataExpanded: true,
};

const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
    toggleMasterData(state) {
      state.masterDataExpanded = !state.masterDataExpanded;
    },
  },
});

export const { toggleSidebar, toggleMasterData } = uiSlice.actions;

export default uiSlice.reducer;
