"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { forwardRef } from "react";
import { cn } from "@/lib/cn";
import type { InterviewState } from "@/data/interview";

/** Build a link to another screen state of this route. */
export function useStateHref() {
  const path = usePathname();
  const params = useSearchParams();
  return (s: InterviewState) => {
    const q = new URLSearchParams(params.toString());
    q.set("state", s);
    return `${path}?${q.toString()}`;
  };
}

/* Buttons copied from the artboards: 32px tall, 4px radius. */
type Kind = "primary" | "outline" | "raised" | "outlineWarm";
const kinds: Record<Kind, string> = {
  primary: "bg-accent text-on-accent font-medium hover:bg-accent-hover btn-sheen",
  outline: "border border-line text-ink hover:border-line-strong hover:bg-raised",
  raised: "border border-line bg-raised text-ink hover:border-line-strong hover:bg-pill",
  outlineWarm: "border border-[var(--c-warning-tint)] text-ink hover:bg-[var(--c-warning-tint)]",
};
const MLink = motion.create(Link);
const base =
  "inline-flex h-8 shrink-0 select-none items-center justify-center gap-2 rounded-[4px] whitespace-nowrap transition-[background-color,border-color,box-shadow,color] duration-200 disabled:pointer-events-none disabled:opacity-40";

export const Btn = forwardRef<HTMLButtonElement, { kind?: Kind; href?: string } & HTMLMotionProps<"button">>(function Btn(
  { kind = "outline", className, href, children, ...rest },
  ref,
) {
  const cls = cn(base, kinds[kind], className);
  if (href)
    return (
      <MLink href={href} whileTap={{ scale: 0.97 }} className={cls}>
        {children as React.ReactNode}
      </MLink>
    );
  return (
    <motion.button ref={ref} whileTap={{ scale: 0.97 }} className={cls} {...rest}>
      {children}
    </motion.button>
  );
});

export function TextLink({ href, onClick, className, children }: { href?: string; onClick?: () => void; className?: string; children: React.ReactNode }) {
  const cls = cn("text-accent underline-offset-4 transition-colors hover:text-accent-hover hover:underline", className);
  if (href)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  return (
    <button type="button" onClick={onClick} className={cn(cls, "text-left")}>
      {children}
    </button>
  );
}

export function Kicker({ className, children }: { className?: string; children: React.ReactNode }) {
  return <div className={cn("text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-3", className)}>{children}</div>;
}

export function MonoTag({ tone = "accent", className, children }: { tone?: "accent" | "success" | "danger"; className?: string; children: React.ReactNode }) {
  const t = tone === "success" ? "bg-[color-mix(in_srgb,_var(--c-success)_14%,_transparent)] text-success" : tone === "danger" ? "bg-[color-mix(in_srgb,_var(--c-danger)_12%,_transparent)] text-danger" : "bg-[color-mix(in_srgb,_var(--c-accent)_14%,_transparent)] text-accent";
  return <span className={cn("inline-flex rounded-[2px] px-2 py-[2px] font-mono text-[11px] leading-[14px] tracking-[0.06em]", t, className)}>{children}</span>;
}

/* ---------------------------------- Icons ---------------------------------- */
type IP = { size?: number; color?: string; sw?: number; className?: string };
const S = ({ size = 16, className, children, vb = "0 0 24 24", w, h }: { size?: number; className?: string; children: React.ReactNode; vb?: string; w?: number; h?: number }) => (
  <svg width={w ?? size} height={h ?? size} viewBox={vb} className={cn("inline-block shrink-0", className)} aria-hidden fill="none" strokeLinecap="round">
    {children}
  </svg>
);

