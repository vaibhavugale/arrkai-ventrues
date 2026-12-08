import type { BadgeVariant } from "@/components/ui";
import type { ListingType, Product, ProductStatus } from "@/types/api";

export const STATUS_BADGE_VARIANT: Record<ProductStatus, BadgeVariant> = {
  ACTIVE: "success",
  DRAFT: "neutral",
  INACTIVE: "danger",
};

export const LISTING_LABELS: Record<ListingType, string> = {
  FIXED_PRICE: "Fixed Price",
  AUCTION: "Auction",
  AUCTION_WITH_BUY_NOW: "Auction + Buy Now",
};

export const LISTING_FILTER_OPTIONS = [
  { label: "All Listing Types", value: "" },
  { label: "Fixed Price", value: "FIXED_PRICE" },
  { label: "Auction", value: "AUCTION" },
  { label: "Auction + Buy Now", value: "AUCTION_WITH_BUY_NOW" },
];

export const STATUS_FILTER_OPTIONS = [
  { label: "All Status", value: "" },
  { label: "Active", value: "ACTIVE" },
  { label: "Draft", value: "DRAFT" },
  { label: "Inactive", value: "INACTIVE" },
];

export const SORT_OPTIONS = [
  { label: "Newest", value: "newest" },
  { label: "Price: Low to High", value: "price_asc" },
  { label: "Price: High to Low", value: "price_desc" },
];

/**
 * Formats a product's pricing summary according to its listing type.
 */
export function formatProductPricing(product: Product): string {
  if (product.listing_type === "FIXED_PRICE") {
    return product.price ? `${product.price}` : "—";
  }
  if (product.listing_type === "AUCTION_WITH_BUY_NOW") {
    return `Start ${product.starting_price ?? "—"} / Buy ${product.buy_now_price ?? "—"}`;
  }
  return `Start ${product.starting_price ?? "—"}`;
}

