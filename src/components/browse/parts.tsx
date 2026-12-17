"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Search, SearchX, X } from "lucide-react";
import { Float } from "@/components/motion/micro";
import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/cn";

/* ------------------------------- Buttons ---------------------------------- */
/* Paper card buttons: 32px tall, 4px radius, 14px label. */

export function CardButton({
  href,
  primary,
  muted,
  className,
  children,
  onClick,
}: {
  href?: string;
  primary?: boolean;
  muted?: boolean;
  className?: string;
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const cls = cn(
    "inline-flex h-8 shrink-0 select-none items-center justify-center gap-1.5 rounded-[4px] px-3.5 text-[14px] leading-[18px] whitespace-nowrap transition-[background-color,border-color,color,box-shadow] duration-200 active:scale-[0.98]",
    primary
      ? "bg-accent font-medium text-on-accent hover:bg-accent-hover btn-sheen"
      : cn("border border-line hover:border-line-strong hover:bg-raised", muted ? "text-ink-3 hover:text-ink" : "text-ink"),
    className,
  );
  if (href)
    return (
      <Link href={href} className={cls} onClick={onClick}>
        {children}
      </Link>
    );
  return (
    <button type="button" className={cls} onClick={onClick}>
      {children}
    </button>
  );
}

/* Compact 13px button used on the canvas (top bar, next-up bar). */
export function SmallButton({ href, primary, className, children, onClick }: { href?: string; primary?: boolean; className?: string; children: React.ReactNode; onClick?: () => void }) {
  const cls = cn(
    "inline-flex h-8 shrink-0 select-none items-center justify-center rounded-[4px] px-3.5 text-[13px] leading-4 whitespace-nowrap transition-[background-color,border-color,box-shadow] duration-200 active:scale-[0.97]",
    primary ? "bg-accent font-medium text-on-accent hover:bg-accent-hover btn-sheen" : "border border-line text-ink hover:border-line-strong hover:bg-raised",
    className,
  );
  if (href)
    return (
      <Link href={href} className={cls}>
        {children}
      </Link>
    );
  return (
    <button type="button" className={cls} onClick={onClick}>
      {children}
    </button>
  );
}

/* -------------------------------- Search ---------------------------------- */

export function SearchField({ value, onChange, placeholder, className }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <label
      className={cn(
        "group flex h-8 shrink-0 items-center gap-2.5 rounded-[4px] border border-line bg-card px-3.5 transition-[border-color,box-shadow] duration-200 hover:border-line-strong focus-within:border-accent/60 focus-within:shadow-[0_0_0_3px_rgb(176_179_252/0.1)]",
        className,
      )}
    >
      <Search className="size-4 shrink-0 text-ink-3 transition-colors group-focus-within:text-accent" strokeWidth={2} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="min-w-0 flex-1 bg-transparent text-[14px] leading-[18px] text-ink placeholder:text-ink-3 focus:outline-none"
      />
      <AnimatePresence initial={false}>
        {value && (
          <motion.button
            type="button"
            aria-label="Clear search"
            onClick={() => onChange("")}
            initial={{ opacity: 0, scale: 0.5, rotate: -90 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 0.5 }}
            whileTap={{ scale: 0.85 }}
            transition={{ type: "spring", stiffness: 600, damping: 30 }}
            className="rounded-[2px] p-0.5 text-ink-4 transition-colors hover:text-ink"
          >
            <X className="size-3.5" />
          </motion.button>
        )}
      </AnimatePresence>
    </label>
  );
}

/* ------------------------------ View toggle -------------------------------- */

export function GridIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-[15px]", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  );
}

export function CanvasIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-[15px]", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect width="8" height="8" x="3" y="3" rx="2" />
      <path d="M7 11v4a2 2 0 0 0 2 2h4" />
      <rect width="8" height="8" x="13" y="13" rx="2" />
    </svg>
  );
}

