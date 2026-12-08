"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  LogIn,
  LogOut,
  Receipt,
  ShoppingCart,
  Trophy,
} from "lucide-react";
import { AuthScreen } from "@/components/auth/AuthScreen";
import { Alert, Avatar, Badge, BrandLogo, Button, Card } from "@/components/ui";
import { baseApi } from "@/store/api/baseApi";
import { useGetCartQuery } from "@/store/api/cartApi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";

/**
 * Consumer e-commerce shell with top navigation bar for `/products/[id]`, `/cart`, `/my-wins`, and `/orders`.
 */
export function StorefrontShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const { user, isInitialized } = useAppSelector((state) => state.auth);

  const isPublicPage = pathname === "/" || pathname.startsWith("/products/");
  const isBuyer = user?.role === "BUYER";
  const canManageCatalog = Boolean(user && user.role !== "BUYER");

  const { data: cartData } = useGetCartQuery(undefined, { skip: !isBuyer });
  const cartCount = cartData?.total_items ?? 0;

  if (!isPublicPage && !isInitialized) {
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

  if (!isPublicPage && !user) {
    return <AuthScreen />;
  }

  const isBuyerOnlyRoute =
    pathname === "/cart" || pathname === "/my-wins" || pathname === "/orders";
  const isNonBuyerOnBuyerRoute = isBuyerOnlyRoute && !isBuyer;

  const handleLogout = () => {
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
  };

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-xs border-b border-edge">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/" aria-label="Go to Storefront">
              <BrandLogo />
            </Link>
            <nav
              aria-label="Storefront"
              className="hidden sm:flex items-center gap-1"
            >
              <Link
                href="/"
                className={`px-3 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors ${
                  pathname === "/"
                    ? "bg-brand/10 text-brand font-semibold"
                    : "text-ink-secondary hover:text-ink hover:bg-surface-subtle"
                }`}
              >
                Shop
              </Link>
              {isBuyer && (
                <>
                  <Link
                    href="/my-wins"
                    className={`px-3 py-1.5 rounded-lg text-[13.5px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                      pathname === "/my-wins"
                        ? "bg-brand/10 text-brand font-semibold"
                        : "text-ink-secondary hover:text-ink hover:bg-surface-subtle"
                    }`}
                  >
                    <Trophy className="w-3.5 h-3.5" />
                    <span>My Wins</span>
                  </Link>
                  <Link
                    href="/orders"
                    className={`px-3 py-1.5 rounded-lg text-[13.5px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                      pathname === "/orders"
                        ? "bg-brand/10 text-brand font-semibold"
                        : "text-ink-secondary hover:text-ink hover:bg-surface-subtle"
                    }`}
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>Orders</span>
                  </Link>
                </>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {isBuyer && (
              <Link
                href="/cart"
                className={`h-9 px-3.5 rounded-full border text-[13px] font-semibold inline-flex items-center gap-2 transition-colors ${
                  pathname === "/cart"
                    ? "bg-brand text-on-brand border-brand"
                    : "bg-surface hover:bg-surface-subtle text-ink border-edge"
                }`}
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Cart</span>
                {cartCount > 0 && (
                  <Badge
                    variant={pathname === "/cart" ? "neutral" : "brand"}
                    className="px-1.5 py-0 text-[10.5px]"
                  >
                    {cartCount}
                  </Badge>
                )}
              </Link>
            )}

            {canManageCatalog && (
              <Link
                href="/dashboard/products"
                className="h-9 px-3.5 rounded-lg bg-surface-muted hover:bg-surface-muted-hover text-ink text-[13px] font-semibold inline-flex items-center gap-1.5 transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-brand" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-2 pl-1">
                <Link
                  href="/dashboard/profile"
                  title="My Profile"
                  className="flex items-center gap-2 hover:opacity-85 transition-opacity"
                >
                  <Avatar name={user.name} size="sm" variant="brand" />
                  <span className="hidden md:inline text-[13px] font-semibold text-ink">
                    {user.name}
                  </span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                >
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Link
                href="/login"
                className="h-9 px-4 rounded-full bg-brand text-on-brand hover:bg-brand-hover text-[13px] font-semibold inline-flex items-center gap-1.5 shadow-xs transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        {isNonBuyerOnBuyerRoute ? (
          <Card className="p-8 max-w-lg mx-auto text-center space-y-4">
            <h1 className="text-[19px] font-bold text-ink">
              Buyer Account Required
            </h1>
            <Alert variant="error">
              Your account ({user?.role}) cannot access {pathname}. Only Buyer
              accounts can use cart, checkout, and bidding.
            </Alert>
            <div>
              <Link
                href="/"
                className="h-9 px-5 rounded-full bg-brand text-on-brand hover:bg-brand-hover text-[13px] font-semibold inline-flex items-center transition-colors"
              >
                Back to Shop
              </Link>
            </div>
          </Card>
        ) : (
          children
        )}
      </main>
    </div>
  );
}

