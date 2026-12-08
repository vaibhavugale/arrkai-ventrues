"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Database,
  LogOut,
  Package,
  Tag,
  Users,
} from "lucide-react";
import { Avatar, BrandLogo, Button } from "@/components/ui";
import { baseApi } from "@/store/api/baseApi";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/authSlice";
import { toggleMasterData, toggleSidebar } from "@/store/slices/uiSlice";
import type { UserResponse } from "@/types/api";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Users",
    icon: Users,
    isActive: (pathname: string) =>
      pathname === "/" || pathname.startsWith("/users"),
  },
  {
    href: "/products",
    label: "Products",
    icon: Package,
    isActive: (pathname: string) => pathname.startsWith("/products"),
  },
];

const MASTER_DATA_SUB_ITEMS = [
  {
    href: "/masterdata/category",
    label: "Category",
    icon: Tag,
    isActive: (pathname: string) =>
      pathname.startsWith("/masterdata/category"),
  },
];

const ROLE_LABELS: Record<UserResponse["role"], string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "Admin",
  SELLER: "Seller",
  BUYER: "Buyer",
};

/**
 * Collapsible navigation sidebar with Users, Products, and expandable Master Data sub-tabs.
 */
export function Sidebar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);
  const masterDataExpanded = useAppSelector(
    (state) => state.ui.masterDataExpanded,
  );

  if (!user) return null;

  const roleLabel = ROLE_LABELS[user.role] ?? user.role;
  const isMasterDataActive = pathname.startsWith("/masterdata");
  const showMasterDataItems = masterDataExpanded || isMasterDataActive;

  const handleLogout = () => {
    dispatch(logout());
    dispatch(baseApi.util.resetApiState());
  };

  return (
    <aside
      className={`flex flex-col justify-between bg-surface rounded-2xl border border-edge shadow-panel transition-all duration-200 shrink-0 ${
        collapsed ? "w-[76px]" : "w-[238px]"
      }`}
    >
      {/* Top section: Logo + Navigation */}
      <div>
        <div
          className={`flex items-center pt-5 pb-7 ${
            collapsed ? "justify-center px-3" : "justify-between px-5"
          }`}
        >
          {!collapsed && <BrandLogo />}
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

        <nav aria-label="Primary Navigation" className="px-3 space-y-1.5">
          {NAV_ITEMS.map(({ href, label, icon: Icon, isActive }) => {
            const active = isActive(pathname);
            return (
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
            );
          })}

          {/* Master Data group with Category sub-tab */}
          {collapsed ? (
            <Link
              href="/masterdata/category"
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
                  {MASTER_DATA_SUB_ITEMS.map(
                    ({ href, label, icon: SubIcon, isActive }) => {
                      const active = isActive(pathname);
                      return (
                        <Link
                          key={href}
                          href={href}
                          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] font-medium transition-colors ${
                            active
                              ? "bg-brand text-on-brand shadow-xs"
                              : "text-ink-secondary hover:bg-surface-subtle"
                          }`}
                        >
                          <SubIcon
                            className={`w-[15px] h-[15px] shrink-0 ${
                              active ? "text-on-brand" : "text-ink-muted"
                            }`}
                            strokeWidth={1.9}
                          />
                          <span className="truncate">{label}</span>
                        </Link>
                      );
                    },
                  )}
                </div>
              )}
            </div>
          )}
        </nav>
      </div>

      {/* Bottom section: User profile & version */}
      <div className="border-t border-edge-subtle px-3.5 pt-4 pb-3">
        <div
          className={`flex items-center ${
            collapsed ? "justify-center" : "justify-between gap-2"
          }`}
        >
          <Link
            href="/profile"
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
                  {roleLabel}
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
        <p className="text-center text-[11px] text-ink-subtle mt-3.5">v1.0.0</p>
      </div>
    </aside>
  );
}
