"use client";

import type { FormEvent } from "react";
import { LISTING_LABELS } from "@/lib/productDisplay";
import { useListCategoriesQuery } from "@/store/api/categoriesApi";
import {
  useAiSearchProductsQuery,
  useListProductsQuery,
} from "@/store/api/productsApi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  resetHomeFilters,
  setHomeCategoryId,
  setHomeDraftSearch,
  setHomeListingType,
  setHomePage,
  setHomePageSize,
  setHomeSearch,
  setHomeSortBy,
  setHomeStatus,
} from "@/store/slices/homeProductsSlice";
import type {
  AISearchFilters,
  ListingType,
  ProductSortBy,
  ProductStatus,
} from "@/types/api";

function buildAiFilterChips(aiFilters: AISearchFilters): string[] {
  const chips: string[] = [];
  if (aiFilters.category) chips.push(`Category: ${aiFilters.category}`);
  if (aiFilters.listing_type) {
    const label =
      LISTING_LABELS[aiFilters.listing_type as ListingType] ??
      aiFilters.listing_type;
    chips.push(`Type: ${label}`);
  }
  if (aiFilters.min_price != null) chips.push(`Min: ${aiFilters.min_price}`);
  if (aiFilters.max_price != null) chips.push(`Max: ${aiFilters.max_price}`);
  if (aiFilters.sort_by) chips.push(`Sort: ${aiFilters.sort_by}`);
  return chips;
}

/**
 * Encapsulates storefront product browsing, AI search, category lookup, and filter actions.
 */
export function useStorefrontProducts() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const filters = useAppSelector((state) => state.homeProducts);
  const canManageProducts = Boolean(user && user.role !== "BUYER");

  const { data: categoriesData } = useListCategoriesQuery({
    page: 1,
    page_size: 100,
  });

  const submittedSearch = filters.search.trim();
  const isAiSearchActive = Boolean(submittedSearch);

  const listQuery = useListProductsQuery(
    {
      page: filters.page,
      page_size: filters.page_size,
      category_id: filters.category_id,
      listing_type: filters.listing_type,
      sort_by: filters.sort_by,
      search: "",
      status: canManageProducts ? filters.status : "ACTIVE",
    },
    { skip: isAiSearchActive },
  );

  const aiQuery = useAiSearchProductsQuery(
    {
      query: submittedSearch,
      page: filters.page,
      page_size: filters.page_size,
    },
    { skip: !isAiSearchActive },
  );

  const data = isAiSearchActive ? aiQuery.data : listQuery.data;
  const error = isAiSearchActive ? aiQuery.error : listQuery.error;
  const loading = isAiSearchActive
    ? aiQuery.isLoading || aiQuery.isFetching
    : listQuery.isLoading || listQuery.isFetching;

  const aiFilterChips =
    isAiSearchActive && aiQuery.data
      ? buildAiFilterChips(aiQuery.data.filters)
      : [];

  const categoryNamesById = new Map(
    (categoriesData?.items ?? []).map((cat) => [cat.id, cat.name]),
  );

  const categoryOptions = [
    { label: "All Categories", value: "" },
    ...(categoriesData?.items ?? []).map((cat) => ({
      label: cat.name,
      value: cat.id,
    })),
  ];

  const hasActiveFilters =
    Boolean(filters.search) ||
    Boolean(filters.category_id) ||
    Boolean(filters.listing_type) ||
    (canManageProducts && Boolean(filters.status)) ||
    filters.sort_by !== "newest";

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(setHomeSearch(filters.draftSearch));
  };

  return {
    filters,
    canManageProducts,
    isAiSearchActive,
    submittedSearch,
    data,
    aiData: aiQuery.data,
    error,
    loading,
    aiFilterChips,
    categoryNamesById,
    categoryOptions,
    hasActiveFilters,
    handleSearchSubmit,
    setDraftSearch: (value: string) => dispatch(setHomeDraftSearch(value)),
    clearSearch: () => dispatch(setHomeSearch("")),
    setCategoryId: (value: string) => dispatch(setHomeCategoryId(value)),
    setListingType: (value: ListingType | "") =>
      dispatch(setHomeListingType(value)),
    setStatus: (value: ProductStatus | "") => dispatch(setHomeStatus(value)),
    setSortBy: (value: ProductSortBy) => dispatch(setHomeSortBy(value)),
    setPage: (page: number) => dispatch(setHomePage(page)),
    setPageSize: (size: number) => dispatch(setHomePageSize(size)),
    resetFilters: () => dispatch(resetHomeFilters()),
  };
}

