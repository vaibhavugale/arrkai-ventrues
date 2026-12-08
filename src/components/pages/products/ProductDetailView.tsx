"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Clock,
  Gavel,
  Package,
  Radio,
  ShoppingCart,
  Zap,
} from "lucide-react";
import { SimilarProductsSection } from "@/components/pages/products/SimilarProductsSection";
import {
  Alert,
  Badge,
  Button,
  Card,
  FormField,
  TextInput,
} from "@/components/ui";
import { useAuctionSocket } from "@/hooks/useAuctionSocket";
import { useCountdown } from "@/hooks/useCountdown";
import { LISTING_LABELS, formatProductPricing } from "@/lib/productDisplay";
import { useAddToCartMutation } from "@/store/api/cartApi";
import { useListCategoriesQuery } from "@/store/api/categoriesApi";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import {
  useGetBidHistoryQuery,
  useGetProductByIdQuery,
  useGetProductRecommendationsQuery,
  usePlaceBidMutation,
} from "@/store/api/productsApi";
import { useAppSelector } from "@/store/hooks";

function computeMinimumBid(
  startingPrice: string | null,
  highestBid: string | null | undefined,
  minIncrement: string | null,
): string {
  if (highestBid && Number.isFinite(Number(highestBid))) {
    const inc =
      minIncrement && Number.isFinite(Number(minIncrement))
        ? Number(minIncrement)
        : 1;
    return (Number(highestBid) + inc).toFixed(2);
  }
  if (startingPrice && Number.isFinite(Number(startingPrice))) {
    return Number(startingPrice).toFixed(2);
  }
  return "1.00";
}

/**
 * Public product detail page with live WebSocket auction updates, bidding, bid history, and Add to Cart.
 */
