"use client";

import { useState, type ReactNode } from "react";
import { AlertCircle, Check, X } from "lucide-react";
import { Button } from "./Button";

export type AlertVariant = "error" | "success";

export interface AlertProps {
  variant: AlertVariant;
  children: ReactNode;
  onClose?: () => void;
  className?: string;
}

/**
 * Centered modal popup alert with full-screen backdrop using semantic theme tokens.
 */
export function Alert({
  variant,
  children,
  onClose,
  className = "",
}: AlertProps) {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed && !onClose) return null;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setDismissed(true);
    }
  };

  const isSuccess = variant === "success";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isSuccess ? "Success" : "Error"}
      onClick={handleClose}
      className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-[2px] flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`relative w-full max-w-sm rounded-2xl border border-edge bg-surface p-6 text-center shadow-panel space-y-4 ${className}`}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label="Close message"
          className="absolute right-3.5 top-3.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div
          className={`mx-auto w-14 h-14 rounded-full border flex items-center justify-center ${
            isSuccess
              ? "bg-success-bg border-success-border text-success-text"
              : "bg-danger-bg border-danger-border text-danger-text"
          }`}
        >
          {isSuccess ? (
            <Check className="w-7 h-7" strokeWidth={2.5} />
          ) : (
            <AlertCircle className="w-7 h-7" strokeWidth={2.2} />
          )}
        </div>

        <div className="space-y-1.5">
          <h2 className="text-[18px] font-bold text-ink">
            {isSuccess ? "Success" : "Error"}
          </h2>
          <div className="text-[13.5px] text-ink-muted leading-relaxed">
            {children}
          </div>
        </div>

        <Button
          type="button"
          variant="primary"
          onClick={handleClose}
          className="w-full justify-center"
        >
          OK
        </Button>
      </div>
    </div>
  );
}
