"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import Link from "next/link";
import { forwardRef, useId } from "react";
import { cn } from "@/lib/cn";

/* ---------------------------------- Button --------------------------------- */
/* Rule from the design: every button is 32px tall with a 4px radius. */

type ButtonVariant = "primary" | "secondary" | "ghost" | "success" | "danger" | "link";
const buttonBase =
  "inline-flex h-8 shrink-0 select-none items-center justify-center gap-2 rounded-[4px] px-3 text-[13px] leading-none font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform] duration-200 ease-out disabled:pointer-events-none disabled:opacity-40";
const buttonVariants: Record<ButtonVariant, string> = {
  primary: "btn-sheen bg-accent text-on-accent hover:bg-accent-hover",
  secondary: "border border-line bg-card text-ink-2 hover:border-line-strong hover:bg-raised hover:text-ink",
  ghost: "text-ink-3 hover:bg-raised hover:text-ink",
  success: "bg-success text-on-success hover:brightness-110",
  danger: "border border-danger-line bg-danger-tint text-danger hover:border-danger/50",
  link: "h-auto px-0 text-ink-3 underline-offset-4 hover:text-ink hover:underline",
};

type ButtonProps = { variant?: ButtonVariant; icon?: boolean; href?: string } & HTMLMotionProps<"button">;

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "secondary", icon, className, href, children, ...rest },
  ref,
) {
  const cls = cn(buttonBase, buttonVariants[variant], icon && "w-8 px-0", className);
  if (href) {
    return (
      <motion.span whileTap={{ scale: 0.97 }} className="inline-flex">
        <Link href={href} className={cls}>
          {children as React.ReactNode}
        </Link>
      </motion.span>
    );
  }
  return (
    <motion.button ref={ref} whileTap={{ scale: 0.97 }} className={cls} {...rest}>
      {children}
    </motion.button>
  );
});

/* ----------------------------------- Card ---------------------------------- */
/* Rule: cards are #171815, 1px #24261F border, 2px radius. */

export function Card({ className, interactive, ...rest }: React.HTMLAttributes<HTMLDivElement> & { interactive?: boolean }) {
  return (
    <div
      className={cn(
        "rounded-[2px] border border-line bg-card",
        interactive && "transition-[border-color,background-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-[0_8px_24px_-12px_var(--c-shadow)] active:scale-[0.995]",
        className,
      )}
      {...rest}
    />
  );
}

export function CardHeader({ title, meta, action, className }: { title: React.ReactNode; meta?: React.ReactNode; action?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-h-12 items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5", className)}>
      <div className="text-[14px] font-medium text-ink">{title}</div>
      <div className="flex items-center gap-3">
        {meta && <Mono className="text-ink-4 uppercase tracking-[0.08em]">{meta}</Mono>}
        {action}
      </div>
    </div>
  );
}

/* ----------------------------------- Tag ----------------------------------- */

type Tone = "neutral" | "accent" | "success" | "warning" | "danger";
const tones: Record<Tone, string> = {
  neutral: "bg-raised text-ink-3",
  accent: "bg-accent-tint text-accent",
  success: "bg-success-tint text-success",
  warning: "bg-warning-tint text-warning",
  danger: "bg-danger-tint text-danger",
};

export function Tag({ tone = "neutral", dot, mono, className, children }: { tone?: Tone; dot?: boolean; mono?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <span className={cn("inline-flex h-[22px] items-center gap-1.5 rounded-[2px] px-2 text-[11px] leading-none whitespace-nowrap", mono && "font-mono uppercase tracking-[0.06em]", tones[tone], className)}>
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}

/* ---------------------------------- Mono ----------------------------------- */

export function Mono({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("font-mono text-[11px] leading-[14px]", className)} {...rest} />;
}

export function Eyebrow({ className, ...rest }: React.HTMLAttributes<HTMLSpanElement>) {
  return <span className={cn("font-mono text-[11px] uppercase tracking-[0.1em] text-ink-4", className)} {...rest} />;
}

/* ---------------------------------- Input ---------------------------------- */

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { leading?: React.ReactNode }>(function Input(
  { className, leading, ...rest },
  ref,
) {
  return (
    <label className={cn("group flex h-8 items-center gap-2 rounded-[4px] border border-field bg-card px-2.5 text-[13px] transition-colors focus-within:border-accent hover:border-ink-4", className)}>
      {leading && <span className="text-ink-4 group-focus-within:text-ink-3">{leading}</span>}
      <input ref={ref} className="min-w-0 flex-1 bg-transparent text-ink placeholder:text-ink-4 focus:outline-none" {...rest} />
    </label>
  );
});

export function Textarea({ className, ...rest }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn("min-h-24 w-full resize-y rounded-[4px] border border-field bg-card px-2.5 py-2 text-[13px] text-ink placeholder:text-ink-4 transition-colors hover:border-ink-4 focus:border-accent focus:outline-none", className)}
      {...rest}
    />
  );
}

