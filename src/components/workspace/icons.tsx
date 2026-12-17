import { useId } from "react";

/* Icons copied from the Paper export (lucide shapes plus the Puku and database brand marks). */

type P = { className?: string; size?: number; color?: string; strokeWidth?: number };

function Svg({ size = 16, className, children, viewBox = "0 0 24 24" }: { size?: number; className?: string; children: React.ReactNode; viewBox?: string }) {
  return (
    <svg width={size} height={size} viewBox={viewBox} fill="none" aria-hidden className={className} style={{ flexShrink: 0 }}>
      {children}
    </svg>
  );
}

const s = (color = "currentColor", w = 2) => ({ stroke: color, strokeWidth: w, strokeLinecap: "round" as const, strokeLinejoin: "round" as const });

export function PukuLogo({ width = 15, height = 19, className }: { width?: number; height?: number; className?: string }) {
  const id = useId();
  return (
    <svg width={width} height={height} viewBox="0 0 38 48" aria-hidden className={className} style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id={id} x1="1.4" y1="2.2" x2="20.37" y2="53.22" gradientUnits="userSpaceOnUse">
          <stop stopColor="#0718D2" />
          <stop offset="0.48" stopColor="#D08BFF" />
          <stop offset="1" stopColor="#A4ABFF" />
        </linearGradient>
      </defs>
      <path
        d="M19 43.313C19 45.901 16.91 48 14.332 48H4.668C2.09 48 0 45.901 0 43.313V4.688C0 2.099 2.09 0 4.668 0H33.332C35.91 0 38 2.099 38 4.688V33.5C38 36.089 35.91 38.188 33.332 38.188H19V33.013C19 30.452 21.068 28.376 23.618 28.376C26.169 28.376 28.236 26.3 28.236 23.739V14.5C28.236 11.911 26.146 9.812 23.568 9.812H14.432C11.854 9.812 9.764 11.911 9.764 14.5V33.5C9.764 36.089 11.854 38.188 14.432 38.188H19V43.313Z"
        fill={`url(#${id})`}
      />
    </svg>
  );
}

export const IconPanel = ({ size = 18, color, className }: P) => (
  <Svg size={size} className={className}>
    <rect width="18" height="18" x="3" y="3" rx="2" {...s(color)} />
    <path d="M12 3v18" {...s(color)} />
  </Svg>
);
export const IconNetwork = ({ size = 18, color, className }: P) => (
  <Svg size={size} className={className}>
    <rect width="6" height="6" x="16" y="16" rx="1" {...s(color)} />
    <rect width="6" height="6" x="2" y="16" rx="1" {...s(color)} />
    <rect width="6" height="6" x="9" y="2" rx="1" {...s(color)} />
    <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8" {...s(color)} />
  </Svg>
);
export const IconTerminal = ({ size = 18, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="m4 17 6-6-6-6M12 19h8" {...s(color)} />
  </Svg>
);
export const IconCloud = ({ size = 18, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" {...s(color)} />
  </Svg>
);
export const IconPower = ({ size = 17, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="M12 2v10M18.4 6.6a9 9 0 1 1-12.77.04" {...s(color)} />
  </Svg>
);
export const IconAlarm = ({ size = 15, color, className }: P) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="13" r="8" {...s(color)} />
    <path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3" {...s(color)} />
  </Svg>
);
export const IconSun = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="4" {...s(color)} />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" {...s(color)} />
  </Svg>
);
export const IconMoon = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" {...s(color)} />
  </Svg>
);
export const IconDoc = ({ size = 15, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" {...s(color)} />
    <path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8" {...s(color)} />
  </Svg>
);
export const IconExpand = ({ size = 13, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" {...s(color)} />
  </Svg>
);
export const IconShrink = ({ size = 13, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="m15 15 6 6M15 21v-6h6M9 9 3 3M9 3v6H3" {...s(color)} />
  </Svg>
);
export const IconPlus = ({ size = 14, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="M12 5v14M5 12h14" {...s(color)} />
  </Svg>
);
export const IconX = ({ size = 18, color, className, strokeWidth = 2 }: P) => (
  <Svg size={size} className={className}>
    <path d="M18 6 6 18M6 6l12 12" {...s(color, strokeWidth)} />
  </Svg>
);
export const IconCheck = ({ size = 16, color, className, strokeWidth = 2 }: P) => (
  <Svg size={size} className={className}>
    <path d="M20 6 9 17l-5-5" {...s(color, strokeWidth)} />
  </Svg>
);
export const IconCopy = ({ size = 14, color, className }: P) => (
  <Svg size={size} className={className}>
    <rect x="9" y="9" width="12" height="12" rx="2" {...s(color)} />
    <path d="M5 15V5a2 2 0 0 1 2-2h10" {...s(color)} />
  </Svg>
);
export const IconLock = ({ size = 22, color, className }: P) => (
  <Svg size={size} className={className}>
    <rect width="18" height="11" x="3" y="11" rx="2" {...s(color)} />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" {...s(color)} />
  </Svg>
);
export const IconGlobe = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="10" {...s(color)} />
    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20M2 12h20" {...s(color)} />
  </Svg>
);
export const IconChevronDown = ({ size = 14, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="m6 9 6 6 6-6" {...s(color)} />
  </Svg>
);
export const IconChevronRight = ({ size = 14, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="m9 18 6-6-6-6" {...s(color)} />
  </Svg>
);
export const IconArrowUpRight = ({ size = 14, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="M7 17 17 7M7 7h10v10" {...s(color)} />
  </Svg>
);
export const IconArrowRight = ({ size = 14, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="M5 12h14M13 6l6 6-6 6" {...s(color)} />
  </Svg>
);
export const IconWarning = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="M12 9v4M12 17h.01" {...s(color)} />
    <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" {...s(color)} />
  </Svg>
);
export const IconSpinner = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56" {...s(color)} />
  </Svg>
);
export const IconCircleCheck = ({ size = 15, color, className }: P) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="10" {...s(color)} />
    <path d="m9 12 2 2 4-4" {...s(color)} />
  </Svg>
);
export const IconCircleX = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="10" {...s(color)} />
    <path d="m15 9-6 6M9 9l6 6" {...s(color)} />
  </Svg>
);
export const IconCircle = ({ size = 15, color, className }: P) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" {...s(color)} />
  </Svg>
);
export const IconInfo = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="12" r="9" {...s(color)} />
    <path d="M12 16v-4M12 8h.01" {...s(color)} />
  </Svg>
);
export const IconKey = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <circle cx="7.5" cy="15.5" r="4.5" {...s(color)} />
    <path d="m10.7 12.3 9.3-9.3M17 6l3 3M15 8l2 2" {...s(color)} />
  </Svg>
);
export const IconDatabase = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <ellipse cx="12" cy="5" rx="8" ry="3" {...s(color)} />
    <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5" {...s(color)} />
    <path d="M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" {...s(color)} />
  </Svg>
);
export const IconBranch = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <circle cx="6" cy="6" r="2.5" {...s(color)} />
    <circle cx="18" cy="18" r="2.5" {...s(color)} />
    <path d="M6 8.5V13a5 5 0 0 0 5 5h4.5" {...s(color)} />
  </Svg>
);
export const IconEye = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" {...s(color)} />
    <circle cx="12" cy="12" r="3" {...s(color)} />
  </Svg>
);
export const IconEyeOff = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="M10.7 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-2.2 3.2M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M2 2l20 20M9.9 9.9a3 3 0 0 0 4.2 4.2" {...s(color)} />
  </Svg>
);
export const IconLoadBalancer = ({ size = 28, color, className }: P) => (
  <Svg size={size} className={className}>
    <circle cx="12" cy="5" r="2.5" {...s(color, 1.6)} />
    <circle cx="5" cy="19" r="2.5" {...s(color, 1.6)} />
    <circle cx="19" cy="19" r="2.5" {...s(color, 1.6)} />
    <path d="M12 7.5v4M12 11.5 5 16.5M12 11.5l7 5" {...s(color, 1.6)} />
  </Svg>
);
export const IconClipboardCheck = ({ size = 18, color, className }: P) => (
  <Svg size={size} className={className}>
    <rect width="8" height="4" x="8" y="2" rx="1" {...s(color)} />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" {...s(color)} />
    <path d="m9 14 2 2 4-4" {...s(color)} />
  </Svg>
);
export const IconCoins = ({ size = 16, color, className }: P) => (
  <Svg size={size} className={className}>
    <circle cx="8" cy="8" r="6" {...s(color)} />
    <path d="M18.09 10.37A6 6 0 1 1 10.34 18M7 6h1v4" {...s(color)} />
  </Svg>
);
export const IconSend = ({ size = 14, color, className }: P) => (
  <Svg size={size} className={className}>
    <path d="m22 2-7 20-4-9-9-4Z" {...s(color)} />
    <path d="M22 2 11 13" {...s(color)} />
  </Svg>
);

