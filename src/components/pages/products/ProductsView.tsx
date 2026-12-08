"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Package, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import {
  Alert,
  Badge,
  Breadcrumb,
  Button,
  Card,
  PageHeader,
  Select,
  TextInput,
  type BadgeVariant,
} from "@/components/ui";
import { useListCategoriesQuery } from "@/store/api/categoriesApi";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import {
  useDeleteProductMutation,
  useListProductsQuery,
} from "@/store/api/productsApi";
import { useAppSelector } from "@/store/hooks";
import type {
  ListingType,
  Product,
  ProductSortBy,
  ProductStatus,
} from "@/types/api";

const PAGE_SIZE = 10;

const LISTING_FILTER_OPTIONS = [
  { label: "All Listing Types", value: "" },
  { label: "Fixed Price", value: "FIXED_PRICE" },
  { label: "Auction", value: "AUCTION" },
  { label: "Auction + Buy Now", value: "AUCTION_WITH_BUY_NOW" },
];

const STATUS_FILTER_OPTIONS = [
  { label: "All Status", value: "" },
  { label: "Active", value: "ACTIVE" },
  { label: "Draft", value: "DRAFT" },
  { label: "Inactive", value: "INACTIVE" },
];

const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

const STATUS_BADGE_VARIANT: Record<ProductStatus, BadgeVariant> = {
  ACTIVE: "success",
  DRAFT: "neutral",
  INACTIVE: "danger",
};

const LISTING_LABELS: Record<ListingType, string> = {
  FIXED_PRICE: "Fixed Price",
  AUCTION: "Auction",
  AUCTION_WITH_BUY_NOW: "Auction + Buy Now",
};

function formatProductPricing(product: Product): string {
  if (product.listing_type === "FIXED_PRICE") {
    return product.price ? `${product.price}` : "—";
  }
  if (product.listing_type === "AUCTION_WITH_BUY_NOW") {
    return `Start ${product.starting_price ?? "—"} / Buy ${product.buy_now_price ?? "—"}`;
  }
  return `Start ${product.starting_price ?? "—"}`;
}

/**
 * Products catalog page view powered by RTK Query and Next.js App Router navigation.
 */
