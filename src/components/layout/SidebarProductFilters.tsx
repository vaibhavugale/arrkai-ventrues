"use client";

import { RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button, Select } from "@/components/ui";
import {
  LISTING_FILTER_OPTIONS,
  SORT_OPTIONS,
  STATUS_FILTER_OPTIONS,
} from "@/lib/productDisplay";
import { useListCategoriesQuery } from "@/store/api/categoriesApi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  resetHomeFilters,
  setHomeCategoryId,
  setHomeListingType,
  setHomeSortBy,
  setHomeStatus,
} from "@/store/slices/homeProductsSlice";
import type { ListingType, ProductSortBy, ProductStatus } from "@/types/api";

/**
 * Sidebar filter and sort controls for the Storefront product listing.
 */
export function SidebarProductFilters() {
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const filters = useAppSelector((state) => state.homeProducts);
  const canFilterByStatus = Boolean(user && user.role !== "BUYER");

  const { data: categoriesData } = useListCategoriesQuery({
    page: 1,
    page_size: 100,
  });

  const categoryOptions = [
    { label: "All Categories", value: "" },
    ...(categoriesData?.items ?? []).map((cat) => ({
      label: cat.name,
      value: cat.id,
    })),
  ];

  const hasActiveFilters =
    Boolean(filters.category_id) ||
    Boolean(filters.listing_type) ||
    (canFilterByStatus && Boolean(filters.status)) ||
    filters.sort_by !== "newest";

  return (
    <div className="pt-4 px-3 border-t border-edge-subtle space-y-3">
      <div className="flex items-center justify-between px-0.5">
        <span className="flex items-center gap-1.5 text-[12px] font-bold text-ink uppercase tracking-wide">
          <SlidersHorizontal className="w-3.5 h-3.5 text-brand" />
          Filters & Sort
        </span>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => dispatch(resetHomeFilters())}
            leftIcon={<RotateCcw className="w-3 h-3" />}
            className="h-6 px-2 text-[11.5px]"
          >
            Reset
          </Button>
        )}
      </div>

      <div className="space-y-2.5">
        <div>
          <label
            htmlFor="sidebar-filter-category"
            className="block text-[11px] font-semibold text-ink-muted mb-1"
          >
            Category
          </label>
          <Select
            id="sidebar-filter-category"
            options={categoryOptions}
            value={filters.category_id}
            onChange={(e) => dispatch(setHomeCategoryId(e.target.value))}
            className="h-9 text-xs"
          />
        </div>

        <div>
          <label
            htmlFor="sidebar-filter-listing-type"
            className="block text-[11px] font-semibold text-ink-muted mb-1"
          >
            Listing Type
          </label>
          <Select
            id="sidebar-filter-listing-type"
            options={LISTING_FILTER_OPTIONS}
            value={filters.listing_type}
            onChange={(e) =>
              dispatch(setHomeListingType(e.target.value as ListingType | ""))
            }
            className="h-9 text-xs"
          />
        </div>

        {canFilterByStatus && (
          <div>
            <label
              htmlFor="sidebar-filter-status"
              className="block text-[11px] font-semibold text-ink-muted mb-1"
            >
              Status
            </label>
            <Select
              id="sidebar-filter-status"
              options={STATUS_FILTER_OPTIONS}
              value={filters.status}
              onChange={(e) =>
                dispatch(setHomeStatus(e.target.value as ProductStatus | ""))
              }
              className="h-9 text-xs"
            />
          </div>
        )}

        <div>
          <label
            htmlFor="sidebar-filter-sort"
            className="block text-[11px] font-semibold text-ink-muted mb-1"
          >
            Sort By
          </label>
          <Select
            id="sidebar-filter-sort"
            options={SORT_OPTIONS}
            value={filters.sort_by}
            onChange={(e) =>
              dispatch(setHomeSortBy(e.target.value as ProductSortBy))
            }
            className="h-9 text-xs"
          />
        </div>
      </div>
    </div>
  );
}