export function ViewToggle({ value, gridHref, canvasHref, compact }: { value: "grid" | "canvas"; gridHref: string; canvasHref: string; compact?: boolean }) {
  const id = useId();
  const opts = [
    { v: "grid" as const, label: "Grid", href: gridHref, Icon: GridIcon },
    { v: "canvas" as const, label: "Canvas", href: canvasHref, Icon: CanvasIcon },
  ];
  return (
    <div role="tablist" aria-label="View" className="flex h-8 shrink-0 items-center gap-0.5 rounded-[4px] border border-line bg-card p-0.5">
      {opts.map(({ v, label, href, Icon }) => {
        const on = v === value;
        return (
          <Link
            key={v}
            href={href}
            scroll={false}
            role="tab"
            aria-selected={on}
            aria-label={label}
            className={cn("relative flex h-full items-center gap-2 rounded-[3px] px-2.5 text-[13px] leading-4 transition-colors sm:px-3", on ? "text-ink" : "text-ink-3 hover:text-ink-2")}
          >
            {on && <motion.span layoutId={`view-${id}`} className="absolute inset-0 rounded-[3px] bg-line-strong" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <Icon className="relative" />
            <span className={cn("relative", compact && "hidden sm:inline")}>{label}</span>
          </Link>
        );
      })}
    </div>
  );
}

/* ------------------------------ Side rail ---------------------------------- */
/* The 260px filter card on the right of browse screens (TOPIC, MILESTONES, MODULES). */

export function SideRail<T extends string>({
  title,
  items,
  value,
  onSelect,
  className,
  indicator,
  dense,
}: {
  title: string;
  items: { value: T; label: string; count?: React.ReactNode; href?: string }[];
  value: T;
  onSelect?: (v: T) => void;
  className?: string;
  indicator?: boolean;
  dense?: boolean;
}) {
  const id = useId();
  return (
    <nav aria-label={title} className={cn("flex flex-col gap-1 rounded-[2px] border border-line bg-card p-3", className)}>
      <div className="px-2.5 pt-1.5 pb-2.5 font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3">{title}</div>
      {items.map((it) => {
        const on = it.value === value;
        const inner = (
          <>
            {on && (
              <motion.span
                layoutId={`rail-${id}`}
                className={cn("absolute inset-0 bg-pill", indicator ? "rounded-[4px] border-l-2 border-accent" : "rounded-[2px]")}
                transition={{ type: "spring", stiffness: 480, damping: 40 }}
              />
            )}
            <span className={cn("relative min-w-0 truncate", dense ? "text-[13px] leading-4" : "text-[14px] leading-[18px]", on ? "text-ink" : "text-ink-3 group-hover:text-ink-2")}>{it.label}</span>
            {it.count !== undefined && <span className={cn("relative shrink-0 font-mono text-ink-3", dense ? "text-[11px] leading-[14px]" : "text-[12px] leading-4")}>{it.count}</span>}
          </>
        );
        const cls = "group relative flex h-9 shrink-0 items-center justify-between gap-3 rounded-[2px] px-2.5 text-left transition-[color,background-color,transform] duration-150 hover:bg-raised/50 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50";
        return it.href ? (
          <Link key={it.value} href={it.href} className={cls} aria-current={on ? "page" : undefined}>
            {inner}
          </Link>
        ) : (
          <button key={it.value} type="button" onClick={() => onSelect?.(it.value)} className={cls} aria-pressed={on}>
            {inner}
          </button>
        );
      })}
    </nav>
  );
}

/* Horizontal chip row used in place of the rail below lg. */
export function ChipRow<T extends string>({ items, value, onSelect, className }: { items: { value: T; label: string; count?: React.ReactNode; href?: string }[]; value: T; onSelect?: (v: T) => void; className?: string }) {
  const id = useId();
  return (
    <div className={cn("no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 sm:-mx-6 sm:px-6", className)} data-lenis-prevent>
      {items.map((it) => {
        const on = it.value === value;
        const cls = cn("relative flex h-8 shrink-0 items-center gap-2 rounded-[4px] border px-3 text-[13px] transition-[color,border-color,transform] duration-150 active:scale-[0.96]", on ? "border-transparent text-ink" : "border-line text-ink-3 hover:text-ink-2");
        const inner = (
          <>
            {on && <motion.span layoutId={`chip-${id}`} className="absolute inset-0 rounded-[4px] bg-pill" transition={{ type: "spring", stiffness: 480, damping: 40 }} />}
            <span className="relative">{it.label}</span>
            {it.count !== undefined && <span className="relative font-mono text-[11px] text-ink-4">{it.count}</span>}
          </>
        );
        return it.href ? (
          <Link key={it.value} href={it.href} className={cls}>
            {inner}
          </Link>
        ) : (
          <button key={it.value} type="button" onClick={() => onSelect?.(it.value)} className={cls}>
            {inner}
          </button>
        );
      })}
    </div>
  );
}

/* --------------------------- Misc small pieces ----------------------------- */

export function ThinBar({ value, className, tone = "accent", track = "bg-line" }: { value: number; className?: string; tone?: "accent" | "success"; track?: string }) {
  return (
    <div className={cn("h-1 w-full overflow-hidden rounded-[2px]", track, className)}>
      <motion.div
        className={cn("h-full rounded-[2px]", tone === "success" ? "bg-success" : "bg-accent")}
        initial={{ width: 0 }}
        whileInView={{ width: `${value}%` }}
        viewport={{ once: true }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      />
    </div>
  );
}

export function BackCrumb({ items }: { items: { label: string; href?: string }[] }) {
  const backHref = [...items].reverse().find((i) => i.href)?.href ?? "/app/lab-groups";
  return (
    <div className="flex min-w-0 items-center gap-2 text-[13px] leading-4">
      <Link href={backHref} aria-label="Back" className="group -m-1 shrink-0 rounded-[4px] p-1 text-accent transition-colors hover:bg-raised">
        <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-0.5" strokeWidth={2} />
      </Link>
      {items.map((it, i) => (
        <span key={i} className="flex min-w-0 items-center gap-2">
          {i > 0 && <span className="text-ink-3">/</span>}
          {it.href ? (
            <Link href={it.href} className="truncate text-ink-3 transition-colors hover:text-ink">
              {it.label}
            </Link>
          ) : (
            <span className={cn("truncate", i === items.length - 1 && items.length > 1 ? "text-ink" : "text-ink-3")}>{it.label}</span>
          )}
        </span>
      ))}
    </div>
  );
}

/** Full-bleed header strip that cancels AppShell's main padding (hairline under it). */
export function HeaderStrip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("-mx-4 -mt-6 border-b border-line px-4 pt-6 pb-5 sm:-mx-6 sm:px-6 md:-mx-8 md:-mt-9 md:px-8 md:pt-8 lg:px-12", className)}>{children}</div>
  );
}

export function EmptyState({ title, body, action }: { title: string; body: string; action?: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center gap-2 rounded-[2px] border border-dashed border-line-strong bg-card/50 px-6 py-14 text-center"
    >
      <Float className="mb-2 text-ink-4">
        <SearchX className="size-6" strokeWidth={1.75} aria-hidden />
      </Float>
      <div className="text-[16px] font-medium text-ink">{title}</div>
      <div className="max-w-sm text-[13px] leading-[19px] text-ink-3">{body}</div>
      {action && <div className="mt-2">{action}</div>}
    </motion.div>
  );
}