export function ProductsView() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const canManageProducts = user?.role !== "BUYER";

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [listingFilter, setListingFilter] = useState<ListingType | "">("");
  const [statusFilter, setStatusFilter] = useState<ProductStatus | "">("");
  const [sortBy, setSortBy] = useState<ProductSortBy>("newest");
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: categoriesData } = useListCategoriesQuery({
    page: 1,
    page_size: 100,
  });

  const { data, isLoading, isFetching, error, refetch } = useListProductsQuery({
    page,
    page_size: PAGE_SIZE,
    search: appliedSearch,
    category_id: categoryFilter,
    listing_type: listingFilter,
    status: statusFilter,
    sort_by: sortBy,
  });

  const categoryFilterOptions = [
    { label: "All Categories", value: "" },
    ...(categoriesData?.items ?? []).map((cat) => ({
      label: cat.name,
      value: cat.id,
    })),
  ];

  const categoryNamesById = new Map(
    (categoriesData?.items ?? []).map((cat) => [cat.id, cat.name]),
  );

  const [deleteProduct] = useDeleteProductMutation();

  const handleSoftDelete = async (product: Product) => {
    setActionError(null);
    setDeletingId(product.id);
    try {
      await deleteProduct(product.id).unwrap();
    } catch (err) {
      setActionError(getRtkErrorMessage(err, "Failed to delete product."));
    } finally {
      setDeletingId(null);
    }
  };

  const loading = isLoading || isFetching;
  const displayedError =
    actionError ??
    (error ? getRtkErrorMessage(error, "Failed to load products.") : null);

  return (
    <div className="flex flex-col h-full">
      <div className="px-7 pt-5 pb-3 border-b border-edge-divider">
        <Breadcrumb items={[{ label: "Products", active: true }]} />
      </div>

      <div className="px-7 pt-4 pb-8 space-y-5">
        <PageHeader
          title="Products"
          subtitle="Manage fixed price and auction product listings"
          actions={
            <>
              <Button
                variant="secondary"
                onClick={() => void refetch()}
                disabled={loading}
                leftIcon={
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
                  />
                }
              >
                Refresh
              </Button>
              {canManageProducts && (
                <Button
                  variant="primary"
                  onClick={() => router.push("/products/new")}
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  Create Product
                </Button>
              )}
            </>
          }
        />

        {displayedError && <Alert variant="error">{displayedError}</Alert>}

        <Card className="p-5 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setAppliedSearch(search);
            }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-3"
          >
            <div className="lg:col-span-4 flex gap-2">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <TextInput
                  type="search"
                  placeholder="Search title or description..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <Button type="submit" variant="secondary">
                Search
              </Button>
            </div>

            <div className="lg:col-span-2">
              <Select
                aria-label="Filter by category"
                options={categoryFilterOptions}
                value={categoryFilter}
                onChange={(e) => {
                  setPage(1);
                  setCategoryFilter(e.target.value);
                }}
              />
            </div>

            <div className="lg:col-span-2">
              <Select
                aria-label="Filter by listing type"
                options={LISTING_FILTER_OPTIONS}
                value={listingFilter}
                onChange={(e) => {
                  setPage(1);
                  setListingFilter(e.target.value as ListingType | "");
                }}
              />
            </div>

            <div className="lg:col-span-2">
              <Select
                aria-label="Filter by status"
                options={STATUS_FILTER_OPTIONS}
                value={statusFilter}
                onChange={(e) => {
                  setPage(1);
                  setStatusFilter(e.target.value as ProductStatus | "");
                }}
              />
            </div>

            <div className="lg:col-span-2">
              <Select
                aria-label="Sort products"
                options={SORT_OPTIONS}
                value={sortBy}
                onChange={(e) => {
                  setPage(1);
                  setSortBy(e.target.value as ProductSortBy);
                }}
              />
            </div>
          </form>

          <div className="overflow-x-auto border border-edge rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-edge bg-surface-subtle text-[12px] font-semibold text-ink-muted">
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Listing Type</th>
                  <th className="py-3 px-4">Pricing</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4">Status</th>
                  {canManageProducts && (
                    <th className="py-3 px-4 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-edge-subtle text-[13.5px]">
                {loading && !data ? (
                  <tr>
                    <td
                      colSpan={canManageProducts ? 6 : 5}
                      className="py-8 text-center text-ink-muted"
                    >
                      Loading products...
                    </td>
                  </tr>
                ) : !data || data.items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={canManageProducts ? 6 : 5}
                      className="py-8 text-center text-ink-muted"
                    >
                      No products matched your filters.
                    </td>
                  </tr>
                ) : (
                  data.items.map((product) => {
                    const primaryImage =
                      product.images.find((img) => img.is_primary) ??
                      product.images[0];

                    return (
                      <tr
                        key={product.id}
                        className="hover:bg-surface-subtle/60 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg border border-edge bg-surface-muted overflow-hidden flex items-center justify-center shrink-0">
                              {primaryImage ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={primaryImage.image_url}
                                  alt={product.title}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <Package className="w-4 h-4 text-ink-muted" />
                              )}
                            </div>
                            <div className="min-w-0 max-w-[260px]">
                              <p className="font-semibold text-ink truncate">
                                {product.title}
                              </p>
                              <p className="text-[12px] text-ink-muted truncate">
                                {categoryNamesById.get(product.category_id)
                                  ? `${categoryNamesById.get(product.category_id)} · ${product.description}`
                                  : product.description}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="neutral">
                            {LISTING_LABELS[product.listing_type]}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-[13px] font-medium text-ink">
                          {formatProductPricing(product)}
                        </td>
                        <td className="py-3 px-4 text-[13px] text-ink">
                          {product.stock}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={STATUS_BADGE_VARIANT[product.status]}>
                            {product.status}
                          </Badge>
                        </td>
                        {canManageProducts && (
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  router.push(`/products/${product.id}`)
                                }
                                leftIcon={<Pencil className="w-3.5 h-3.5" />}
                              >
                                Edit
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                disabled={deletingId === product.id}
                                onClick={() => void handleSoftDelete(product)}
                                aria-label={`Delete ${product.title}`}
                                title="Delete product"
                                className="text-danger-text"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </Button>
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {data && (
            <div className="flex flex-wrap items-center justify-between gap-3 text-[12.5px] text-ink-muted pt-1">
              <span>
                Showing page <strong className="text-ink">{data.page}</strong>{" "}
                of <strong className="text-ink">{data.total_pages}</strong> (
                {data.total} total)
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1 || loading}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= data.total_pages || loading}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

