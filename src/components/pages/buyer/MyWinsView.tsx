"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Package,
  Trophy,
} from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  Select,
} from "@/components/ui";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import {
  useGetMyWinsQuery,
  usePayWonAuctionMutation,
} from "@/store/api/productsApi";
import type { OrderResponse, PaymentMethod } from "@/types/api";

const PAYMENT_OPTIONS = [
  { label: "Mock UPI (MOCK_UPI)", value: "MOCK_UPI" },
  { label: "Mock Card (MOCK_CARD)", value: "MOCK_CARD" },
];

/**
 * Buyer Won Auctions page (`/my-wins`) with Pay Now flow.
 */
export function MyWinsView() {
  const router = useRouter();
  const { data: wins, isLoading, error } = useGetMyWinsQuery();
  const [payWonAuction, { isLoading: isPaying }] = usePayWonAuctionMutation();

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("MOCK_UPI");
  const [payingProductId, setPayingProductId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [paidOrder, setPaidOrder] = useState<OrderResponse | null>(null);

  const handlePayNow = async (productId: string) => {
    setActionError(null);
    setPayingProductId(productId);
    try {
      const order = await payWonAuction({
        productId,
        payload: { payment_method: paymentMethod, simulate_failure: false },
      }).unwrap();
      setPaidOrder(order);
    } catch (err) {
      setActionError(getRtkErrorMessage(err, "Payment failed."));
    } finally {
      setPayingProductId(null);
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
            <span>Back to Shop</span>
          </Link>
          <h1 className="text-2xl font-bold text-ink tracking-tight">
            My Won Auctions
          </h1>
          <p className="text-[13px] text-ink-muted">
            Complete payment for auctions you have won
          </p>
        </div>
        <div className="w-52">
          <Select
            aria-label="Payment method"
            options={PAYMENT_OPTIONS}
            value={paymentMethod}
            onChange={(e) =>
              setPaymentMethod(e.target.value as PaymentMethod)
            }
          />
        </div>
      </div>

        {error && (
          <Alert variant="error">
            {getRtkErrorMessage(error, "Failed to load won auctions.")}
          </Alert>
        )}
        {actionError && <Alert variant="error">{actionError}</Alert>}
        {paidOrder && (
          <Alert variant="success">
            Auction paid! Reference:{" "}
            <strong className="font-mono">{paidOrder.payment_reference}</strong>{" "}
            —{" "}
            <Link href="/orders" className="underline font-semibold">
              View Orders
            </Link>
          </Alert>
        )}

        {isLoading ? (
          <Card className="p-10 text-center text-[13.5px] text-ink-muted">
            Loading won auctions...
          </Card>
        ) : !wins || wins.length === 0 ? (
          <Card className="p-10 text-center space-y-3">
            <Trophy className="w-8 h-8 text-ink-subtle mx-auto" />
            <p className="text-[13.5px] text-ink-muted">
              You haven&apos;t won any auctions yet.
            </p>
            <div>
              <Button variant="primary" onClick={() => router.push("/")}>
                Explore Auctions
              </Button>
            </div>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {wins.map((product) => {
              const primaryImg =
                product.images.find((i) => i.is_primary) ?? product.images[0];
              const isPaid = Boolean(product.is_paid);

              return (
                <Card
                  key={product.id}
                  className="p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-16 h-16 rounded-lg border border-edge bg-surface-muted overflow-hidden flex items-center justify-center shrink-0">
                      {primaryImg ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={primaryImg.image_url}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Package className="w-5 h-5 text-ink-subtle" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <Link
                        href={`/products/${product.id}`}
                        className="text-[14.5px] font-bold text-ink hover:text-brand truncate block"
                      >
                        {product.title}
                      </Link>
                      <p className="text-[13px] font-semibold text-brand mt-0.5">
                        Winning Bid: {product.highest_bid ?? product.buy_now_price ?? "—"}
                      </p>
                      <div className="mt-1">
                        <Badge variant={isPaid ? "success" : "brand"}>
                          {isPaid ? "Paid" : "Payment Due"}
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {isPaid ? (
                    <Badge variant="success">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                      Paid
                    </Badge>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isPaying && payingProductId === product.id}
                      onClick={() => void handlePayNow(product.id)}
                      leftIcon={<CreditCard className="w-3.5 h-3.5" />}
                    >
                      {isPaying && payingProductId === product.id
                        ? "Paying..."
                        : "Pay Now"}
                    </Button>
                  )}
                </Card>
              );
            })}
          </div>
        )}
    </div>
  );
}

