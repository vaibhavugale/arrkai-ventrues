"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";
import { Select, type SelectOption } from "./Select";

export interface PaginationBarProps {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  pageSizeOptions?: SelectOption[];
  loading?: boolean;
  onPageChange: (nextPage: number) => void;
  onPageSizeChange?: (nextPageSize: number) => void;
  className?: string;
}

const DEFAULT_PAGE_SIZE_OPTIONS: SelectOption[] = [
  { label: "12 / page", value: "12" },
  { label: "20 / page", value: "20" },
  { label: "50 / page", value: "50" },
  { label: "100 / page", value: "100" },
];

function getVisiblePages(currentPage: number, totalPages: number): (number | "ellipsis-left" | "ellipsis-right")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  const pages: (number | "ellipsis-left" | "ellipsis-right")[] = [1];

  if (currentPage > 3) {
    pages.push("ellipsis-left");
  }

  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  for (let p = start; p <= end; p += 1) {
    pages.push(p);
  }

  if (currentPage < totalPages - 2) {
    pages.push("ellipsis-right");
  }

  pages.push(totalPages);
  return pages;
}

/**
 * Bordered pagination footer bar with item range summary, page size selector, and page controls.
 */
export function PaginationBar({
  page,
  totalPages,
  total,
  pageSize,
  pageSizeOptions = DEFAULT_PAGE_SIZE_OPTIONS,
  loading = false,
  onPageChange,
  onPageSizeChange,
  className = "",
}: PaginationBarProps) {
  const safeTotalPages = Math.max(1, totalPages);
  const currentPage = Math.min(Math.max(1, page), safeTotalPages);
  const startItem =
    total === 0 ? 0 : Math.min((currentPage - 1) * pageSize + 1, total);
  const endItem = Math.min(currentPage * pageSize, total);
  const visiblePages = getVisiblePages(currentPage, safeTotalPages);

  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-edge bg-surface-subtle/60 px-4 py-2.5 text-[12.5px] text-ink-muted ${className}`}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span>
          Showing <strong className="text-ink">{startItem}</strong>
          {total > 0 ? (
            <>
              –<strong className="text-ink">{endItem}</strong>
            </>
          ) : null}{" "}
          of <strong className="text-ink">{total}</strong>
        </span>

        {onPageSizeChange && (
          <div className="w-[116px]">
            <Select
              aria-label="Items per page"
              options={pageSizeOptions}
              value={String(pageSize)}
              disabled={loading}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              className="h-8 text-xs"
            />
          </div>
        )}
      </div>

      <nav
        aria-label="Pagination"
        className="flex flex-wrap items-center gap-1.5"
      >
        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage <= 1 || loading}
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
          className="h-8 px-2.5 text-xs"
        >
          Prev
        </Button>

        <div className="flex items-center gap-1">
          {visiblePages.map((item) => {
            if (item === "ellipsis-left" || item === "ellipsis-right") {
              return (
                <span
                  key={item}
                  className="px-1.5 text-xs text-ink-subtle select-none"
                  aria-hidden="true"
                >
                  ...
                </span>
              );
            }

            const isCurrent = item === currentPage;
            return (
              <Button
                key={item}
                variant={isCurrent ? "primary" : "ghost"}
                size="sm"
                disabled={loading}
                onClick={() => onPageChange(item)}
                aria-label={`Page ${item}`}
                aria-current={isCurrent ? "page" : undefined}
                className="h-8 min-w-8 px-2 text-xs"
              >
                {item}
              </Button>
            );
          })}
        </div>

        <Button
          variant="secondary"
          size="sm"
          disabled={currentPage >= safeTotalPages || loading}
          onClick={() => onPageChange(Math.min(safeTotalPages, currentPage + 1))}
          rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
          className="h-8 px-2.5 text-xs"
        >
          Next
        </Button>
      </nav>
    </div>
  );
}
