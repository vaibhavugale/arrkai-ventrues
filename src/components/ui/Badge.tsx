import type { ReactNode } from "react";

export type BadgeVariant = "brand" | "success" | "danger" | "neutral";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  brand: "bg-brand/10 text-brand border-brand/20",
  success: "bg-success-bg text-success-text border-success-border",
  danger: "bg-danger-bg text-danger-text border-danger-border",
  neutral: "bg-surface-muted text-ink-secondary border-edge",
};

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

/**
 * Compact status or role pill styled with semantic theme tokens.
 */
export function Badge({
  variant = "neutral",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11.5px] font-semibold ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}

