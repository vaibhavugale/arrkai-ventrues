import type { HTMLAttributes, ReactNode } from "react";

export type CardVariant = "card" | "panel";
export type CardElement = "div" | "main" | "section";

const CARD_VARIANT_CLASSES: Record<CardVariant, string> = {
  card: "rounded-xl bg-surface border border-edge shadow-card",
  panel: "rounded-2xl bg-surface border border-edge shadow-panel",
};

export interface CardProps extends HTMLAttributes<HTMLElement> {
  variant?: CardVariant;
  as?: CardElement;
  children: ReactNode;
}

/**
 * Surface container for floating layout panels and inner content cards.
 */
export function Card({
  variant = "card",
  as: Component = "div",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <Component
      className={`${CARD_VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

/**
 * Standard section heading inside a Card.
 */
export function CardTitle({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <h2 className={`text-[15.5px] font-bold text-ink ${className}`}>
      {children}
    </h2>
  );
}
