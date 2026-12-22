import { useId } from "react";

interface SystemIconProps {
  className?: string;
}

export function SystemIcon({ className = "h-9 w-9" }: SystemIconProps) {
  const uid = useId().replace(/:/g, "");
  const bgId = `sys-icon-bg-${uid}`;
  const glowId = `sys-icon-glow-${uid}`;
  const badgeId = `sys-icon-badge-${uid}`;
  const clipId = `sys-icon-clip-${uid}`;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id={bgId} x1="32" y1="24" x2="480" y2="488" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14B8A6" />
          <stop offset="52%" stopColor="#0F766E" />
          <stop offset="100%" stopColor="#0D524D" />
        </linearGradient>
        <radialGradient id={glowId} cx="28%" cy="20%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={badgeId} x1="340" y1="336" x2="424" y2="424" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <clipPath id={clipId}>
          <rect x="16" y="16" width="480" height="480" rx="112" />
        </clipPath>
      </defs>

      <rect x="16" y="16" width="480" height="480" rx="112" fill={`url(#${bgId})`} />
      <g clipPath={`url(#${clipId})`}>
        <circle cx="150" cy="108" r="260" fill={`url(#${glowId})`} />
      </g>
      <rect
        x="24"
        y="24"
        width="464"
        height="464"
        rx="104"
        stroke="#FFFFFF"
        strokeOpacity="0.2"
        strokeWidth="4"
      />

      <path d="M132 176 H380 V364 Q380 396 348 396 H164 Q132 396 132 364 Z" fill="#FFFFFF" />
      <rect x="132" y="176" width="248" height="48" fill="#0F766E" fillOpacity="0.1" />

      <g>
        <path d="M256 248 L310 278 L256 308 L202 278 Z" fill="#14B8A6" />
        <path d="M202 278 L256 308 V368 L202 338 Z" fill="#0F766E" />
        <path d="M310 278 L256 308 V368 L310 338 Z" fill="#115E59" />
        <path
          d="M202 278 L256 308 L310 278 M256 308 V368"
          stroke="#FFFFFF"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M230 263 L282 293" stroke="#CCFBF1" strokeWidth="6" strokeLinecap="round" />
      </g>

      <g>
        <path d="M148 112 H220 L204 176 H104 Z" fill="#FFFFFF" />
        <path d="M104 176 A50 40 0 0 0 204 176 Z" fill="#FFFFFF" />
        <path d="M220 112 H292 L308 176 H204 Z" fill="#CCFBF1" />
        <path d="M204 176 A52 40 0 0 0 308 176 Z" fill="#CCFBF1" />
        <path d="M292 112 H364 L408 176 H308 Z" fill="#FFFFFF" />
        <path d="M308 176 A50 40 0 0 0 408 176 Z" fill="#FFFFFF" />
        <line
          x1="106"
          y1="176"
          x2="406"
          y2="176"
          stroke="#0F766E"
          strokeOpacity="0.14"
          strokeWidth="4"
        />
      </g>

      <circle cx="382" cy="382" r="56" fill={`url(#${bgId})`} />
      <circle cx="382" cy="382" r="44" fill={`url(#${badgeId})`} />
      <path
        d="M361 383 L375 397 L405 366"
        stroke="#FFFFFF"
        strokeWidth="11"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function BrandLogo({
  compact = false,
  size = "md",
}: {
  compact?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const iconSize = size === "lg" ? "h-12 w-12" : size === "sm" ? "h-8 w-8" : "h-10 w-10";

  return (
    <div className="flex items-center gap-2.5">
      <SystemIcon className={`${iconSize} shrink-0 drop-shadow-sm`} />
      {!compact && (
        <div className="flex flex-col leading-tight text-left">
          <span
            className={`font-bold tracking-tight text-slate-900 ${
              size === "lg" ? "text-base" : "text-sm"
            }`}
          >
            ສຸກສະໄໝ
          </span>
          <span className="text-[11px] font-medium text-slate-500">Souksamai Store</span>
        </div>
      )}
    </div>
  );
}
