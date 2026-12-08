"use client";

import type { FormEvent } from "react";
import { useListCategoriesQuery } from "@/store/api/categoriesApi";
import {
  productsApi,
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
  ListingType,
  ProductSortBy,
  ProductStatus,
} from "@/types/api";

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
    dispatch(productsApi.util.invalidateTags(["Products"]));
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

