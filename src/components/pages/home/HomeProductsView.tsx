"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  PaginationBar,
  Select,
  TextInput,
} from "@/components/ui";
import {
  LISTING_FILTER_OPTIONS,
  LISTING_LABELS,
  SORT_OPTIONS,
  STATUS_BADGE_VARIANT,
  STATUS_FILTER_OPTIONS,
  formatProductPricing,
} from "@/lib/productDisplay";
import { useListCategoriesQuery } from "@/store/api/categoriesApi";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import {
  useAiSearchProductsQuery,
  useGetProductByIdQuery,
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
  Product,
  ProductSortBy,
  ProductStatus,
} from "@/types/api";

function ProductQuickViewModal({
  productId,
  categoryName,
  onClose,
}: {
  productId: string;
  categoryName?: string;
  onClose: () => void;
}) {
  const { data: product, isLoading, error } = useGetProductByIdQuery(productId);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);

  const primaryImage =
    product?.images.find((img) => img.is_primary) ?? product?.images[0];
  const displayImage = selectedImageUrl ?? primaryImage?.image_url ?? null;
  const specEntries = Object.entries(product?.specifications ?? {});

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Product details"
      className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={onClose}
    >
      <Card
        variant="panel"
        className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            {categoryName && (
              <p className="text-[11.5px] font-semibold uppercase tracking-wide text-brand">
                {categoryName}
              </p>
            )}
            <h2 className="text-[19px] font-bold text-ink mt-0.5">
              {product?.title ?? "Product Details"}
            </h2>
          </div>
          <Button
            variant="secondary"
            size="icon-sm"
            onClick={onClose}
            aria-label="Close product details"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {isLoading ? (
          <p className="text-[13.5px] text-ink-muted py-6">
            Loading product details...
          </p>
        ) : error ? (
          <Alert variant="error">
            {getRtkErrorMessage(error, "Failed to load product details.")}
          </Alert>
        ) : product ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-2.5">
                <div className="h-60 rounded-xl border border-edge bg-surface-muted overflow-hidden flex items-center justify-center">
                  {displayImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={displayImage}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package className="w-10 h-10 text-ink-subtle" />
                  )}
                </div>

                {product.images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {product.images.map((img, idx) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setSelectedImageUrl(img.image_url)}
                        className={`w-14 h-14 rounded-lg border overflow-hidden shrink-0 cursor-pointer transition-colors ${
                          displayImage === img.image_url
                            ? "border-brand ring-2 ring-brand/20"
                            : "border-edge hover:border-ink-muted"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.image_url}
                          alt={`${product.title} thumbnail ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">
                    {LISTING_LABELS[product.listing_type]}
                  </Badge>
                  <Badge variant={product.stock > 0 ? "success" : "danger"}>
                    {product.stock > 0
                      ? `In Stock (${product.stock})`
                      : "Out of Stock"}
                  </Badge>
                </div>

                <p className="text-[20px] font-bold text-ink">
                  {formatProductPricing(product)}
                </p>

                {product.min_bid_increment && (
                  <p className="text-xs text-ink-muted">
                    Minimum bid increment:{" "}
                    <strong className="text-ink">
                      {product.min_bid_increment}
                    </strong>
                  </p>
                )}

                <p className="text-[13.5px] text-ink-secondary leading-relaxed">
                  {product.description}
                </p>
              </div>
            </div>

            {specEntries.length > 0 && (
              <div className="border-t border-edge-subtle pt-4">
                <h3 className="text-[13px] font-bold text-ink mb-2.5">
                  Specifications
                </h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-[13px]">
                  {specEntries.map(([key, val]) => (
                    <div
                      key={key}
                      className="rounded-lg bg-surface-subtle border border-edge-subtle px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <dt className="text-ink-muted capitalize">{key}</dt>
                      <dd className="font-semibold text-ink text-right">
                        {String(val)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>
        ) : null}
      </Card>
    </div>
  );
}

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
 * Public e-commerce product grid rendered on `/`, using AI search for queries and Redux filters for browsing.
 */
export function HomeProductsView() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const filters = useAppSelector((state) => state.homeProducts);
  const canManageProducts = Boolean(user && user.role !== "BUYER");

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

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

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    dispatch(setHomeSearch(filters.draftSearch));
  };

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

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
            Explore Products
          </h1>
          <p className="text-[13.5px] text-ink-muted">
            {isAiSearchActive && aiQuery.data
              ? `${aiQuery.data.total} ${aiQuery.data.total === 1 ? "result" : "results"} for "${aiQuery.data.query}"`
              : data
                ? `${data.total} ${data.total === 1 ? "product" : "products"} available`
                : "Browse fixed-price and auction listings"}
          </p>
        </div>

        {canManageProducts && (
          <Button
            variant="primary"
            onClick={() => router.push("/dashboard/products/new")}
            leftIcon={<Plus className="w-3.5 h-3.5" />}
          >
            Create Product
          </Button>
        )}
      </div>

      <Card className="p-4 space-y-3.5">
        <form
          onSubmit={handleSearchSubmit}
          className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
        >
          <div className="relative flex-1">
            <Search
              className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              strokeWidth={1.9}
            />
            <TextInput
              type="text"
              role="searchbox"
              aria-label="Search products with AI"
              placeholder='Search products with AI (e.g. "gaming laptop under 1000")...'
              value={filters.draftSearch}
              onChange={(e) => dispatch(setHomeDraftSearch(e.target.value))}
              className="pl-10 pr-9"
            />
            {filters.draftSearch && (
              <button
                type="button"
                onClick={() => dispatch(setHomeSearch(""))}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-muted hover:text-ink transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          <Button
            type="submit"
            variant="primary"
            disabled={isAiSearchActive && loading}
            leftIcon={<Sparkles className="w-3.5 h-3.5" />}
          >
            Search
          </Button>
        </form>

        <div className="pt-3 border-t border-edge-subtle flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-muted mr-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-brand" />
            Filters:
          </span>

          <div className="w-full sm:w-44">
            <Select
              aria-label="Filter by category"
              options={categoryOptions}
              value={filters.category_id}
              onChange={(e) => dispatch(setHomeCategoryId(e.target.value))}
              className="h-9 text-xs"
            />
          </div>

          <div className="w-full sm:w-44">
            <Select
              aria-label="Filter by listing type"
              options={LISTING_FILTER_OPTIONS}
              value={filters.listing_type}
              onChange={(e) =>
                dispatch(setHomeListingType(e.target.value as ListingType | ""))
              }
              className="h-9 text-xs"
            />
          </div>

          {canManageProducts && (
            <div className="w-full sm:w-36">
              <Select
                aria-label="Filter by status"
                options={STATUS_FILTER_OPTIONS}
                value={filters.status}
                onChange={(e) =>
                  dispatch(setHomeStatus(e.target.value as ProductStatus | ""))
                }
                className="h-9 text-xs"
              />
            </div>
          )}

          <div className="w-full sm:w-44">
            <Select
              aria-label="Sort products"
              options={SORT_OPTIONS}
              value={filters.sort_by}
              onChange={(e) =>
                dispatch(setHomeSortBy(e.target.value as ProductSortBy))
              }
              className="h-9 text-xs"
            />
          </div>

          {hasActiveFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => dispatch(resetHomeFilters())}
              leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              className="h-9 text-xs ml-auto"
            >
              Reset
            </Button>
          )}
        </div>
      </Card>

        {isAiSearchActive && aiQuery.data && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-edge bg-surface-subtle/60 px-3.5 py-2 text-xs">
            <Badge
              variant={
                aiQuery.data.search_mode === "semantic" ? "brand" : "neutral"
              }
            >
              <Sparkles className="w-3 h-3 mr-1" />
              {aiQuery.data.search_mode === "semantic"
                ? "AI Semantic Search"
                : "Keyword Fallback"}
            </Badge>
            {aiFilterChips.map((chip) => (
              <Badge key={chip} variant="neutral">
                {chip}
              </Badge>
            ))}
          </div>
        )}

        {error && (
          <Alert variant="error">
            {getRtkErrorMessage(error, "Failed to load products.")}
          </Alert>
        )}

        {loading && !data ? (
          <Card className="p-10 text-center text-[13.5px] text-ink-muted">
            {isAiSearchActive
              ? "Searching products with AI..."
              : "Loading products..."}
          </Card>
        ) : !data || data.items.length === 0 ? (
          <Card className="p-10 text-center space-y-3">
            <p className="text-[13.5px] text-ink-muted">
              {isAiSearchActive
                ? `No products matched "${submittedSearch}".`
                : "No products matched your selected filters."}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {isAiSearchActive && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => dispatch(setHomeSearch(""))}
                  leftIcon={<X className="w-3.5 h-3.5" />}
                >
                  Clear Search
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => dispatch(resetHomeFilters())}
                leftIcon={<RotateCcw className="w-3.5 h-3.5" />}
              >
                Reset Filters
              </Button>
            </div>
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {data.items.map((product) => {
                const primaryImage =
                  product.images.find((img) => img.is_primary) ??
                  product.images[0];
                const categoryName = categoryNamesById.get(product.category_id);

                return (
                  <Card
                    key={product.id}
                    className="overflow-hidden flex flex-col justify-between hover:border-brand/40 transition-colors"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => router.push(`/products/${product.id}`)}
                        className="relative w-full h-52 bg-surface-muted border-b border-edge flex items-center justify-center overflow-hidden cursor-pointer group"
                      >
                        {primaryImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={primaryImage.image_url}
                            alt={product.title}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                          />
                        ) : (
                          <Package className="w-10 h-10 text-ink-subtle" />
                        )}
                        <div className="absolute top-2.5 left-2.5">
                          {canManageProducts ? (
                            <Badge
                              variant={STATUS_BADGE_VARIANT[product.status]}
                              className="bg-surface/95"
                            >
                              {product.status}
                            </Badge>
                          ) : (
                            <Badge
                              variant={
                                product.stock > 0 ? "success" : "danger"
                              }
                              className="bg-surface/95"
                            >
                              {product.stock > 0 ? "In Stock" : "Out of Stock"}
                            </Badge>
                          )}
                        </div>
                        <div className="absolute top-2.5 right-2.5">
                          <Badge variant="neutral" className="bg-surface/95">
                            {LISTING_LABELS[product.listing_type]}
                          </Badge>
                        </div>
                      </button>

                      <div className="p-4 space-y-1.5">
                        {categoryName && (
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-brand">
                            {categoryName}
                          </p>
                        )}
                        <h3 className="text-[15.5px] font-bold text-ink line-clamp-1">
                          {product.title}
                        </h3>
                        <p className="text-[12.5px] text-ink-muted line-clamp-2 min-h-[36px]">
                          {product.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 py-3 border-t border-edge-subtle bg-surface-subtle/40 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[14px] font-bold text-ink truncate">
                          {formatProductPricing(product)}
                        </p>
                        <p className="text-[11.5px] text-ink-muted">
                          Stock: {product.stock}
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => router.push(`/products/${product.id}`)}
                          leftIcon={<Eye className="w-3.5 h-3.5" />}
                        >
                          View
                        </Button>
                        {canManageProducts && (
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() =>
                              router.push(`/dashboard/products/${product.id}`)
                            }
                            aria-label={`Edit ${product.title}`}
                            title="Edit product"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            <PaginationBar
              page={data.page}
              totalPages={data.total_pages}
              total={data.total}
              pageSize={filters.page_size}
              loading={loading}
              onPageChange={(nextPage) => dispatch(setHomePage(nextPage))}
              onPageSizeChange={(nextSize) => dispatch(setHomePageSize(nextSize))}
            />
          </>
        )}

      {selectedProduct && (
        <ProductQuickViewModal
          productId={selectedProduct.id}
          categoryName={categoryNamesById.get(selectedProduct.category_id)}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
