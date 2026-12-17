"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { IconX } from "./icons";

/** Modal with scrim, Esc/scrim to close, focus moved inside, enter/exit motion. */
export function Dialog({
  open,
  onClose,
  children,
  className,
  label,
  scrim = "bg-[var(--c-overlay)]",
}: {
  open: boolean;
  onClose?: () => void;
  children: React.ReactNode;
  className?: string;
  label: string;
  scrim?: string;
}) {
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const t = setTimeout(() => panel.current?.focus({ preventScroll: true }), 30);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose?.();
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button:not([disabled]),input:not([disabled]),[href],[tabindex]:not([tabindex="-1"])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", onKey);
      prev?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className={cn("fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto p-4", scrim)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) onClose?.();
          }}
          data-lenis-prevent
        >
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={label}
            tabIndex={-1}
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className={cn("relative my-auto w-full rounded-[2px] border border-line bg-card shadow-[0_32px_64px_#0000008C] focus:outline-none", className)}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Dialog header used by Load balancer / Databases / Machine details / IAM token. */
export function DialogHeader({ title, sub, onClose }: { title: string; sub: string; onClose?: () => void }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-line px-4 py-4 sm:px-5 sm:py-[20px]">
      <div className="flex flex-col gap-1">
        <h2 className="text-[18px] leading-[22px] font-semibold text-ink">{title}</h2>
        <p className="text-[13px] leading-4 text-ink-3">{sub}</p>
      </div>
      {onClose && (
        <button type="button" onClick={onClose} aria-label="Close" className="-m-1.5 rounded-[4px] p-1.5 text-ink-3 transition-[color,background-color,transform] hover:rotate-90 hover:bg-raised hover:text-ink">
          <IconX color="currentColor" />
        </button>
      )}
    </div>
  );
}
