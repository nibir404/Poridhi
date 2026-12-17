"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect } from "react";
import { cn } from "@/lib/cn";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Streak flame (Paper path) with a gentle flicker. */
export function FlameIcon({ size = 16, color = "var(--c-warning)", flicker = true, className }: { size?: number; color?: string; flicker?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className={cn("shrink-0", className)}
      style={{ originY: 1 }}
      animate={flicker && !reduce ? { scaleY: [1, 1.08, 0.96, 1.05, 1], rotate: [0, -2, 1.5, -1, 0] } : undefined}
      transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      aria-hidden
    >
      <path d="M12 3c1 3 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3-1-5 1-9Z" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </motion.svg>
  );
}

/** Snowflake used for streak freezes (Paper path). */
export function FreezeIcon({ size = 18, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={cn("shrink-0", className)} aria-hidden>
      <path d="M12 2v20M4.9 6.5l14.2 11M19.1 6.5 4.9 17.5M9 4l3 2 3-2M9 20l3-2 3 2" fill="none" stroke="var(--c-accent)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseIcon({ color = "var(--c-ink-3)", size = 14 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M18 6 6 18M6 6l12 12" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Scrim + centred dialog, matching the Paper dialogs (top 170 on desktop). */
export function Modal({ open, onClose, children, width = 440, label }: { open: boolean; onClose: () => void; children: React.ReactNode; width?: number; label: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[55] flex items-end justify-center p-3 sm:items-center md:items-start md:pt-[182px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <button aria-label="Close dialog" onClick={onClose} className="absolute inset-0 cursor-default bg-[var(--c-overlay)] backdrop-blur-[1px]" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            style={{ maxWidth: width }}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="relative w-full rounded-[2px] border border-line bg-card shadow-[0_24px_64px_#00000099]"
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Short particle burst used on milestone celebrations. */
export function Burst({ count = 22 }: { count?: number }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  const colors = ["var(--c-warning)", "var(--c-accent)", "var(--c-success)", "var(--c-ink)"];
  return (
    <div className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden>
      {Array.from({ length: count }).map((_, i) => {
        const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.2;
        const dist = 70 + ((i * 37) % 60);
        return (
          <motion.span
            key={i}
            className="absolute top-[50px] left-1/2 block rounded-[1px]"
            style={{ width: i % 2 ? 4 : 6, height: i % 2 ? 4 : 2, background: colors[i % colors.length] }}
            initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
            animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist + 30, opacity: 0, rotate: 180 + i * 20, scale: 0.6 }}
            transition={{ duration: 1.1, delay: 0.25 + (i % 5) * 0.02, ease: [0.16, 1, 0.3, 1] }}
          />
        );
      })}
    </div>
  );
}

/** Animated horizontal bar (milestones, rank progress). */
export function Bar({ value, color, delay = 0, className }: { value: number; color: string; delay?: number; className?: string }) {
  return (
    <div className={cn("flex h-1 grow basis-0 overflow-hidden rounded-[2px] bg-line", className)}>
      <motion.div
        className="h-1 rounded-[2px]"
        style={{ background: color }}
        initial={{ width: 0 }}
        whileInView={{ width: `${value}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1, delay, ease: EASE }}
      />
    </div>
  );
}
