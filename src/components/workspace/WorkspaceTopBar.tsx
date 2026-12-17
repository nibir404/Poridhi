"use client";

import { useTheme } from "@/components/providers/Theme";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useState } from "react";
import { RollingText } from "@/components/motion/micro";
import { cn } from "@/lib/cn";
import { IconAlarm, IconMoon, IconSun } from "./icons";

/** Live countdown in seconds. Ticks once a second while `running`. */
export function useCountdown(initial: number, running = true) {
  const [left, setLeft] = useState(initial);
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, [running]);
  return [left, setLeft] as const;
}

export function formatLeft(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m left`;
  if (m > 0) return `${m}m left`;
  return `${sec}s left`;
}

export type TimerTone = "ok" | "warn" | "idle";

/** Clock pill: icon, label (mono 12px) and a 90×3 bar. */
export function TimerPill({ label, progress, tone = "ok", indeterminate, className }: { label: string; progress: number; tone?: TimerTone; indeterminate?: boolean; className?: string }) {
  const warn = tone === "warn";
  return (
    <div
      role="timer"
      aria-live="off"
      className={cn(
        "relative flex h-8 shrink-0 items-center gap-[10px] rounded-[2px] border bg-card px-3 transition-colors duration-500",
        warn ? "border-warning/40 motion-safe:animate-[timer-warn_2.4s_ease-in-out_infinite]" : "border-line",
        className,
      )}
    >
      <motion.span animate={warn ? { rotate: [0, -12, 12, -8, 0] } : { rotate: 0 }} transition={warn ? { duration: 0.6, repeat: Infinity, repeatDelay: 4 } : undefined} className="flex">
        <IconAlarm className={warn ? "text-warning" : "text-success"} />
      </motion.span>
      <div className="flex flex-col gap-[3px]">
        <div className={cn("font-mono text-[12px] leading-[14px] tabular-nums whitespace-nowrap transition-colors duration-500", warn ? "text-warning" : "text-ink")}>
          <RollingText value={label} />
        </div>
        <div className="relative flex h-[3px] w-[60px] shrink-0 overflow-hidden rounded-[2px] bg-line sm:w-[90px]">
          {indeterminate ? (
            <motion.div className="absolute inset-y-0 w-1/2 rounded-[2px] bg-success" initial={{ x: "-100%" }} animate={{ x: "200%" }} transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }} />
          ) : (
            <motion.div className={cn("h-[3px] rounded-[2px]", warn ? "bg-warning" : "bg-success")} initial={false} animate={{ width: `${Math.max(0, Math.min(100, progress))}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }} />
          )}
        </div>
      </div>
      <style>{`@keyframes timer-warn{0%,100%{box-shadow:0 0 0 0 color-mix(in srgb,var(--c-warning) 0%,transparent)}50%{box-shadow:0 0 0 3px color-mix(in srgb,var(--c-warning) 16%,transparent)}}`}</style>
    </div>
  );
}

/** Sun / moon segmented pill with a sliding thumb. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme: mode, setTheme: setMode } = useTheme();
  const id = useId();
  return (
    <div role="radiogroup" aria-label="Theme" className={cn("flex h-8 shrink-0 items-center gap-[2px] rounded-[2px] border border-line bg-card p-[2px]", className)}>
      {(["light", "dark"] as const).map((m) => (
        <button
          key={m}
          role="radio"
          aria-checked={mode === m}
          aria-label={m === "light" ? "Light theme" : "Dark theme"}
          onClick={() => setMode(m)}
          className="relative flex size-[26px] shrink-0 items-center justify-center rounded-[2px]"
        >
          {mode === m && <motion.span layoutId={`theme-${id}`} className="absolute inset-0 rounded-[2px] bg-line-strong" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
          <motion.span className="relative flex" animate={{ rotate: mode === m ? 0 : m === "light" ? -30 : 30, scale: mode === m ? 1 : 0.9 }} transition={{ type: "spring", stiffness: 420, damping: 22 }}>{m === "light" ? <IconSun className={mode === m ? "text-ink" : "text-ink-3"} /> : <IconMoon className={mode === m ? "text-ink" : "text-ink-3"} />}</motion.span>
        </button>
      ))}
    </div>
  );
}

/** 44px workspace bar: logo · breadcrumb on the left, anything on the right (timer, theme). */
export function WorkspaceTopBar({ crumbs, title, right, homeHref = "/" }: { crumbs: { label: string; href?: string }[]; title: string; right?: React.ReactNode; homeHref?: string }) {
  return (
    <header className="flex h-[44px] shrink-0 items-center justify-between gap-3 border-b border-line bg-terminal pr-2 pl-3 sm:pl-4">
      <div className="flex min-w-0 items-center gap-3 sm:gap-[20px]">
        <Link href={homeHref} aria-label="Poridhi home" className="shrink-0 rounded-[2px] transition-opacity hover:opacity-80">
          <Image src="/assets/lab/poridhi-logo.png" alt="Poridhi.io" width={96} height={16} priority className="h-4 w-[96px]" />
        </Link>
        <div className="hidden h-[20px] w-px shrink-0 bg-line sm:block" />
        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2 text-[13px] leading-4 sm:flex">
          {crumbs.map((c) => (
            <span key={c.label} className="flex shrink-0 items-center gap-2 text-ink-3">
              {c.href ? (
                <Link href={c.href} className="transition-colors hover:text-ink">
                  {c.label}
                </Link>
              ) : (
                c.label
              )}
              <span>/</span>
            </span>
          ))}
          <span className="truncate text-ink">{title}</span>
        </nav>
        <span className="min-w-0 truncate text-[13px] leading-4 text-ink sm:hidden">{title}</span>
      </div>
      <div className="flex shrink-0 items-center gap-[10px]">{right}</div>
    </header>
  );
}
