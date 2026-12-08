"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Database,
  LayoutDashboard,
  LogIn,
  LogOut,
  Package,
  Receipt,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Tag,
  Trophy,
  Users,
} from "lucide-react";
import { SidebarProductFilters } from "@/components/layout/SidebarProductFilters";
import { Avatar, Badge, BrandLogo, Button } from "@/components/ui";
import { baseApi } from "@/store/api/baseApi";
import { useGetCartQuery } from "@/store/api/cartApi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import { toggleMasterData, toggleSidebar } from "@/store/slices/uiSlice";
import type { UserResponse } from "@/types/api";

const ROLE_LABELS: Record<UserResponse["role"], string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  SELLER: "Seller",
  BUYER: "Buyer",
};

/**
 * Collapsible sidebar: shows Filters & Sort only on `/`, and management nav on `/dashboard/*`.
 */
export function Sidebar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);
  const masterDataExpanded = useAppSelector(
    (state) => state.ui.masterDataExpanded,
  );

  const isStorefrontHome = pathname === "/";
  const isStorefrontArea =
    isStorefrontHome ||
    pathname.startsWith("/products/") ||
    pathname === "/cart" ||
    pathname === "/my-wins" ||
    pathname === "/orders";
  const isBuyer = user?.role === "BUYER";
  const { data: cartData } = useGetCartQuery(undefined, { skip: !isBuyer });
  const cartCount = cartData?.total_items ?? 0;

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
  const canManageCatalog = Boolean(user && user.role !== "BUYER");
  const isMasterDataActive = pathname.startsWith("/dashboard/masterdata");
  const showMasterDataItems = masterDataExpanded || isMasterDataActive;

  const dashboardNavItems = [
    ...(isAdmin
      ? [
          {
            href: "/dashboard/users",
            label: "Users",
            icon: Users,
            active: pathname.startsWith("/dashboard/users"),
          },
        ]
      : []),
    ...(canManageCatalog
      ? [
          {
            href: "/dashboard/products",
            label: "Products",
            icon: Package,
            active: pathname.startsWith("/dashboard/products"),
          },
        ]
      : []),
  ];

  const handleLogout = () => {
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
  };

  return (
    <aside
      className={`flex flex-col justify-between bg-surface rounded-2xl border border-edge shadow-panel transition-all duration-200 shrink-0 ${
        collapsed ? "w-[76px]" : "w-[252px]"
      }`}
    >
      {/* Top section */}
      <div className="flex-1 overflow-y-auto pb-4">
        <div
          className={`flex items-center pt-5 pb-5 ${
            collapsed ? "justify-center px-3" : "justify-between px-5"
          }`}
        >
          {!collapsed && (
            <Link href="/" aria-label="Go to Storefront">
              <BrandLogo />
            </Link>
          )}
          <Button
            variant="secondary"
            size="icon-sm"
            onClick={() => dispatch(toggleSidebar())}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            className="text-ink-muted"
          >
            {collapsed ? (
              <ChevronRight className="w-3.5 h-3.5" />
            ) : (
              <ChevronLeft className="w-3.5 h-3.5" />
            )}
          </Button>
        </div>

        {/* On `/`: show only Filters & Sort; on `/products/*`, `/cart`, `/my-wins`, `/orders`: show Storefront nav */}
        {isStorefrontHome ? (
          collapsed ? (
            <div className="pt-3 px-3 border-t border-edge-subtle flex justify-center">
              <Button
                variant="secondary"
                size="icon-sm"
                onClick={() => dispatch(toggleSidebar())}
                aria-label="Expand sidebar to show filters"
                title="Expand for Filters & Sort"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
              </Button>
            </div>
          ) : (
            <SidebarProductFilters />
          )
        ) : isStorefrontArea ? (
          <nav aria-label="Storefront Navigation" className="px-3 space-y-1.5">
            <Link
              href="/"
              title={collapsed ? "Storefront" : undefined}
              className={`w-full flex items-center gap-3 rounded-xl text-[13.5px] font-medium transition-colors text-ink-secondary hover:bg-surface-subtle ${
                collapsed ? "justify-center px-2.5 py-2.5" : "px-3.5 py-2.5"
              }`}
            >
              <ShoppingBag
                className="w-[17px] h-[17px] shrink-0 text-ink-muted"
                strokeWidth={1.9}
              />
              {!collapsed && <span className="truncate">Storefront</span>}
            </Link>
          </nav>
        ) : (
          /* On `/dashboard/*`: show management navigation links */
          <nav aria-label="Dashboard Navigation" className="px-3 space-y-1.5">
            {dashboardNavItems.map(({ href, label, icon: Icon, active }) => (
              <Link
                key={href}
                href={href}
                title={collapsed ? label : undefined}
                className={`w-full flex items-center gap-3 rounded-xl text-[13.5px] font-medium transition-colors ${
                  collapsed ? "justify-center px-2.5 py-2.5" : "px-3.5 py-2.5"
                } ${
                  active
                    ? "bg-brand text-on-brand shadow-xs"
                    : "text-ink-secondary hover:bg-surface-subtle"
                }`}
              >
                <Icon
                  className={`w-[17px] h-[17px] shrink-0 ${
                    active ? "text-on-brand" : "text-ink-muted"
                  }`}
                  strokeWidth={1.9}
                />
                {!collapsed && <span className="truncate">{label}</span>}
              </Link>
            ))}

            {canManageCatalog &&
              (collapsed ? (
                <Link
                  href="/dashboard/masterdata/category"
                  title="Master Data"
                  className={`w-full flex items-center justify-center px-2.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors ${
                    isMasterDataActive
                      ? "bg-brand text-on-brand shadow-xs"
                      : "text-ink-secondary hover:bg-surface-subtle"
                  }`}
                >
                  <Database
                    className={`w-[17px] h-[17px] shrink-0 ${
                      isMasterDataActive ? "text-on-brand" : "text-ink-muted"
                    }`}
                    strokeWidth={1.9}
                  />
                </Link>
              ) : (
                <div className="space-y-1">
                  <button
                    type="button"
                    onClick={() => dispatch(toggleMasterData())}
                    aria-expanded={showMasterDataItems}
                    className={`w-full flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-[13.5px] font-medium transition-colors cursor-pointer ${
                      isMasterDataActive
                        ? "bg-surface-muted text-ink"
                        : "text-ink-secondary hover:bg-surface-subtle"
                    }`}
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <Database
                        className={`w-[17px] h-[17px] shrink-0 ${
                          isMasterDataActive ? "text-brand" : "text-ink-muted"
                        }`}
                        strokeWidth={1.9}
                      />
                      <span className="truncate">Master Data</span>
                    </span>
                    {showMasterDataItems ? (
                      <ChevronDown className="w-4 h-4 text-ink-muted shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-ink-muted shrink-0" />
                    )}
                  </button>

                  {showMasterDataItems && (
                    <div className="ml-4 pl-3 border-l border-edge space-y-1">
                      <Link
                        href="/dashboard/masterdata/category"
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors ${
                          pathname.startsWith("/dashboard/masterdata/category")
                            ? "bg-brand text-on-brand shadow-xs"
                            : "text-ink-secondary hover:bg-surface-subtle"
                        }`}
                      >
                        <Tag
                          className={`w-[15px] h-[15px] shrink-0 ${
                            pathname.startsWith("/dashboard/masterdata/category")
                              ? "text-on-brand"
                              : "text-ink-muted"
                          }`}
                          strokeWidth={1.9}
                        />
                        <span className="truncate">Category</span>
                      </Link>
                    </div>
                  )}
                </div>
              ))}

            <div className="pt-2 mt-2 border-t border-edge-subtle">
              <Link
                href="/"
                title={collapsed ? "View Storefront" : undefined}
                className={`w-full flex items-center gap-3 rounded-xl text-[13.5px] font-medium text-ink-secondary hover:bg-surface-subtle transition-colors ${
                  collapsed ? "justify-center px-2.5 py-2.5" : "px-3.5 py-2.5"
                }`}
              >
                <ShoppingBag
                  className="w-[17px] h-[17px] shrink-0 text-ink-muted"
                  strokeWidth={1.9}
                />
                {!collapsed && <span className="truncate">Storefront</span>}
              </Link>
            </div>
          </nav>
        )}
      </div>

      {/* Bottom section: Authenticated User or Sign In link */}
      <div className="border-t border-edge-subtle px-3.5 pt-4 pb-3 space-y-3">
        {user ? (
          <>
            {isStorefrontArea && canManageCatalog && (
              <Link
                href="/dashboard/products"
                title="Open Dashboard"
                className={`w-full inline-flex items-center justify-center gap-2 h-9 rounded-lg bg-surface-muted hover:bg-surface-muted-hover text-ink text-[13px] font-semibold transition-colors ${
                  collapsed ? "px-2" : "px-3"
                }`}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0 text-brand" />
                {!collapsed && <span>Dashboard</span>}
              </Link>
            )}
            {isBuyer && (
              <div className="space-y-1">
                <Link
                  href="/cart"
                  title="Shopping Cart"
                  className={`w-full flex items-center justify-between rounded-lg h-8 text-[12.5px] font-semibold transition-colors ${
                    pathname === "/cart"
                      ? "bg-brand text-on-brand"
                      : "bg-surface-muted hover:bg-surface-muted-hover text-ink"
                  } ${collapsed ? "justify-center px-2" : "px-3"}`}
                >
                  <span className="flex items-center gap-2">
                    <ShoppingCart className="w-3.5 h-3.5 shrink-0" />
                    {!collapsed && <span>Cart</span>}
                  </span>
                  {!collapsed && cartCount > 0 && (
                    <Badge
                      variant={pathname === "/cart" ? "neutral" : "brand"}
                      className="px-1.5 py-0 text-[10.5px]"
                    >
                      {cartCount}
                    </Badge>
                  )}
                </Link>
                <Link
                  href="/my-wins"
                  title="My Wins"
                  className={`w-full flex items-center gap-2 rounded-lg h-8 text-[12.5px] font-semibold transition-colors ${
                    pathname === "/my-wins"
                      ? "bg-brand text-on-brand"
                      : "bg-surface-muted hover:bg-surface-muted-hover text-ink"
                  } ${collapsed ? "justify-center px-2" : "px-3"}`}
                >
                  <Trophy className="w-3.5 h-3.5 shrink-0" />
                  {!collapsed && <span>My Wins</span>}
                </Link>
                <Link
                  href="/orders"
                  title="Order History"
                  className={`w-full flex items-center gap-2 rounded-lg h-8 text-[12.5px] font-semibold transition-colors ${
                    pathname === "/orders"
                      ? "bg-brand text-on-brand"
                      : "bg-surface-muted hover:bg-surface-muted-hover text-ink"
                  } ${collapsed ? "justify-center px-2" : "px-3"}`}
                >
                  <Receipt className="w-3.5 h-3.5 shrink-0" />
                  {!collapsed && <span>Orders</span>}
                </Link>
              </div>
            )}
            <div
              className={`flex items-center ${
                collapsed ? "justify-center" : "justify-between gap-2"
              }`}
            >
              <Link
                href="/dashboard/profile"
                className="flex items-center gap-2.5 min-w-0 text-left group"
                title="Open My Profile"
              >
                <Avatar name={user.name} size="md" variant="brand" />
                {!collapsed && (
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-ink leading-tight truncate group-hover:text-brand transition-colors">
                      {user.name}
                    </p>
                    <p className="text-[11px] text-ink-muted leading-tight mt-0.5 truncate">
                      {ROLE_LABELS[user.role] ?? user.role}
                    </p>
                  </div>
                )}
              </Link>
              {!collapsed && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleLogout}
                  aria-label="Sign out"
                  title="Sign out"
                  className="rounded-lg shrink-0"
                >
                  <LogOut className="w-4 h-4" strokeWidth={1.8} />
                </Button>
              )}
            </div>
          </>
        ) : (
          <Link
            href="/login"
            title="Sign In"
            className={`w-full inline-flex items-center justify-center gap-2 h-9 rounded-lg bg-brand text-on-brand hover:bg-brand-hover text-[13px] font-semibold shadow-xs transition-colors ${
              collapsed ? "px-2" : "px-4"
            }`}
          >
            <LogIn className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign In</span>}
          </Link>
        )}
        <p className="text-center text-[11px] text-ink-subtle">v1.0.0</p>
      </div>
    </aside>
  );
}
