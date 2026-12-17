"use client";

/**
 * Small, reusable micro-interactions for the platform screens.
 * All are calm (120–350ms or springs), never move a control on hover,
 * and fall back to static output under prefers-reduced-motion
 * (framer's MotionConfig reducedMotion="user" covers transforms; the
 * JS-driven tweens check useReducedMotion themselves).
 */

import { AnimatePresence, animate, motion, useAnimationControls, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export const SPRING = { type: "spring", stiffness: 520, damping: 34 } as const;
export const EASE_OUT = [0.22, 1, 0.36, 1] as const;

/* ------------------------------------------------------------------------ */
/* Rolling digits — each changed character rolls in from below.             */
/* ------------------------------------------------------------------------ */

export function RollingText({ value, className, direction = "up" }: { value: string; className?: string; direction?: "up" | "down" }) {
  const d = direction === "up" ? 1 : -1;
  return (
    <span className={cn("inline-flex tabular-nums", className)} aria-label={value}>
      {value.split("").map((ch, i) => (
        <span key={i} aria-hidden className="relative inline-block overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={ch}
              className="inline-block"
              initial={{ y: `${70 * d}%`, opacity: 0 }}
              animate={{ y: "0%", opacity: 1 }}
              exit={{ y: `${-70 * d}%`, opacity: 0 }}
              transition={{ duration: 0.22, ease: EASE_OUT }}
            >
              {ch}
            </motion.span>
          </AnimatePresence>
        </span>
      ))}
    </span>
  );
}

/* ------------------------------------------------------------------------ */
/* Animated number — tweens from the previous value to the next.            */
/* ------------------------------------------------------------------------ */

export function AnimatedNumber({
  value,
  duration = 0.6,
  from,
  format = (n) => Math.round(n).toLocaleString("en-US"),
  className,
}: {
  value: number;
  duration?: number;
  /** Start value on first mount (defaults to 0 → counts up on mount). */
  from?: number;
  format?: (n: number) => string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const prev = useRef(from ?? 0);
  const [display, setDisplay] = useState(reduce ? value : prev.current);
  useEffect(() => {
    if (reduce) {
      setDisplay(value);
      prev.current = value;
      return;
    }
    const c = animate(prev.current, value, { duration, ease: EASE_OUT, onUpdate: setDisplay });
    prev.current = value;
    return () => c.stop();
  }, [value, duration, reduce]);
  return <span className={cn("tabular-nums", className)}>{format(display)}</span>;
}

/* ------------------------------------------------------------------------ */
/* Bump — re-mounts a tiny scale pop whenever `k` changes.                  */
/* ------------------------------------------------------------------------ */

export function Bump({ k, children, className, scale = 1.18 }: { k: React.Key; children: React.ReactNode; className?: string; scale?: number }) {
  const first = useRef(true);
  const controls = useAnimationControls();
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    void controls.start({ scale: [1, scale, 1], transition: { duration: 0.32, ease: EASE_OUT } });
  }, [k, controls, scale]);
  return (
    <motion.span animate={controls} className={cn("inline-flex", className)}>
      {children}
    </motion.span>
  );
}

/* ------------------------------------------------------------------------ */
/* Burst — small particle spray from the centre of its parent.              */
/* Render <Burst fire={n} /> inside a `relative` element; bump n to fire.   */
/* ------------------------------------------------------------------------ */

const BURST_COLORS = ["var(--c-accent)", "var(--c-success)", "var(--c-warning)", "var(--c-ink-2)"];

export function Burst({ fire, count = 14, radius = 46, className }: { fire: number; count?: number; radius?: number; className?: string }) {
  const reduce = useReducedMotion();
  if (!fire || reduce) return null;
  return (
    <span key={fire} aria-hidden className={cn("pointer-events-none absolute inset-0 z-20 flex items-center justify-center", className)}>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + (fire % 7) * 0.3;
        const r = radius * (0.7 + ((i * 37) % 10) / 22);
        return (
          <motion.span
            key={i}
            className="absolute size-[5px] rounded-[1px]"
            style={{ background: BURST_COLORS[i % BURST_COLORS.length] }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1, rotate: 0 }}
            animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r, opacity: 0, scale: 0.4, rotate: 180 }}
            transition={{ duration: 0.7, ease: EASE_OUT }}
          />
        );
      })}
    </span>
  );
}

