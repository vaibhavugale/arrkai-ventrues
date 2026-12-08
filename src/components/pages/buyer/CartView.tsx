"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CreditCard,
  Minus,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Select,
} from "@/components/ui";
import { LISTING_LABELS } from "@/lib/productDisplay";
import {
  useCheckoutCartMutation,
  useGetCartQuery,
  useRemoveCartItemMutation,
  useUpdateCartItemMutation,
} from "@/store/api/cartApi";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import type { OrderResponse, PaymentMethod } from "@/types/api";

const PAYMENT_OPTIONS = [
  { label: "Mock Card (MOCK_CARD)", value: "MOCK_CARD" },
  { label: "Mock UPI (MOCK_UPI)", value: "MOCK_UPI" },
];

/**
 * Buyer shopping cart and checkout page (`/cart`).
 */
export function CartView() {
  const router = useRouter();
  const { data: cart, isLoading, error } = useGetCartQuery();
  const [updateItem, { isLoading: isUpdating }] = useUpdateCartItemMutation();
  const [removeItem, { isLoading: isRemoving }] = useRemoveCartItemMutation();
  const [checkoutCart, { isLoading: isCheckingOut }] =
    useCheckoutCartMutation();

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("MOCK_CARD");
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = useState<OrderResponse | null>(
    null,
  );

  const busy = isUpdating || isRemoving || isCheckingOut;

  const handleQuantityChange = async (itemId: string, nextQty: number) => {
    setActionError(null);
    try {
      await updateItem({ itemId, payload: { quantity: nextQty } }).unwrap();
    } catch (err) {
      setActionError(getRtkErrorMessage(err, "Failed to update quantity."));
    }
  };

  const handleRemove = async (itemId: string) => {
    setActionError(null);
    try {
      await removeItem(itemId).unwrap();
    } catch (err) {
      setActionError(getRtkErrorMessage(err, "Failed to remove item."));
    }
  };

  const handleCheckout = async () => {
    setActionError(null);
    try {
      const order = await checkoutCart({
        payment_method: paymentMethod,
        simulate_failure: simulateFailure,
      }).unwrap();
      setCompletedOrder(order);
    } catch (err) {
      setActionError(getRtkErrorMessage(err, "Checkout failed."));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-secondary hover:text-brand transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continue Shopping</span>
          </Link>
          <h1 className="text-2xl font-bold text-ink tracking-tight">
            Shopping Cart
          </h1>
          <p className="text-[13px] text-ink-muted">
            {cart
              ? `${cart.total_items} ${cart.total_items === 1 ? "item" : "items"} ready for checkout`
              : "Review your items and checkout"}
          </p>
        </div>
      </div>

        {error && (
          <Alert variant="error">
            {getRtkErrorMessage(error, "Failed to load cart.")}
          </Alert>
        )}
        {actionError && <Alert variant="error">{actionError}</Alert>}

        {completedOrder && (
          <Alert variant="success">
            Order placed! Reference:{" "}
            <strong className="font-mono">
              {completedOrder.payment_reference}
            </strong>{" "}
            ({completedOrder.total_amount}) —{" "}
            <Link href="/orders" className="underline font-semibold">
              View Order History
            </Link>
          </Alert>
        )}

        {isLoading ? (
          <Card className="p-10 text-center text-[13.5px] text-ink-muted">
            Loading cart...
          </Card>
        ) : !cart || cart.items.length === 0 ? (
          <Card className="p-10 text-center space-y-3">
            <ShoppingCart className="w-8 h-8 text-ink-subtle mx-auto" />
            <p className="text-[13.5px] text-ink-muted">Your cart is empty.</p>
            <div>
              <Button variant="primary" onClick={() => router.push("/")}>
                Browse Products
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-3">
              {cart.items.map((item) => (
                <Card
                  key={item.id}
                  className="p-4 flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-14 h-14 rounded-lg border border-edge bg-surface-muted overflow-hidden flex items-center justify-center shrink-0">
                      {item.primary_image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.primary_image_url}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package className="w-5 h-5 text-ink-subtle" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.product_id}`}
                        className="text-[14px] font-bold text-ink hover:text-brand transition-colors truncate block"
                      >
                        {item.title}
                      </Link>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="neutral">
                          {LISTING_LABELS[item.listing_type]}
                        </Badge>
                        <span className="text-xs text-ink-muted">
                          Unit: {item.unit_price}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <div className="flex items-center gap-1.5">
                      <Button
                        variant="secondary"
                        size="icon-sm"
                        disabled={busy}
                        onClick={() =>
                          void handleQuantityChange(item.id, item.quantity - 1)
                        }
                        aria-label={`Decrease quantity for ${item.title}`}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </Button>
                      <span className="w-8 text-center text-[13px] font-semibold text-ink">
                        {item.quantity}
                      </span>
                      <Button
                        variant="secondary"
                        size="icon-sm"
                        disabled={
                          busy ||
                          item.quantity >= item.available_stock ||
                          item.listing_type === "AUCTION_WITH_BUY_NOW"
                        }
                        onClick={() =>
                          void handleQuantityChange(item.id, item.quantity + 1)
                        }
                        aria-label={`Increase quantity for ${item.title}`}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </Button>
                    </div>

                    <p className="w-20 text-right text-[14px] font-bold text-ink">
                      {item.line_total}
                    </p>

                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={busy}
                      onClick={() => void handleRemove(item.id)}
                      aria-label={`Remove ${item.title}`}
                      className="text-danger-text"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </Card>
              ))}
            </div>

            <div className="lg:col-span-4">
              <Card className="p-5 space-y-4">
                <h2 className="text-[15px] font-bold text-ink">
                  Order Summary
                </h2>

                <div className="space-y-2 text-[13px] border-t border-b border-edge-subtle py-3">
                  <div className="flex justify-between text-ink-muted">
                    <span>Items ({cart.total_items})</span>
                    <span className="text-ink font-medium">{cart.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-[15px] font-bold text-ink pt-1">
                    <span>Subtotal</span>
                    <span>{cart.subtotal}</span>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="checkout-payment-method"
                    className="block text-[12px] font-semibold text-ink-muted mb-1"
                  >
                    Payment Method
                  </label>
                  <Select
                    id="checkout-payment-method"
                    options={PAYMENT_OPTIONS}
                    value={paymentMethod}
                    onChange={(e) =>
                      setPaymentMethod(e.target.value as PaymentMethod)
                    }
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-ink-muted cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simulateFailure}
                    onChange={(e) => setSimulateFailure(e.target.checked)}
                    className="rounded border-edge"
                  />
                  <span>Simulate payment failure (402 test)</span>
                </label>

                <Button
                  variant="primary"
                  className="w-full"
                  disabled={busy}
                  onClick={() => void handleCheckout()}
                  leftIcon={<CreditCard className="w-4 h-4" />}
                >
                  {isCheckingOut ? "Processing..." : `Checkout (${cart.subtotal})`}
                </Button>
              </Card>
            </div>
          </div>
        )}
    </div>
  );
}

