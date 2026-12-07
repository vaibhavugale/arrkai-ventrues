import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "icon-sm" | "icon-md";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-on-brand hover:bg-brand-hover shadow-xs font-semibold",
  secondary:
    "bg-surface-muted text-ink hover:bg-surface-muted-hover font-semibold",
  ghost:
    "bg-transparent text-ink-muted hover:text-ink hover:bg-surface-subtle font-medium",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-8 px-3 rounded-lg text-xs gap-1.5",
  md: "h-9 px-4 rounded-lg text-[13px] gap-2",
  "icon-sm": "w-7 h-7 rounded-full justify-center",
  "icon-md": "w-9 h-9 rounded-full justify-center",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

/**
 * Reusable button supporting themed variants, sizes, and optional leading/trailing icons.
 */
export function Button({
  variant = "primary",
  size = "md",
  leftIcon,
  rightIcon,
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {leftIcon}
      {children}
      {rightIcon}
    </button>
  );
}