export function ProductDetailView() {
  const params = useParams<{ id: string }>();
  const productId = params?.id ?? "";
  const user = useAppSelector((state) => state.auth.user);
  const isBuyer = user?.role === "BUYER";

  const {
    data: product,
    isLoading,
    error,
  } = useGetProductByIdQuery(productId, { skip: !productId });

  useEffect(() => {
    if (product?.title) {
      document.title = product.title;
    }
  }, [product?.title]);
  const { data: categoriesData } = useListCategoriesQuery({
    page: 1,
    page_size: 100,
  });

  const isAuction = Boolean(
    product && product.listing_type !== "FIXED_PRICE",
  );
  const { data: recommendations } = useGetProductRecommendationsQuery(
    { productId, limit: 6 },
    { skip: !productId },
  );
  const { data: bidHistory } = useGetBidHistoryQuery(productId, {
    skip: !productId || !isAuction,
  });

  const [placeBid, { isLoading: isPlacingBid }] = usePlaceBidMutation();
  const [addToCart, { isLoading: isAddingToCart }] = useAddToCartMutation();

  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [bidAmount, setBidAmount] = useState("");
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { liveAuctionPatch, liveNotice } = useAuctionSocket(
    productId,
    isAuction,
  );

  const categoryName = product
    ? categoriesData?.items.find((c) => c.id === product.category_id)?.name
    : undefined;

  const primaryImage =
    product?.images.find((img) => img.is_primary) ?? product?.images[0];
  const displayImage = selectedImageUrl ?? primaryImage?.image_url ?? null;
  const specEntries = Object.entries(product?.specifications ?? {});

  const currentHighestBid =
    liveAuctionPatch.highest_bid ??
    bidHistory?.highest_bid ??
    product?.highest_bid ??
    null;
  const currentEndTime =
    liveAuctionPatch.auction_end_time ??
    bidHistory?.auction_end_time ??
    product?.auction_end_time ??
    null;
  const currentAuctionStatus =
    liveAuctionPatch.auction_status ??
    bidHistory?.auction_status ??
    product?.auction_status ??
    null;
  const countdownText = useCountdown(currentEndTime, isAuction);

  const minRequiredBid = product
    ? computeMinimumBid(
        product.starting_price,
        currentHighestBid,
        product.min_bid_increment,
      )
    : "1.00";

  const canBuyFixed =
    product?.listing_type === "FIXED_PRICE" && product.stock > 0;
  const canBuyNow =
    product?.listing_type === "AUCTION_WITH_BUY_NOW" &&
    currentAuctionStatus === "ACTIVE" &&
    Boolean(product.buy_now_price);
  const canPlaceBid =
    isAuction && currentAuctionStatus === "ACTIVE" && product?.stock === 1;

  const handleAddToCart = async (qty: number) => {
    if (!product) return;
    setActionError(null);
    setActionSuccess(null);
    try {
      await addToCart({ product_id: product.id, quantity: qty }).unwrap();
      setActionSuccess(`Added "${product.title}" to your cart.`);
    } catch (err) {
      setActionError(getRtkErrorMessage(err, "Failed to add item to cart."));
    }
  };

  const handlePlaceBid = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!product) return;
    setActionError(null);
    setActionSuccess(null);
    const amount = (bidAmount.trim() || minRequiredBid).trim();
    try {
      await placeBid({
        productId: product.id,
        payload: { amount },
      }).unwrap();
      setBidAmount("");
      setActionSuccess(`Bid of ${amount} placed successfully.`);
    } catch (err) {
      setActionError(getRtkErrorMessage(err, "Failed to place bid."));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-secondary hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Shop</span>
        </Link>
        {categoryName && (
          <span className="text-xs font-semibold uppercase tracking-wider text-brand">
            {categoryName}
          </span>
        )}
      </div>

      {liveNotice && <Alert variant="success">{liveNotice}</Alert>}
      {actionSuccess && <Alert variant="success">{actionSuccess}</Alert>}
      {actionError && <Alert variant="error">{actionError}</Alert>}

      {isLoading ? (
        <Card className="p-10 text-center text-[13.5px] text-ink-muted">
          Loading product details...
        </Card>
      ) : error || !product ? (
        <Alert variant="error">
          {getRtkErrorMessage(error, "Product not found.")}
        </Alert>
      ) : (
        <div className="space-y-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-ink tracking-tight">
            {product.title}
          </h1>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-5">
              <Card className="p-4 space-y-3">
                <div className="h-80 rounded-xl border border-edge bg-surface-muted overflow-hidden flex items-center justify-center">
                  {displayImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={displayImage}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Package className="w-12 h-12 text-ink-subtle" />
                  )}
                </div>

                {product.images.length > 1 && (
                  <div className="flex gap-2.5 overflow-x-auto pb-1">
                    {product.images.map((img, idx) => (
                      <button
                        key={img.id}
                        type="button"
                        onClick={() => setSelectedImageUrl(img.image_url)}
                        className={`w-16 h-16 rounded-lg border overflow-hidden shrink-0 cursor-pointer transition-colors ${
                          displayImage === img.image_url
                            ? "border-brand ring-2 ring-brand/20"
                            : "border-edge hover:border-ink-muted"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={img.image_url}
                          alt={`${product.title} ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </Card>

              <Card className="p-5 space-y-3">
                <h2 className="text-[14px] font-bold text-ink">Description</h2>
                <p className="text-[13.5px] text-ink-secondary leading-relaxed">
                  {product.description}
                </p>

                {specEntries.length > 0 && (
                  <div className="pt-3 border-t border-edge-subtle">
                    <h3 className="text-[13px] font-bold text-ink mb-2.5">
                      Specifications
                    </h3>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[13px]">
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
              </Card>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <Card className="p-5 space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="neutral">
                    {LISTING_LABELS[product.listing_type]}
                  </Badge>
                  {isAuction && currentAuctionStatus && (
                    <Badge
                      variant={
                        currentAuctionStatus === "ACTIVE"
                          ? "brand"
                          : currentAuctionStatus === "SOLD" ||
                              currentAuctionStatus === "BOUGHT_NOW"
                            ? "success"
                            : "danger"
                      }
                    >
                      {currentAuctionStatus}
                    </Badge>
                  )}
                  <Badge variant={product.stock > 0 ? "success" : "danger"}>
                    {product.stock > 0
                      ? `In Stock (${product.stock})`
                      : "Out of Stock"}
                  </Badge>
                </div>

                <div>
                  <p className="text-[22px] font-bold text-ink">
                    {isAuction && currentHighestBid
                      ? `Current Bid: ${currentHighestBid}`
                      : formatProductPricing(product)}
                  </p>
                  {isAuction && (
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-brand" />
                        {countdownText}
                      </span>
                      <span className="inline-flex items-center gap-1 text-brand font-medium">
                        <Radio className="w-3.5 h-3.5" />
                        Live updates
                      </span>
                    </div>
                  )}
                </div>

                {!user ? (
                  <Card className="p-3.5 bg-surface-subtle text-xs text-ink-secondary">
                    <Link
                      href="/login"
                      className="font-semibold text-brand underline hover:text-brand-hover"
                    >
                      Sign in as a Buyer
                    </Link>{" "}
                    to add items to cart or place bids.
                  </Card>
                ) : !isBuyer ? (
                  <Card className="p-3.5 bg-surface-subtle text-xs text-ink-secondary">
                    Signed in as {user.role}. Only Buyer accounts can place bids
                    or add items to cart.
                  </Card>
                ) : null}

                {isBuyer && product.listing_type === "FIXED_PRICE" && (
                  <div className="space-y-3 pt-2 border-t border-edge-subtle">
                    {canBuyFixed ? (
                      <>
                        <div className="flex items-center gap-3">
                          <FormField id="cart-qty" label="Quantity">
                            <TextInput
                              id="cart-qty"
                              type="number"
                              min={1}
                              max={product.stock}
                              value={quantity}
                              onChange={(e) =>
                                setQuantity(
                                  Math.max(
                                    1,
                                    Math.min(
                                      product.stock,
                                      Number(e.target.value) || 1,
                                    ),
                                  ),
                                )
                              }
                              className="w-24"
                            />
                          </FormField>
                        </div>
                        <Button
                          variant="primary"
                          className="w-full"
                          disabled={isAddingToCart}
                          onClick={() => void handleAddToCart(quantity)}
                          leftIcon={<ShoppingCart className="w-4 h-4" />}
                        >
                          {isAddingToCart ? "Adding..." : "Add to Cart"}
                        </Button>
                      </>
                    ) : (
                      <Button
                        variant="secondary"
                        className="w-full"
                        disabled
                        leftIcon={<ShoppingCart className="w-4 h-4" />}
                      >
                        Out of Stock
                      </Button>
                    )}
                  </div>
                )}

                {isBuyer && canBuyNow && (
                  <div className="pt-2 border-t border-edge-subtle">
                    <Button
                      variant="secondary"
                      className="w-full"
                      disabled={isAddingToCart}
                      onClick={() => void handleAddToCart(1)}
                      leftIcon={<Zap className="w-4 h-4 text-brand" />}
                    >
                      {isAddingToCart
                        ? "Adding..."
                        : `Buy Now (${product.buy_now_price})`}
                    </Button>
                  </div>
                )}

                {isBuyer && canPlaceBid && (
                  <form
                    onSubmit={handlePlaceBid}
                    className="space-y-3 pt-3 border-t border-edge-subtle"
                  >
                    <FormField
                      id="bid-amount"
                      label={`Place Bid (min ${minRequiredBid})`}
                    >
                      <TextInput
                        id="bid-amount"
                        type="number"
                        step="0.01"
                        min={minRequiredBid}
                        placeholder={minRequiredBid}
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                      />
                    </FormField>
                    <Button
                      type="submit"
                      variant="primary"
                      className="w-full"
                      disabled={isPlacingBid}
                      leftIcon={<Gavel className="w-4 h-4" />}
                    >
                      {isPlacingBid ? "Placing Bid..." : "Place Bid"}
                    </Button>
                  </form>
                )}
              </Card>

              {isAuction && (
                <Card className="p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[14px] font-bold text-ink">
                      Bid History
                    </h2>
                    <span className="text-xs text-ink-muted">
                      {bidHistory?.items.length ?? 0} bids
                    </span>
                  </div>

                  {!bidHistory || bidHistory.items.length === 0 ? (
                    <p className="text-[13px] text-ink-muted py-3">
                      No bids placed yet. Be the first to bid!
                    </p>
                  ) : (
                    <ul className="divide-y divide-edge-subtle max-h-64 overflow-y-auto">
                      {bidHistory.items.map((bid) => (
                        <li
                          key={bid.id}
                          className="py-2.5 flex items-center justify-between text-[13px]"
                        >
                          <div>
                            <p className="font-semibold text-ink">
                              {bid.bidder_name}
                            </p>
                            <p className="text-[11.5px] text-ink-muted">
                              {new Date(bid.created_at).toLocaleString()}
                            </p>
                          </div>
                          <span className="font-bold text-brand">
                            {bid.amount}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </Card>
              )}
            </div>
          </div>

          {recommendations && (
            <SimilarProductsSection recommendations={recommendations} />
          )}
        </div>
      )}
    </div>
  );
}

