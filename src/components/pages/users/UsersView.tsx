"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, RefreshCw, Search } from "lucide-react";
import {
  Alert,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Card,
  PageHeader,
  Select,
  TextInput,
} from "@/components/ui";
import { ProfileView } from "@/components/pages/profile/ProfileView";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import { useListUsersQuery } from "@/store/api/usersApi";
import { useAppSelector } from "@/store/hooks";
import type { UserRole } from "@/types/api";

const PAGE_SIZE = 10;

const ROLE_FILTER_OPTIONS = [
  { label: "All Roles", value: "" },
  { label: "Admin", value: "ADMIN" },
  { label: "Buyer", value: "BUYER" },
];

const STATUS_FILTER_OPTIONS = [
  { label: "All Status", value: "" },
  { label: "Active", value: "true" },
  { label: "Inactive", value: "false" },
];

/**
 * Users directory page view powered by RTK Query and Next.js App Router navigation.
 */
export function UsersView() {
  const router = useRouter();
  const currentUser = useAppSelector((state) => state.auth.user);
  const canManageUsers =
    currentUser?.role === "ADMIN" || currentUser?.role === "SUPER_ADMIN";

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "">("");
  const [statusFilter, setStatusFilter] = useState<"" | "true" | "false">("");
  const [page, setPage] = useState(1);

  const { data, isLoading, isFetching, error, refetch } = useListUsersQuery(
    {
      page,
      page_size: PAGE_SIZE,
      search: appliedSearch,
      role: roleFilter,
      is_active: statusFilter === "" ? "" : statusFilter === "true",
    },
    { skip: !canManageUsers },
  );

  if (!canManageUsers) {
    return <ProfileView />;
  }

  const loading = isLoading || isFetching;

  return (
    <div className="flex flex-col h-full">
      <div className="px-7 pt-5 pb-3 border-b border-edge-divider">
        <Breadcrumb items={[{ label: "Users", active: true }]} />
      </div>

      <div className="px-7 pt-4 pb-8 space-y-5">
        <PageHeader
          title="Users"
          subtitle="Manage registered buyers and admin accounts"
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
              <Button
                variant="primary"
                onClick={() => router.push("/dashboard/users/new")}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                Create User
              </Button>
            </>
          }
        />

        {error && (
          <Alert variant="error">
            {getRtkErrorMessage(error, "Failed to load users.")}
          </Alert>
        )}

        <Card className="p-5 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setAppliedSearch(search);
            }}
            className="grid grid-cols-1 md:grid-cols-12 gap-3"
          >
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <TextInput
                type="search"
                placeholder="Search by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="md:col-span-2">
              <Select
                aria-label="Filter by role"
                options={ROLE_FILTER_OPTIONS}
                value={roleFilter}
                onChange={(e) => {
                  setPage(1);
                  setRoleFilter(e.target.value as UserRole | "");
                }}
              />
            </div>
            <div className="md:col-span-2">
              <Select
                aria-label="Filter by status"
                options={STATUS_FILTER_OPTIONS}
                value={statusFilter}
                onChange={(e) => {
                  setPage(1);
                  setStatusFilter(e.target.value as "" | "true" | "false");
                }}
              />
            </div>
            <div className="md:col-span-2 flex">
              <Button
                type="submit"
                variant="secondary"
                className="w-full justify-center"
              >
                Search
              </Button>
            </div>
          </form>

          <div className="overflow-x-auto border border-edge rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-edge bg-surface-subtle text-[12px] font-semibold text-ink-muted">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Created</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-edge-subtle text-[13.5px]">
                {loading && !data ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-ink-muted">
                      Loading users...
                    </td>
                  </tr>
                ) : !data || data.items.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-ink-muted">
                      No users matched your filters.
                    </td>
                  </tr>
                ) : (
                  data.items.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-surface-subtle/60 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <Avatar
                            name={item.name}
                            size="sm"
                            variant={
                              item.role === "ADMIN" ? "brand" : "muted"
                            }
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-ink truncate">
                              {item.name}
                            </p>
                            <p className="text-[12px] text-ink-muted truncate">
                              {item.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant={item.role === "ADMIN" ? "brand" : "neutral"}
                        >
                          {item.role}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={item.is_active ? "success" : "danger"}>
                          {item.is_active ? "Active" : "Inactive"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-[12.5px] text-ink-muted">
                        {new Date(item.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            router.push(`/dashboard/users/${item.id}`)
                          }
                          leftIcon={<Pencil className="w-3.5 h-3.5" />}
                        >
                          Edit
                        </Button>
                      </td>
                    </tr>
                  ))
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

