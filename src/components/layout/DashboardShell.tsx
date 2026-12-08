"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { Sidebar } from "@/components/layout/Sidebar";
import { Alert, Card, PageHeader } from "@/components/ui";
import { useAppSelector } from "@/store/hooks";

/**
 * Dual-card layout shell. `/` is public storefront; `/dashboard/*` requires Seller/Admin auth.
 */
export function DashboardShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, isInitialized } = useAppSelector((state) => state.auth);
  const isPublicStorefront =
    pathname === "/" || pathname.startsWith("/products/");

  if (!isPublicStorefront && !isInitialized) {
    return (
      <div className="min-h-screen bg-canvas flex items-center justify-center p-4">
        <Card variant="panel" className="px-8 py-6">
          <p className="text-[13.5px] font-medium text-ink-muted">
            Checking session...
          </p>
        </Card>
      </div>
    );
  }

  if (!isPublicStorefront && !user) {
    return <AuthScreen />;
  }

  const isBuyerOnlyRoute =
    pathname === "/cart" || pathname === "/my-wins" || pathname === "/orders";
  const isNonBuyerOnBuyerRoute = isBuyerOnlyRoute && user?.role !== "BUYER";

  const isBuyerRestrictedRoute =
    pathname.startsWith("/dashboard") &&
    user?.role === "BUYER" &&
    !pathname.startsWith("/dashboard/profile");

  const restrictedHeading = isNonBuyerOnBuyerRoute
    ? "Buyer Account Required"
    : "Dashboard Restricted";
  const restrictedSubtitle = isNonBuyerOnBuyerRoute
    ? "Only Buyer accounts can use cart, checkout, and bidding"
    : "Seller or Admin role is required to access the management dashboard";

  return (
    <div className="min-h-screen bg-canvas p-3 md:p-4 flex gap-3 md:gap-4">
      <Sidebar />
      <Card as="main" variant="panel" className="flex-1 min-w-0">
        {isBuyerRestrictedRoute || isNonBuyerOnBuyerRoute ? (
          <div className="p-7 space-y-4">
            <PageHeader
              title={restrictedHeading}
              subtitle={restrictedSubtitle}
              actions={
                <Link
                  href="/"
                  className="h-9 px-4 rounded-lg bg-brand text-on-brand hover:bg-brand-hover text-[13px] font-semibold inline-flex items-center shadow-xs transition-colors"
                >
                  Back to Storefront
                </Link>
              }
            />
            <Alert variant="error">
              Your account ({user?.role}) does not have permission to access{" "}
              {pathname}.
            </Alert>
          </div>
        ) : (
          children
        )}
      </Card>
    </div>
  );
}
