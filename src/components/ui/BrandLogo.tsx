/**
 * Organization sunburst mark styled with theme brand and surface tokens.
 */
export function BrandLogo({ size = 38 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Organization logo"
      className="shrink-0 text-brand"
    >
      {/* Radiating sun rays */}
      <g fill="currentColor">
        <polygon points="24,2 25.5,10 22.5,10" />
        <polygon points="15.5,4.2 19.8,11.2 17,12.2" />
        <polygon points="32.5,4.2 31,12.2 28.2,11.2" />
        <polygon points="8.5,9.5 15.2,14.5 13.2,16.5" />
        <polygon points="39.5,9.5 34.8,16.5 32.8,14.5" />
        <polygon points="4.2,17 12.2,19.4 11.2,22" />
        <polygon points="43.8,17 36.8,22 35.8,19.4" />
        <polygon points="3,25.5 11,24.5 11,27.2" />
        <polygon points="45,25.5 37,27.2 37,24.5" />
      </g>
      {/* Sun dome */}
      <path
        d="M12 31C12 24.3726 17.3726 19 24 19C30.6274 19 36 24.3726 36 31H12Z"
        fill="currentColor"
      />
      {/* Village / solar roof silhouette cutout */}
      <rect x="11" y="31" width="26" height="10" rx="1" fill="currentColor" />
      <path
        d="M14 40V33.5L17.5 31L21 33.5V40H19V36H16V40H14ZM22.5 40V32.5H27.5V40H25.8V35.5H24.2V40H22.5ZM29 40V34L32 32L35 34V40H33V36.5H31V40H29Z"
        className="text-surface"
        fill="currentColor"
      />
      {/* Base line */}
      <rect x="10" y="40" width="28" height="2" rx="1" fill="currentColor" />
    </svg>
  );
}

