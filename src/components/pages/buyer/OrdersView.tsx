"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Receipt } from "lucide-react";
import {
  Alert,
  Badge,
  Button,
  Card,
  PaginationBar,
} from "@/components/ui";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import { useListOrdersQuery } from "@/store/api/ordersApi";

/**
 * Buyer Order History page (`/orders`).
 */
export function OrdersView() {
  const router = useRouter();
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const { data, isLoading, isFetching, error } = useListOrdersQuery({
    page,
    page_size: pageSize,
  });

  const loading = isLoading || isFetching;

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-ink-secondary hover:text-brand transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Shop</span>
        </Link>
        <h1 className="text-2xl font-bold text-ink tracking-tight">
          Order History
        </h1>
        <p className="text-[13px] text-ink-muted">
          Your completed cart, buy-now, and auction-win orders
        </p>
      </div>

        {error && (
          <Alert variant="error">
            {getRtkErrorMessage(error, "Failed to load orders.")}
          </Alert>
        )}

        {loading && !data ? (
          <Card className="p-10 text-center text-[13.5px] text-ink-muted">
            Loading orders...
          </Card>
        ) : !data || data.items.length === 0 ? (
          <Card className="p-10 text-center space-y-3">
            <Receipt className="w-8 h-8 text-ink-subtle mx-auto" />
            <p className="text-[13.5px] text-ink-muted">
              You have no orders yet.
            </p>
            <div>
              <Button variant="primary" onClick={() => router.push("/")}>
                Start Shopping
              </Button>
            </div>
          </Card>
        ) : (
          <>
            <div className="space-y-3">
              {data.items.map((order) => (
                <Card key={order.id} className="p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="text-[13.5px] font-bold text-ink font-mono">
                        {order.payment_reference}
                      </p>
                      <p className="text-[11.5px] text-ink-muted">
                        {new Date(order.created_at).toLocaleString()} ·{" "}
                        {order.payment_method}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="neutral">{order.order_type}</Badge>
                      <Badge
                        variant={
                          order.status === "PAID"
                            ? "success"
                            : order.status === "FAILED"
                              ? "danger"
                              : "neutral"
                        }
                      >
                        {order.status}
                      </Badge>
                      <span className="text-[15px] font-bold text-ink ml-2">
                        {order.total_amount}
                      </span>
                    </div>
                  </div>

                  {order.items.length > 0 && (
                    <div className="border-t border-edge-subtle pt-2.5 space-y-1.5 text-[12.5px]">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between text-ink-secondary"
                        >
                          <span>
                            {item.product_title} × {item.quantity}
                          </span>
                          <span className="font-semibold text-ink">
                            {item.line_total}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </Card>
              ))}
            </div>

            <PaginationBar
              page={data.page}
              totalPages={data.total_pages}
              total={data.total}
              pageSize={pageSize}
              loading={loading}
              onPageChange={(next) => setPage(next)}
              onPageSizeChange={(nextSize) => {
                setPageSize(nextSize);
                setPage(1);
              }}
            />
          </>
        )}
    </div>
  );
}

