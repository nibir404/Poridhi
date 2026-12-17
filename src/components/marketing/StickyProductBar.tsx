"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useLenis } from "@/components/providers/SmoothScroll";

const ICON = { strokeWidth: 1.8, fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round" } as const;

const items = [
  {
    n: "01",
    title: "Labs",
    sub: "Real VMs, checked",
    target: "products",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" {...ICON} aria-hidden>
        <rect width="18" height="16" x="3" y="4" rx="2" />
        <path d="m7 10 3 2-3 2M12 15h5" />
      </svg>
    ),
  },
  {
    n: "02",
    title: "Lab library",
    sub: "700+ labs",
    target: "products",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" {...ICON} aria-hidden>
        <rect width="7" height="7" x="3" y="3" rx="1" />
        <rect width="7" height="7" x="14" y="3" rx="1" />
        <rect width="7" height="7" x="3" y="14" rx="1" />
        <rect width="7" height="7" x="14" y="14" rx="1" />
      </svg>
    ),
  },
  {
    n: "03",
    title: "AI exam",
    sub: "Build, check, explain",
    target: "practice",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" {...ICON} aria-hidden>
        <rect width="14" height="17" x="5" y="4" rx="2" />
        <path d="M9 3h6v3H9zM9 13l2 2 4-4" />
      </svg>
    ),
  },
  {
    n: "04",
    title: "AI interview",
    sub: "Whiteboard and voice",
    target: "practice",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" {...ICON} aria-hidden>
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
      </svg>
    ),
  },
  {
    n: "05",
    title: "Puku",
    sub: "Editor, CLI, chat",
    target: "puku",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" {...ICON} aria-hidden>
        <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
      </svg>
    ),
  },
];

/**
 * M01.1 — fixed bottom bar that appears once the hero is scrolled past and
 * hides again near the footer. Tracks which product section is on screen.
 */
export function StickyProductBar({ startId = "hero", endId = "site-footer" }: { startId?: string; endId?: string }) {
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState(0);
  const lenis = useLenis();

  useEffect(() => {
    const onScroll = () => {
      const start = document.getElementById(startId);
      const end = document.getElementById(endId);
      const vh = window.innerHeight;
      const pastHero = start ? start.getBoundingClientRect().bottom < 0 : window.scrollY > vh;
      const nearEnd = end ? end.getBoundingClientRect().top < vh - 40 : false;
      setVisible(pastHero && !nearEnd);

      // Active product: the last target whose top has crossed 45% of the viewport.
      let idx = -1;
      ["products", "practice", "puku"].forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top < vh * 0.45) idx = id === "products" ? 0 : id === "practice" ? 2 : 4;
      });
      if (idx >= 0) setActive((a) => (items[a].target === items[idx].target ? a : idx));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [startId, endId]);

  const go = (i: number) => {
    setActive(i);
    const el = document.getElementById(items[i].target);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -80, duration: 1.1 });
    else el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Products"
          initial={{ y: "100%", opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: "100%", opacity: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-0 z-40 flex justify-center border-t border-line-strong bg-[var(--c-terminal)]/92 pb-[env(safe-area-inset-bottom)] shadow-[0_-16px_40px_#00000073] backdrop-blur-[16px]"
        >
          <div className="no-scrollbar flex w-full max-w-[1200px] overflow-x-auto">
            {items.map((it, i) => {
              const on = i === active;
              return (
                <button
                  key={it.n}
                  type="button"
                  onClick={() => go(i)}
                  aria-current={on ? "true" : undefined}
                  className={cn(
                    "group relative flex min-w-[64px] shrink-0 grow basis-0 items-center justify-center gap-[14px] border-l border-[var(--c-line)] px-3 py-3 text-left transition-colors duration-200 last:border-r sm:min-w-[150px] sm:justify-start md:px-[20px] md:py-[18px]",
                    on ? "bg-raised" : "hover:bg-card",
                  )}
                >
                  {on && <motion.span layoutId="product-bar-top" className="absolute inset-x-0 top-0 h-[2px] bg-accent" transition={{ type: "spring", stiffness: 380, damping: 34 }} />}
                  <span
                    className={cn(
                      "flex size-10 shrink-0 items-center justify-center rounded-[10px] border transition-[border-color,color,transform] duration-200 group-hover:scale-105",
                      on ? "border-accent text-ink" : "border-line-strong text-ink-3 group-hover:text-ink-2",
                    )}
                  >
                    {it.icon}
                  </span>
                  <span className="hidden min-w-0 flex-col gap-[3px] sm:flex">
                    <span className={cn("font-mono text-[10px] leading-3 tracking-[0.08em]", on ? "text-accent" : "text-ink-4")}>{it.n}</span>
                    <span className={cn("text-[14px] leading-[18px]", on ? "text-ink" : "text-ink-2")}>{it.title}</span>
                    <span className={cn("hidden truncate text-[12px] leading-4 lg:block", on ? "text-ink-3" : "text-ink-4")}>{it.sub}</span>
                  </span>
                  <span className="sr-only sm:hidden">{it.title}</span>
                </button>
              );
            })}
          </div>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
