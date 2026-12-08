import type { ReactNode } from "react";

export const FIELD_CONTROL_BASE_CLASS =
  "w-full h-10 rounded-lg border bg-surface px-3.5 text-[13.5px] text-ink placeholder:text-ink-subtle focus:outline-none focus:ring-2 transition-colors disabled:opacity-60 disabled:cursor-not-allowed";

export const FIELD_CONTROL_DEFAULT_BORDER =
  "border-edge-input focus:border-brand focus:ring-brand/15";

export const FIELD_CONTROL_ERROR_BORDER =
  "border-danger-text bg-danger-bg/30 focus:border-danger-text focus:ring-danger-text/15";

export const FIELD_CONTROL_CLASS = `${FIELD_CONTROL_BASE_CLASS} ${FIELD_CONTROL_DEFAULT_BORDER}`;

export function getFieldControlClass(hasError = false): string {
  return `${FIELD_CONTROL_BASE_CLASS} ${
    hasError ? FIELD_CONTROL_ERROR_BORDER : FIELD_CONTROL_DEFAULT_BORDER
  }`;
}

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
        <p role="alert" className="mt-1.5 text-[12px] font-medium text-danger-text">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-[12px] text-ink-muted">{hint}</p>
      ) : null}
    </div>
  );
}