/* Brand marks (Simple Icons shapes, as exported from Paper). */
export const MongoLogo = ({ size = 24 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden style={{ flexShrink: 0 }}>
    <path
      d="M17.193 9.555c-1.264-5.58-4.252-7.414-4.573-8.115-.28-.394-.53-.954-.735-1.44-.036.495-.055.685-.523 1.184-.723.566-4.438 3.682-4.74 10.02-.282 5.912 4.27 9.435 4.888 9.884l.07.05A73.49 73.49 0 0111.91 24h.481c.114-1.032.284-2.056.51-3.07.417-.296.604-.463.85-.693a11.342 11.342 0 003.639-8.464c.01-.814-.103-1.662-.197-2.218zm-5.336 8.195s0-8.291.275-8.29c.213 0 .49 10.695.49 10.695-.381-.045-.765-1.76-.765-2.405z"
      fill="#47A248"
    />
  </svg>
);
export const RedisLogo = ({ size = 24 }: { size?: number }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden style={{ flexShrink: 0 }}>
    <path
      d="M22.71 13.145c-1.66 2.092-3.452 4.483-7.038 4.483-3.203 0-4.397-2.825-4.48-5.12.701 1.484 2.073 2.685 4.214 2.63 4.117-.133 6.94-3.852 6.94-7.239 0-4.05-3.022-6.972-8.268-6.972-3.752 0-8.4 1.428-11.455 3.685C2.59 6.937 3.885 9.958 4.35 9.626c2.648-1.904 4.748-3.13 6.784-3.744C8.12 9.244.886 17.05 0 18.425c.1 1.261 1.66 4.648 2.424 4.648.232 0 .431-.133.664-.365a100.49 100.49 0 0 0 5.54-6.765c.222 3.104 1.748 6.898 6.014 6.898 3.819 0 7.604-2.756 9.33-8.965.2-.764-.73-1.361-1.261-.73zm-4.349-5.013c0 1.959-1.926 2.922-3.685 2.922-.941 0-1.664-.247-2.235-.568 1.051-1.592 2.092-3.225 3.21-4.973 1.972.334 2.71 1.43 2.71 2.619z"
      fill="#FF4438"
    />
  </svg>
);
export const PostgresLogo = ({ size = 24 }: { size?: number }) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/assets/lab/postgresql.svg" width={size} height={size} alt="" aria-hidden style={{ flexShrink: 0 }} />
);