export const I = {
  Back: ({ size = 14, color = "var(--c-accent)", sw = 2, className }: IP) => (
    <S size={size} className={className}>
      <path d="m12 19-7-7 7-7M19 12H5" stroke={color} strokeWidth={sw} />
    </S>
  ),
  Check: ({ size = 16, color = "var(--c-success)", sw = 2.2, className }: IP) => (
    <S size={size} className={className}>
      <path d="M20 6 9 17l-5-5" stroke={color} strokeWidth={sw} />
    </S>
  ),
  Clock: ({ size = 16, color = "var(--c-ink-2)", sw = 2, className }: IP) => (
    <S size={size} className={className}>
      <circle cx="12" cy="13" r="8" stroke={color} strokeWidth={sw} />
      <path d="M12 9v4l2 2" stroke={color} strokeWidth={sw} />
    </S>
  ),
  Retry: ({ size = 16, color = "var(--c-ink-2)", sw = 2, className }: IP) => (
    <S size={size} className={className}>
      <path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5" stroke={color} strokeWidth={sw} />
    </S>
  ),
  Undo: ({ size = 14, color = "var(--c-ink-2)", sw = 2, className }: IP) => (
    <S size={size} className={className}>
      <path d="M3 12a9 9 0 1 0 3-6.7L3 8" stroke={color} strokeWidth={sw} />
      <path d="M3 3v5h5" stroke={color} strokeWidth={sw} />
    </S>
  ),
  Lock: ({ size = 16, color = "var(--c-warning)", sw = 2, className }: IP) => (
    <S size={size} className={className}>
      <rect width="14" height="10" x="5" y="11" rx="2" stroke={color} strokeWidth={sw} />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" stroke={color} strokeWidth={sw} />
    </S>
  ),
  Puku: ({ color = "var(--c-ink-2)", className }: IP) => (
    <S vb="0 0 38 48" w={14} h={18} className={className}>
      <path
        d="M19 43.313C19 45.901 16.91 48 14.332 48H4.668C2.09 48 0 45.901 0 43.313V4.688C0 2.099 2.09 0 4.668 0H33.332C35.91 0 38 2.099 38 4.688V33.5C38 36.089 35.91 38.188 33.332 38.188H19V33.013C19 30.452 21.068 28.376 23.618 28.376C26.169 28.376 28.236 26.3 28.236 23.739V14.5C28.236 11.911 26.146 9.812 23.568 9.812H14.432C11.854 9.812 9.764 11.911 9.764 14.5V33.5C9.764 36.089 11.854 38.188 14.432 38.188H19V43.313Z"
        fill={color}
      />
    </S>
  ),
  Mic: ({ size = 16, color = "var(--c-success)", sw = 2, className, stem = true }: IP & { stem?: boolean }) => (
    <S size={size} className={className}>
      <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" stroke={color} strokeWidth={sw} />
      <path d={stem ? "M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" : "M19 10v2a7 7 0 0 1-14 0v-2"} stroke={color} strokeWidth={sw} />
    </S>
  ),
  Speaker: ({ size = 16, color = "var(--c-ink-2)", sw = 2, className }: IP) => (
    <S size={size} className={className}>
      <path d="M11 5 6 9H2v6h4l5 4zM15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" stroke={color} strokeWidth={sw} />
    </S>
  ),
  Chevron: ({ size = 12, color = "var(--c-ink-3)", sw = 2, className, dir = "down" }: IP & { dir?: "down" | "left" | "right" | "up" }) => (
    <S size={size} className={className}>
      <path d={dir === "left" ? "m15 18-6-6 6-6" : dir === "right" ? "m9 18 6-6-6-6" : dir === "up" ? "m18 15-6-6-6 6" : "m6 9 6 6 6-6"} stroke={color} strokeWidth={sw} />
    </S>
  ),
  Sun: ({ color = "var(--c-ink-3)", className }: IP) => (
    <S size={16} className={className}>
      <g stroke={color} strokeWidth="2" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
      </g>
    </S>
  ),
  Moon: ({ color = "var(--c-ink)", className }: IP) => (
    <S size={16} className={className}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" stroke={color} strokeWidth="2" strokeLinejoin="round" />
    </S>
  ),
  Alert: ({ size = 14, color = "var(--c-warning)", sw = 2.4, className }: IP) => (
    <S size={size} className={className}>
      <circle cx="12" cy="12" r="9" stroke={color} strokeWidth={sw} />
      <path d="M12 8v4M12 16h.01" stroke={color} strokeWidth={sw} />
    </S>
  ),
  Warn: ({ size = 18, color = "var(--c-warning)", className }: IP) => (
    <S size={size} className={className}>
      <path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" stroke={color} strokeWidth="2" />
      <path d="M12 9v4M12 17h.01" stroke={color} strokeWidth="2" />
    </S>
  ),
  Arrow: ({ size = 14, color = "var(--c-on-accent)", sw = 2.2, className }: IP) => (
    <S size={size} className={className}>
      <path d="M5 12h14M13 6l6 6-6 6" stroke={color} strokeWidth={sw} />
    </S>
  ),
  Plus: ({ size = 14, color = "var(--c-warning)", className }: IP) => (
    <S size={size} className={className}>
      <path d="M12 5v14M5 12h14" stroke={color} strokeWidth="2" />
    </S>
  ),
  X: ({ size = 14, color = "var(--c-ink-3)", sw = 2, className }: IP) => (
    <S size={size} className={className}>
      <path d="M18 6 6 18M6 6l12 12" stroke={color} strokeWidth={sw} />
    </S>
  ),
  Terminal: ({ size = 13, color = "var(--c-ink-2)", className }: IP) => (
    <S size={size} className={className}>
      <path d="m4 17 6-6-6-6M12 19h8" stroke={color} strokeWidth="2" />
    </S>
  ),
  Book: ({ size = 14, color = "var(--c-ink-2)", className }: IP) => (
    <S size={size} className={className}>
      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5Z" stroke={color} strokeWidth="2" />
    </S>
  ),
  Spinner: ({ size = 16, color = "var(--c-accent)", className }: IP) => (
    <S size={size} className={cn("animate-spin", className)}>
      <path d="M21 12a9 9 0 1 1-6.2-8.6" stroke={color} strokeWidth="2.4" />
    </S>
  ),
  Play: ({ size = 12, color = "var(--c-ink)", className }: IP) => (
    <S size={size} className={className}>
      <path d="m7 4 13 8-13 8Z" fill={color} />
    </S>
  ),
  Pause: ({ size = 12, color = "var(--c-ink)", className }: IP) => (
    <S size={size} className={className}>
      <path d="M7 4h3v16H7zM14 4h3v16h-3z" fill={color} />
    </S>
  ),
};
