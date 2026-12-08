"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Plus, RefreshCw, Search, Tag, Trash2 } from "lucide-react";
import {
  Alert,
  Breadcrumb,
  Button,
  Card,
  PageHeader,
  TextInput,
} from "@/components/ui";
import {
  useDeleteCategoryMutation,
  useListCategoriesQuery,
} from "@/store/api/categoriesApi";
import { getRtkErrorMessage } from "@/store/api/errorUtils";
import { useAppSelector } from "@/store/hooks";
import type { Category } from "@/types/api";

const PAGE_SIZE = 10;

/**
 * Categories list page view with search, pagination, and SUPER_ADMIN CRUD navigation.
 */
export function CategoriesView() {
  const router = useRouter();
  const user = useAppSelector((state) => state.auth.user);
  const isSuperAdmin = user?.role === "SUPER_ADMIN";

  const [search, setSearch] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data, isLoading, isFetching, error, refetch } =
    useListCategoriesQuery({
      page,
      page_size: PAGE_SIZE,
      search: appliedSearch,
    });

  const [deleteCategory] = useDeleteCategoryMutation();

  const handleDelete = async (category: Category) => {
    setActionError(null);
    setDeletingId(category.id);
    try {
      await deleteCategory(category.id).unwrap();
    } catch (err) {
      setActionError(
        getRtkErrorMessage(
          err,
          "Failed to delete category. Ensure no products reference it.",
        ),
      );
    } finally {
      setDeletingId(null);
    }
  };

  const loading = isLoading || isFetching;
  const displayedError =
    actionError ??
    (error ? getRtkErrorMessage(error, "Failed to load categories.") : null);

  return (
    <div className="flex flex-col h-full">
      <div className="px-7 pt-5 pb-3 border-b border-edge-divider">
        <Breadcrumb
          items={[
            { label: "Master Data" },
            { label: "Category", active: true },
          ]}
        />
      </div>

      <div className="px-7 pt-4 pb-8 space-y-5">
        <PageHeader
          title="Category"
          subtitle="Manage product categories under Master Data"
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
              {isSuperAdmin && (
                <Button
                  variant="primary"
                  onClick={() =>
                    router.push("/dashboard/masterdata/category/new")
                  }
                  leftIcon={<Plus className="w-3.5 h-3.5" />}
                >
                  Create Category
                </Button>
              )}
            </>
          }
        />

        {displayedError && <Alert variant="error">{displayedError}</Alert>}

        <Card className="p-5 space-y-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPage(1);
              setAppliedSearch(search);
            }}
            className="grid grid-cols-1 md:grid-cols-12 gap-3"
          >
            <div className="md:col-span-10 relative">
              <Search className="w-4 h-4 text-ink-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <TextInput
                type="search"
                placeholder="Search categories by name or slug..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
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
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Slug</th>
                  <th className="py-3 px-4">ID</th>
                  {isSuperAdmin && (
                    <th className="py-3 px-4 text-right">Actions</th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y divide-edge-subtle text-[13.5px]">
                {loading && !data ? (
                  <tr>
                    <td
                      colSpan={isSuperAdmin ? 4 : 3}
                      className="py-8 text-center text-ink-muted"
                    >
                      Loading categories...
                    </td>
                  </tr>
                ) : !data || data.items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={isSuperAdmin ? 4 : 3}
                      className="py-8 text-center text-ink-muted"
                    >
                      No categories found.
                    </td>
                  </tr>
                ) : (
                  data.items.map((category) => (
                    <tr
                      key={category.id}
                      className="hover:bg-surface-subtle/60 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg border border-edge bg-surface-muted flex items-center justify-center shrink-0">
                            <Tag className="w-3.5 h-3.5 text-ink-muted" />
                          </div>
                          <span className="font-semibold text-ink">
                            {category.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-ink-secondary">
                        {category.slug}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-ink-muted">
                        {category.id}
                      </td>
                      {isSuperAdmin && (
                        <td className="py-3 px-4 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                router.push(
                                  `/dashboard/masterdata/category/${category.id}`,
                                )
                              }
                              leftIcon={<Pencil className="w-3.5 h-3.5" />}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              disabled={deletingId === category.id}
                              onClick={() => void handleDelete(category)}
                              aria-label={`Delete ${category.name}`}
                              title="Delete category"
                              className="text-danger-text"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </td>
                      )}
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

