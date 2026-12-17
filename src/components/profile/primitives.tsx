"use client";

import { useToast } from "@/components/feedback/Toaster";

import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useId } from "react";
import { cn } from "@/lib/cn";

/** Centred 1040px column used by every profile / settings / help screen. */
export function PageColumn({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mx-auto flex w-full max-w-[1040px] flex-col md:pt-5", className)}>{children}</div>;
}

/** Segmented control whose options are routes (sliding pill via layoutId). */
export function RouteSegmented({ options, active, className }: { options: { href: string; label: string; key: string }[]; active: string; className?: string }) {
  const id = useId();
  return (
    <nav className={cn("inline-flex shrink-0 gap-[2px] rounded-[4px] border border-line bg-card p-[2px]", className)}>
      {options.map((o) => {
        const on = o.key === active;
        return (
          <Link
            key={o.key}
            href={o.href}
            aria-current={on ? "page" : undefined}
            className={cn("relative flex h-[26px] items-center rounded-[3px] px-3 text-[13px] leading-4 whitespace-nowrap transition-colors", on ? "text-ink" : "text-ink-3 hover:text-ink-2")}
          >
            {on && <motion.span layoutId={`rseg-${id}-${options.map((x) => x.key).join("")}`} className="absolute inset-0 rounded-[3px] bg-line" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <span className="relative">{o.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

const pillTones = {
  open: "bg-accent-tint text-accent",
  progress: "bg-warning-tint text-warning",
  solved: "bg-success-tint text-success",
  passed: "bg-success-tint text-success",
  failed: "bg-danger-tint text-danger",
} as const;

export function StatusPill({ tone, children, dot = true, className }: { tone: keyof typeof pillTones; children: React.ReactNode; dot?: boolean; className?: string }) {
  return (
    <span className={cn("inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-[2px] px-2 text-[11px] leading-[14px] font-medium whitespace-nowrap", pillTones[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

/**
 * Confirmation toast. Without a custom `action` it is sent to the app-wide
 * animated toaster (same look everywhere); with an action it renders inline.
 */
export function Toast(props: { open: boolean; onClose: () => void; children: React.ReactNode; action?: React.ReactNode; duration?: number }) {
  return props.action ? <InlineToast {...props} /> : <GlobalToast {...props} />;
}

function GlobalToast({ open, onClose, children, duration = 4200 }: { open: boolean; onClose: () => void; children: React.ReactNode; duration?: number }) {
  const toast = useToast();
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const text = ref.current?.textContent?.replace(/\s+/g, " ").trim() || "Done";
    const [title, ...rest] = text.split(" · ");
    toast.success(title, { description: rest.join(" · ") || undefined, duration });
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  return (
    <span ref={ref} hidden>
      {children}
    </span>
  );
}

function InlineToast({ open, onClose, children, action, duration = 6000 }: { open: boolean; onClose: () => void; children: React.ReactNode; action?: React.ReactNode; duration?: number }) {
  useEffect(() => {
    if (!open || !duration) return;
    const t = setTimeout(onClose, duration);
    return () => clearTimeout(t);
  }, [open, duration, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 420, damping: 34 }}
          className="fixed inset-x-3 bottom-20 z-[70] flex min-h-12 items-center gap-3 rounded-[4px] border border-line bg-raised py-2 pr-2 pl-[14px] shadow-[0_8px_24px_#00000066] sm:inset-x-auto sm:right-8 lg:bottom-8"
        >
          <motion.span initial={{ scale: 0.4, rotate: -30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 500, damping: 20, delay: 0.05 }}>
            <CircleCheck className="size-4 text-success" strokeWidth={1.8} />
          </motion.span>
          <div className="min-w-0 flex-1 text-[13px] leading-4 text-ink">{children}</div>
          {action}
          <button onClick={onClose} aria-label="Dismiss" className="flex size-8 shrink-0 items-center justify-center rounded-[4px] text-ink-2 transition-colors hover:bg-pill hover:text-ink">
            <X className="size-3.5" strokeWidth={1.8} />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Generic centred modal with scrim. */
export function Modal({ open, onClose, children, labelledBy, className }: { open: boolean; onClose: () => void; children: React.ReactNode; labelledBy?: string; className?: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-end justify-center bg-[color-mix(in_srgb,_var(--c-frame)_78%,_transparent)] p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          data-lenis-prevent
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 34 }}
            className={cn("flex max-h-[92dvh] w-full flex-col overflow-y-auto rounded-t-[2px] border border-[var(--c-line-strong)] bg-card sm:w-[480px] sm:rounded-[2px]", className)}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** 32px bordered square icon button. */
export function IconButton({ label, children, className, ...rest }: { label: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      aria-label={label}
      className={cn("flex size-8 shrink-0 items-center justify-center rounded-[4px] border border-[var(--c-line-strong)] text-ink-2 transition-colors hover:border-line-strong hover:bg-raised hover:text-ink disabled:opacity-40 [&_svg]:size-3.5", className)}
      {...rest}
    >
      {children}
    </button>
  );
}
