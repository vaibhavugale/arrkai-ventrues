import type { ReactNode } from "react";

export const FIELD_CONTROL_CLASS =
  "w-full h-10 rounded-lg border border-edge-input bg-surface px-3.5 text-[13.5px] text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 focus:ring-brand/15 focus:border-brand transition-colors disabled:opacity-60 disabled:cursor-not-allowed";

export interface FormFieldProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}

/**
 * Wraps a form control with a consistent themed label and optional hint or error text.
 */
export function FormField({
  id,
  label,
  hint,
  error,
  children,
  className = "",
}: FormFieldProps) {
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="block text-[12.5px] font-semibold text-ink mb-1.5"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p className="mt-1 text-xs text-danger-text">{error}</p>
      ) : hint ? (
        <p className="mt-1 text-xs text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}

