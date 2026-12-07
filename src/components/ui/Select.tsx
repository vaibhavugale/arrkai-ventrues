import type { SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { FIELD_CONTROL_CLASS } from "./FormField";

export type SelectOption = string | { label: string; value: string };

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  options: SelectOption[];
  hasError?: boolean;
}

/**
 * Themed native select control with a consistent dropdown chevron indicator.
 */
export function Select({
  options,
  hasError = false,
  className = "",
  ...props
}: SelectProps) {
  const errorBorder = hasError ? "border-danger-border focus:border-brand" : "";

  return (
    <div className="relative">
      <select
        className={`${FIELD_CONTROL_CLASS} appearance-none pr-9 cursor-pointer ${errorBorder} ${className}`}
        {...props}
      >
        {options.map((option) => {
          const item =
            typeof option === "string"
              ? { label: option, value: option }
              : option;
          return (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          );
        })}
      </select>
      <ChevronDown
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-muted"
        strokeWidth={1.8}
      />
    </div>
  );
}