/* ------------------------------------------------------------------------ */
/* Shake — horizontal error shake. const [ctl, shake] = useShake();         */
/* <motion.div animate={ctl}>…                                              */
/* ------------------------------------------------------------------------ */

export function useShake() {
  const controls = useAnimationControls();
  const reduce = useReducedMotion();
  const shake = useCallback(() => {
    if (reduce) return;
    void controls.start({ x: [0, -6, 6, -4, 4, -2, 0], transition: { duration: 0.38, ease: "easeOut" } });
  }, [controls, reduce]);
  return [controls, shake] as const;
}

/* ------------------------------------------------------------------------ */
/* Press — whileTap scale for large interactive surfaces (no hover move).   */
/* ------------------------------------------------------------------------ */

export function Press({ className, scale = 0.99, ...rest }: HTMLMotionProps<"div"> & { scale?: number }) {
  return <motion.div whileTap={{ scale }} transition={SPRING} className={className} {...rest} />;
}

/* ------------------------------------------------------------------------ */
/* Float — gentle idle float for empty-state icons.                         */
/* ------------------------------------------------------------------------ */

export function Float({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.span
      className={cn("inline-flex", className)}
      animate={{ y: [0, -4, 0] }}
      transition={{ duration: 3.2, ease: "easeInOut", repeat: Infinity }}
    >
      {children}
    </motion.span>
  );
}

/* ------------------------------------------------------------------------ */
/* Fade swap — crossfade with slight y when `k` changes (tab content).      */
/* ------------------------------------------------------------------------ */

export function FadeSwap({ k, children, className }: { k: React.Key; children: React.ReactNode; className?: string }) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={k}
        className={className}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -4 }}
        transition={{ duration: 0.18, ease: EASE_OUT }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------------ */
/* Spinner → check / cross morph for run-check rows.                        */
/* ------------------------------------------------------------------------ */

export function StatusGlyph({ status, size = 14 }: { status: "idle" | "running" | "pass" | "fail"; size?: number }) {
  return (
    <span className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <AnimatePresence mode="wait" initial={false}>
        {status === "running" && (
          <motion.svg key="run" viewBox="0 0 24 24" width={size} height={size} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1, rotate: 360 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ rotate: { duration: 0.8, ease: "linear", repeat: Infinity }, default: { duration: 0.15 } }} className="text-ink-3">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="2.5" />
            <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
          </motion.svg>
        )}
        {status === "pass" && (
          <motion.svg key="pass" viewBox="0 0 24 24" width={size} height={size} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={SPRING} className="text-success" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
            <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.28, ease: EASE_OUT }} />
          </motion.svg>
        )}
        {status === "fail" && (
          <motion.svg key="fail" viewBox="0 0 24 24" width={size} height={size} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={SPRING} className="text-danger" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
            <motion.path d="M7 7l10 10" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.18 }} />
            <motion.path d="M17 7L7 17" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.18, delay: 0.1 }} />
          </motion.svg>
        )}
        {status === "idle" && <motion.span key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="size-1.5 rounded-full bg-ink-4" />}
      </AnimatePresence>
    </span>
  );
}

/* ------------------------------------------------------------------------ */
/* Animated ring (SVG) — animates on mount and on value change.             */
/* ------------------------------------------------------------------------ */

export function useMountedValue<T>(value: T, initial: T) {
  const [v, setV] = useState(initial);
  useEffect(() => {
    const id = requestAnimationFrame(() => setV(value));
    return () => cancelAnimationFrame(id);
  }, [value]);
  return v;
}
