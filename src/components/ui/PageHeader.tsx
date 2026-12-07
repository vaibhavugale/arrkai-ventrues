import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { Button } from "./Button";

export interface PageHeaderProps {
  title: string;
  subtitle?: string;
  onBack?: () => void;
  backLabel?: string;
  actions?: ReactNode;
  className?: string;
}

/**
 * Reusable page title row with an optional circular back button and trailing action slot.
 */
export function PageHeader({
  title,
  subtitle,
  onBack,
  backLabel = "Go back",
  actions,
  className = "",
}: PageHeaderProps) {
  return (
    <div
      className={`flex flex-wrap items-center justify-between gap-4 ${className}`}
    >
      <div className="flex items-center gap-3.5">
        {onBack && (
          <Button
            variant="secondary"
            size="icon-md"
            onClick={onBack}
            aria-label={backLabel}
            className="text-ink-secondary"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2} />
          </Button>
        )}
        <div>
          <h1 className="text-[19px] font-bold text-ink leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-[12.5px] text-ink-muted mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>

      {actions && <div className="flex items-center gap-2.5">{actions}</div>}
    </div>
  );
}

