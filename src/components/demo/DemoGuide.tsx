"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Compass, LogOut, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { exitDemo, getVisited, markVisited, tour, useDemo } from "./demo";

/**
 * Floating "Demo tour" shown while the demo account is active. Lists every
 * journey in order, ticks off what's been visited and links straight to it.
 */
export function DemoGuide() {
  const on = useDemo();
  const path = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [visited, setVisited] = useState<string[]>([]);

  useEffect(() => {
    if (!on) return;
    const step = tour.find((t) => t.match(path));
    if (step) markVisited(step.id);
    setVisited(getVisited());
  }, [on, path]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // Keep the marketing site clean; the tour lives inside the product.
  const inProduct = path.startsWith("/app") || path.startsWith("/lab") || path.startsWith("/exam") || path.startsWith("/interview") || path.startsWith("/quiz");
  if (!on || !inProduct) return null;

  const current = tour.findIndex((t) => t.match(path));
  const next = tour.find((t) => !visited.includes(t.id) && !t.match(path));
  const done = visited.length;

  return (
    <div className="fixed bottom-20 left-3 z-[60] flex flex-col items-start gap-2 lg:bottom-5">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            role="dialog"
            aria-label="Demo tour"
            data-lenis-prevent
            className="flex max-h-[min(560px,70vh)] w-[min(320px,calc(100vw-24px))] flex-col overflow-hidden rounded-[2px] border border-line bg-card shadow-2xl shadow-[var(--c-shadow)]"
          >
            <div className="flex items-start justify-between gap-3 border-b border-line px-4 pt-3.5 pb-3">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[10px] tracking-[0.1em] text-accent-text uppercase">Demo account</span>
                <span className="text-[14px] font-medium text-ink">Tour the whole product</span>
                <span className="text-[12px] text-ink-3">
                  {done} of {tour.length} visited · dummy data, nothing is saved
                </span>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close tour" className="flex size-8 shrink-0 items-center justify-center rounded-[4px] text-ink-3 hover:bg-raised hover:text-ink">
                <X className="size-4" />
              </button>
            </div>
            <div className="h-1 w-full bg-line">
              <motion.div className="h-full bg-accent" initial={false} animate={{ width: `${(done / tour.length) * 100}%` }} transition={{ duration: 0.5 }} />
            </div>
            <ol className="flex-1 overflow-y-auto p-1.5">
              {tour.map((t, i) => {
                const seen = visited.includes(t.id);
                const here = i === current;
                return (
                  <li key={t.id}>
                    <Link
                      href={t.href}
                      onClick={() => setOpen(false)}
                      aria-current={here ? "page" : undefined}
                      className={cn("group flex items-center gap-3 rounded-[4px] px-2.5 py-2 transition-colors", here ? "bg-raised" : "hover:bg-raised")}
                    >
                      <span
                        className={cn(
                          "flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-[10px]",
                          seen ? "border-success bg-success-tint text-success" : here ? "border-accent text-accent-text" : "border-field text-ink-4",
                        )}
                      >
                        {seen ? <Check className="size-3" strokeWidth={3} /> : i + 1}
                      </span>
                      <span className="flex min-w-0 flex-col">
                        <span className={cn("text-[13px]", here ? "text-ink" : "text-ink-2")}>{t.title}</span>
                        <span className="truncate text-[11px] text-ink-4">{t.hint}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
            <div className="flex items-center justify-between gap-2 border-t border-line p-2">
              <button
                onClick={() => {
                  exitDemo();
                  router.push("/");
                }}
                className="flex h-8 items-center gap-1.5 rounded-[4px] px-2.5 text-[12px] text-ink-3 hover:bg-raised hover:text-ink"
              >
                <LogOut className="size-3.5" /> Exit demo
              </button>
              {next && (
                <Link href={next.href} onClick={() => setOpen(false)} className="flex h-8 items-center rounded-[4px] bg-accent px-3 text-[12px] font-medium text-on-accent hover:bg-accent-hover">
                  Next: {next.title}
                </Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex h-8 items-center gap-2 rounded-[4px] border border-accent/40 bg-card px-3 text-[12px] text-ink shadow-lg shadow-[var(--c-shadow)] hover:border-accent"
      >
        <Compass className="size-3.5 text-accent-text" />
        Demo tour · {done}/{tour.length}
        <ChevronDown className={cn("size-3.5 text-ink-3 transition-transform", open ? "rotate-0" : "rotate-180")} />
      </motion.button>
    </div>
  );
}
