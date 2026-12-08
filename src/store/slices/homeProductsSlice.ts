import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { ListingType, ProductSortBy, ProductStatus } from "@/types/api";

export interface HomeProductFiltersState {
  search: string;
  draftSearch: string;
  category_id: string;
  listing_type: ListingType | "";
  status: ProductStatus | "";
  sort_by: ProductSortBy;
  page: number;
  page_size: number;
}

const initialState: HomeProductFiltersState = {
  search: "",
  draftSearch: "",
  category_id: "",
  listing_type: "",
  status: "",
  sort_by: "newest",
  page: 1,
  page_size: 12,
};

const homeProductsSlice = createSlice({
  name: "homeProducts",
  initialState,
  reducers: {
    setHomeDraftSearch(state, action: PayloadAction<string>) {
      state.draftSearch = action.payload;
    },
    setHomeSearch(state, action: PayloadAction<string>) {
      const normalized = action.payload.trim();
      state.search = normalized;
      state.draftSearch = normalized;
      state.page = 1;
    },
    setHomeCategoryId(state, action: PayloadAction<string>) {
      state.category_id = action.payload;
      state.page = 1;
    },
    setHomeListingType(state, action: PayloadAction<ListingType | "">) {
      state.listing_type = action.payload;
      state.page = 1;
    },
    setHomeStatus(state, action: PayloadAction<ProductStatus | "">) {
      state.status = action.payload;
      state.page = 1;
    },
    setHomeSortBy(state, action: PayloadAction<ProductSortBy>) {
      state.sort_by = action.payload;
      state.page = 1;
    },
    setHomePageSize(state, action: PayloadAction<number>) {
      state.page_size = action.payload;
      state.page = 1;
    },
    setHomePage(state, action: PayloadAction<number>) {
      state.page = action.payload;
    },
    resetHomeFilters() {
      return initialState;
    },
  },
});

export const {
  setHomeDraftSearch,
  setHomeSearch,
  setHomeCategoryId,
  setHomeListingType,
  setHomeStatus,
  setHomeSortBy,
  setHomePageSize,
  setHomePage,
  resetHomeFilters,
} = homeProductsSlice.actions;

export default homeProductsSlice.reducer;

