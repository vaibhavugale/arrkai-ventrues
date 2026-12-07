import type { ReactNode } from "react";

export type AlertVariant = "error" | "success";

const ALERT_CLASSES: Record<AlertVariant, string> = {
  error: "border-danger-border bg-danger-bg text-danger-text",
  success: "border-success-border bg-success-bg text-success-text",
};

export interface AlertProps {
  variant: AlertVariant;
  children: ReactNode;
  className?: string;
}

/**
 * Inline status banner using semantic feedback theme tokens.
 */
export function Alert({ variant, children, className = "" }: AlertProps) {
  return (
    <div
      role="status"
      className={`rounded-lg border px-4 py-2.5 text-[13px] font-medium ${ALERT_CLASSES[variant]} ${className}`}
    >
      {children}
    </div>
  );
}