export function Field({ label, hint, children, className }: { label: string; hint?: React.ReactNode; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <span className="text-[12px] text-ink-3">{label}</span>
      {children}
      {hint && <span className="text-[12px] text-ink-4">{hint}</span>}
    </div>
  );
}

/* -------------------------------- Segmented -------------------------------- */
/* Sliding pill with a shared layoutId — the core micro-interaction for tabs. */

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  className,
  size = "md",
}: {
  options: { value: T; label: React.ReactNode; count?: number }[];
  value: T;
  onChange: (v: T) => void;
  className?: string;
  size?: "sm" | "md";
}) {
  const id = useId();
  return (
    <div role="tablist" className={cn("inline-flex items-center gap-0.5 rounded-[4px] border border-line bg-card p-0.5", className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={cn("relative flex items-center gap-1.5 rounded-[3px] px-3 text-[12px] whitespace-nowrap transition-colors", size === "sm" ? "h-6" : "h-7", active ? "text-ink" : "text-ink-3 hover:text-ink-2")}
          >
            {active && <motion.span layoutId={`seg-${id}`} className="absolute inset-0 rounded-[3px] bg-pill" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <span className="relative z-10">{o.label}</span>
            {o.count !== undefined && <span className="relative z-10 font-mono text-[10px] text-ink-4">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ---------------------------------- Tabs ----------------------------------- */

export function UnderlineTabs<T extends string>({ options, value, onChange, className }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; className?: string }) {
  const id = useId();
  return (
    <div className={cn("no-scrollbar flex gap-1 overflow-x-auto border-b border-line-soft pb-3", className)}>
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button key={o.value} onClick={() => onChange(o.value)} className={cn("relative h-8 shrink-0 rounded-[4px] px-3 text-[13px] transition-colors", active ? "text-ink" : "text-ink-3 hover:text-ink-2")}>
            {active && <motion.span layoutId={`tab-${id}`} className="absolute inset-0 rounded-[4px] bg-raised" />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/* -------------------------------- Progress --------------------------------- */

export function Progress({ value, className, tone = "accent" }: { value: number; className?: string; tone?: "accent" | "success" | "warning" }) {
  const color = tone === "success" ? "bg-success" : tone === "warning" ? "bg-warning" : "bg-accent";
  return (
    <div className={cn("h-1 w-full overflow-hidden rounded-[2px] bg-line", className)}>
      <motion.div
        className={cn("h-full rounded-[2px]", color)}
        initial={{ width: 0 }}
        whileInView={{ width: `${value}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
      />
    </div>
  );
}

export function Segments({ total, done, className }: { total: number; done: number; className?: string }) {
  return (
    <div className={cn("flex gap-1", className)}>
      {Array.from({ length: total }).map((_, i) => (
        <motion.span
          key={i}
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.06, duration: 0.4 }}
          style={{ originX: 0 }}
          className={cn("h-1 flex-1 rounded-[2px]", i < done ? "bg-success" : "bg-line")}
        />
      ))}
    </div>
  );
}

/* --------------------------------- Avatar ---------------------------------- */

export function Avatar({ initials, size = 28, round, accent, className }: { initials: string; size?: number; round?: boolean; accent?: boolean; className?: string }) {
  return (
    <span
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.36) }}
      className={cn("inline-flex shrink-0 items-center justify-center font-medium", round ? "rounded-full" : "rounded-[2px]", accent ? "bg-accent text-on-accent" : "bg-raised text-ink-2", className)}
    >
      {initials}
    </span>
  );
}

/* --------------------------------- Toggle ---------------------------------- */

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", checked ? "bg-accent" : "bg-field")}>
      <motion.span layout className={cn("absolute top-0.5 size-4 rounded-full", checked ? "right-0.5 bg-on-accent" : "left-0.5 bg-card")} transition={{ type: "spring", stiffness: 600, damping: 34 }} />
    </button>
  );
}

export function Checkbox({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: React.ReactNode }) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[13px] text-ink-2 select-none">
      <button type="button" role="checkbox" aria-checked={checked} onClick={() => onChange(!checked)} className={cn("flex size-4 items-center justify-center rounded-[3px] border transition-colors", checked ? "border-accent bg-accent" : "border-field bg-card")}>
        {checked && (
          <motion.svg initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} viewBox="0 0 24 24" className="size-3 text-on-accent" fill="none" stroke="currentColor" strokeWidth="3">
            <motion.path d="M5 12l5 5L20 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.25 }} />
          </motion.svg>
        )}
      </button>
      {label}
    </label>
  );
}

/* --------------------------------- Divider --------------------------------- */

export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-line", className)} />;
}

/* ------------------------------ Icon tile ---------------------------------- */

export function IconTile({ children, size = 32, className }: { children: React.ReactNode; size?: number; className?: string }) {
  return (
    <span style={{ width: size, height: size }} className={cn("inline-flex shrink-0 items-center justify-center rounded-[2px] bg-raised text-ink-2 [&_svg]:size-4", className)}>
      {children}
    </span>
  );
}
