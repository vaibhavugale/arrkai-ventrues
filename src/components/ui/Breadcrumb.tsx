import { Fragment } from "react";

export interface BreadcrumbItem {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

/**
 * Slash-delimited breadcrumb bar matching the dashboard top header style.
 */
export function Breadcrumb({ items, className = "" }: BreadcrumbProps) {
  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex items-center gap-1.5 text-[12.5px] ${className}`}
    >
      {items.map((item, idx) => (
        <Fragment key={`${item.label}-${idx}`}>
          <span className="text-ink-subtle">/</span>
          {item.onClick && !item.active ? (
            <button
              type="button"
              onClick={item.onClick}
              className="text-ink-muted hover:text-ink transition-colors cursor-pointer"
            >
              {item.label}
            </button>
          ) : (
            <span
              className={
                item.active ? "text-brand font-medium" : "text-ink-muted"
              }
            >
              {item.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
}

