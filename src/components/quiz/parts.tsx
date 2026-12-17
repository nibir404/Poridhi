"use client";

import { motion } from "framer-motion";
import { Fragment } from "react";
import { cn } from "@/lib/cn";

export const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------- Inline icons (from Paper) ------------------------------ */

type IconProps = { size?: number; className?: string; strokeWidth?: number };

export function TerminalIcon({ size = 13, className, strokeWidth = 2 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={cn("shrink-0", className)} aria-hidden>
      <rect width="18" height="16" x="3" y="4" rx="2" />
      <path d="m7 10 3 2-3 2M12 15h5" />
    </svg>
  );
}

export function VideoIcon({ size = 15, className, strokeWidth = 2 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={cn("shrink-0", className)} aria-hidden>
      <rect width="18" height="14" x="3" y="5" rx="2" />
      <path d="m10 9 5 3-5 3z" />
    </svg>
  );
}

export function ListChecksIcon({ size = 22, className }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={cn("shrink-0", className)} aria-hidden>
      <path d="M11 6h10M11 12h10M11 18h10M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17" />
    </svg>
  );
}

/** Check mark that draws itself in. */
export function DrawCheck({ size = 14, strokeWidth = 2.5, className, delay = 0 }: IconProps & { delay?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" className={cn("shrink-0", className)} aria-hidden>
      <motion.path d="M20 6 9 17l-5-5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, ease: EASE, delay }} />
    </svg>
  );
}

/** Cross that draws itself in. */
export function DrawX({ size = 14, strokeWidth = 2.5, className, delay = 0 }: IconProps & { delay?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" className={cn("shrink-0", className)} aria-hidden>
      <motion.path d="M18 6 6 18" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.2, ease: EASE, delay }} />
      <motion.path d="M6 6l12 12" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.2, ease: EASE, delay: delay + 0.12 }} />
    </svg>
  );
}

/* ---------------------------------------- Rich text --------------------------------------- */

/** Renders `code` spans in TX-02. `variant` picks the prompt (accent) or note (ink) style. */
export function Rich({ text, variant = "note" }: { text: string; variant?: "prompt" | "note" }) {
  const parts = text.split("`");
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} className={variant === "prompt" ? "font-mono text-[0.885em] tracking-[-0.017em] text-accent" : "font-mono text-[13px] text-ink"}>
            {p}
          </span>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

/* --------------------------------------- Small atoms -------------------------------------- */

export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3 uppercase", className)}>{children}</div>;
}

export type SegStatus = "todo" | "current" | "correct" | "wrong" | "skipped";

const segColor: Record<SegStatus, string> = {
  todo: "bg-transparent",
  current: "bg-accent",
  correct: "bg-success",
  wrong: "bg-danger",
  skipped: "bg-line-strong",
};

/** One progress segment that fills from the left when it gets a status. */
export function Seg({ status, className, delay = 0 }: { status: SegStatus; className?: string; delay?: number }) {
  return (
    <div className={cn("relative h-1 overflow-hidden rounded-[2px] bg-line", className)}>
      <motion.div
        className={cn("absolute inset-0 origin-left rounded-[inherit] transition-colors duration-300", segColor[status])}
        initial={false}
        animate={{ scaleX: status === "todo" ? 0 : 1 }}
        transition={{ duration: 0.45, ease: EASE, delay }}
      />
    </div>
  );
}
