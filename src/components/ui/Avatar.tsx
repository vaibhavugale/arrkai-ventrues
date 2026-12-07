export type AvatarSize = "sm" | "md" | "lg";
export type AvatarVariant = "brand" | "muted";

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: "w-7 h-7 text-[11px]",
  md: "w-9 h-9 text-xs",
  lg: "w-11 h-11 text-sm",
};

const VARIANT_CLASSES: Record<AvatarVariant, string> = {
  brand: "bg-brand text-on-brand",
  muted: "bg-surface-muted text-ink",
};

/**
 * Derives 1-2 uppercase initials from a user's display name.
 */
export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export interface AvatarProps {
  initials?: string;
  name?: string;
  size?: AvatarSize;
  variant?: AvatarVariant;
  className?: string;
}

/**
 * Circular initials badge for user profiles.
 */
export function Avatar({
  initials,
  name = "",
  size = "md",
  variant = "brand",
  className = "",
}: AvatarProps) {
  const label = initials ?? getInitials(name);
  return (
    <div
      className={`rounded-full font-semibold flex items-center justify-center shrink-0 ${SIZE_CLASSES[size]} ${VARIANT_CLASSES[variant]} ${className}`}
    >
      {label}
    </div>
  );
}
