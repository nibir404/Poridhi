"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, Maximize2, Menu, Minimize2, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ViewToggle } from "@/components/browse/parts";
import { cn } from "@/lib/cn";
import { PanelIcon } from "./icons";
import { ZoomControls, type PanZoomApi } from "./PanZoom";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------- Sidebar bits ------------------------------ */

export function SidebarHeader({ percent, onCollapse }: { percent: number; onCollapse?: () => void }) {
  return (
    <div className="relative flex flex-col gap-5 border-b border-line px-5 pt-6 pb-5">
      <Link href="/app" aria-label="Poridhi home" className="block w-[120px]">
        <Image src="/assets/logo.png" alt="Poridhi" width={120} height={20} className="h-5 w-auto" priority />
      </Link>
      <div className="flex flex-col gap-2.5">
        <div className="flex justify-between text-[14px] leading-[18px]">
          <span className="text-ink">Progress</span>
          <span className="font-mono text-accent">{percent}%</span>
        </div>
        <div className="h-1 overflow-hidden rounded-[2px] bg-line">
          <motion.div className="h-full rounded-[2px] bg-accent" initial={{ width: 0 }} animate={{ width: `${percent}%` }} transition={{ duration: 0.9, ease: EASE }} />
        </div>
      </div>
      {onCollapse && (
        <button
          type="button"
          onClick={onCollapse}
          aria-label="Collapse sidebar"
          className="absolute top-[19px] right-[14px] hidden size-8 items-center justify-center rounded-[4px] text-ink-3 transition-colors hover:bg-raised hover:text-ink lg:flex"
        >
          <PanelIcon />
        </button>
      )}
    </div>
  );
}

/** Active nav row in the sidebar (number · name · count). */
export function SidebarGroupRow({ num, label, count, active, href }: { num: string; label: string; count?: string; active?: boolean; href?: string }) {
  const cls = cn(
    "flex items-center gap-2.5 px-5 py-2.5 transition-colors",
    active ? "border-l-2 border-accent bg-card pl-[18px]" : "hover:bg-card/60",
  );
  const inner = (
    <>
      <span className={cn("font-mono text-[11px] leading-[14px]", active ? "text-accent" : "text-ink-3")}>{num}</span>
      <span className={cn("min-w-0 grow basis-0 truncate text-[14px] leading-[18px]", active ? "font-medium text-ink" : "text-ink-2")}>{label}</span>
      {count && <span className="font-mono text-[11px] leading-[14px] text-ink-3">{count}</span>}
    </>
  );
  return href ? (
    <Link href={href} className={cls}>
      {inner}
    </Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

/* --------------------------------- Shell ---------------------------------- */

export function CanvasShell({
  sidebar,
  rail,
  collapsedInitial = false,
  title,
  crumbs,
  backHref,
  gridHref,
  canvasHref,
  api,
  desktopCanvas,
  mobileContent,
  nextUp,
  overlays,
}: {
  sidebar: React.ReactNode;
  rail: React.ReactNode;
  collapsedInitial?: boolean;
  title: string;
  crumbs: { label: string; href?: string; current?: boolean }[];
  backHref: string;
  gridHref: string;
  canvasHref: string;
  api: PanZoomApi;
  desktopCanvas: React.ReactNode;
  mobileContent: React.ReactNode;
  nextUp?: React.ReactNode;
  overlays?: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(collapsedInitial);
  const [drawer, setDrawer] = useState(false);
  const [full, setFull] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => setCollapsed(collapsedInitial), [collapsedInitial]);
  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", on);
    return () => document.removeEventListener("fullscreenchange", on);
  }, []);

  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else rootRef.current?.requestFullscreen?.().catch(() => {});
  };

  return (
    <div ref={rootRef} className="flex h-dvh min-h-[560px] overflow-hidden bg-window text-ink">
      {/* Desktop sidebar: 320 ↔ 56 */}
      <motion.aside
        initial={false}
        animate={{ width: collapsed ? 56 : 320 }}
        transition={{ duration: 0.35, ease: EASE }}
        className="relative hidden h-full shrink-0 overflow-hidden border-r border-line bg-terminal lg:block"
      >
        <AnimatePresence initial={false} mode="popLayout">
          {collapsed ? (
            <motion.div key="rail" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="flex h-full w-14 flex-col items-center gap-2 pt-16">
              <button
                type="button"
                onClick={() => setCollapsed(false)}
                aria-label="Expand sidebar"
                className="absolute top-4 right-[13px] flex size-8 items-center justify-center rounded-[4px] text-ink-3 transition-colors hover:bg-raised hover:text-ink"
              >
                <PanelIcon collapsed />
              </button>
              {rail}
            </motion.div>
          ) : (
            <motion.div key="full" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="no-scrollbar h-full w-80 overflow-y-auto" data-lenis-prevent>
              <SidebarSlot onCollapse={() => setCollapsed(true)}>{sidebar}</SidebarSlot>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {drawer && (
          <>
            <motion.div key="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDrawer(false)} className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] lg:hidden" />
            <motion.aside
              key="drawer"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.35, ease: EASE }}
              className="no-scrollbar fixed inset-y-0 left-0 z-50 w-[min(320px,86vw)] overflow-y-auto border-r border-line bg-terminal lg:hidden"
              data-lenis-prevent
              onClick={(e) => {
                if ((e.target as HTMLElement).closest("a")) setDrawer(false);
              }}
            >
              <button type="button" aria-label="Close menu" onClick={() => setDrawer(false)} className="absolute top-5 right-3 z-10 flex size-8 items-center justify-center rounded-[4px] text-ink-3 hover:bg-raised hover:text-ink">
                <X className="size-4" />
              </button>
              {sidebar}
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-3 py-3 sm:px-5 lg:h-20 lg:pl-7">
          <div className="flex min-w-0 items-center gap-3 lg:gap-5">
            <button type="button" aria-label="Open course menu" onClick={() => setDrawer(true)} className="flex size-8 shrink-0 items-center justify-center rounded-[4px] text-ink-2 hover:bg-raised lg:hidden">
              <Menu className="size-[18px]" />
            </button>
            <Link href={backHref} aria-label="Back" className="group hidden shrink-0 rounded-[4px] p-1 text-accent transition-colors hover:bg-raised sm:block">
              <ArrowLeft className="size-5 transition-transform group-hover:-translate-x-0.5" strokeWidth={2} />
            </Link>
            <div className="flex min-w-0 flex-col gap-1.5">
              <h1 className="truncate text-[17px] leading-5 font-medium text-ink lg:text-[20px]">{title}</h1>
              <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 overflow-hidden text-[13px] leading-4 whitespace-nowrap">
                {crumbs.map((c, i) => (
                  <span key={i} className={cn("flex min-w-0 items-center gap-2", !c.current && i < crumbs.length - 1 && "hidden md:flex")}>
                    {i > 0 && <span className="hidden text-ink-3 md:inline">/</span>}
                    {c.href ? (
                      <Link href={c.href} className={cn("truncate transition-colors hover:text-ink", c.current ? "text-accent" : "text-ink-3")}>
                        {c.label}
                      </Link>
                    ) : (
                      <span className={cn("truncate", c.current ? "text-accent" : "text-ink-3")}>{c.label}</span>
                    )}
                  </span>
                ))}
              </nav>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <ViewToggle value="canvas" gridHref={gridHref} canvasHref={canvasHref} compact />
            <div className="hidden items-center gap-3 lg:flex">
              <ZoomControls api={api} />
              <button
                type="button"
                onClick={toggleFull}
                aria-label={full ? "Exit full screen" : "Full screen"}
                className="flex h-8 w-10 items-center justify-center rounded-[4px] border border-line bg-card text-ink-3 transition-colors hover:border-line-strong hover:text-ink"
              >
                {full ? <Minimize2 className="size-4" strokeWidth={2} /> : <Maximize2 className="size-4" strokeWidth={2} />}
              </button>
            </div>
          </div>
        </header>

        <div className="relative hidden min-h-0 flex-1 lg:flex">{desktopCanvas}</div>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto lg:hidden" data-lenis-prevent>
          {mobileContent}
        </div>
        {nextUp && <div className="lg:hidden">{nextUp}</div>}
      </div>
      {overlays}
    </div>
  );
}

function SidebarSlot({ children, onCollapse }: { children: React.ReactNode; onCollapse: () => void }) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={onCollapse}
        aria-label="Collapse sidebar"
        className="absolute top-[19px] right-[14px] z-10 flex size-8 items-center justify-center rounded-[4px] text-ink-3 transition-colors hover:bg-raised hover:text-ink"
      >
        <PanelIcon />
      </button>
      {children}
    </div>
  );
}

/* ------------------------------- Next up bar ------------------------------- */

export function NextUpBar({
  label,
  labelTone,
  title,
  secondary,
  primary,
  primaryHref,
  secondaryHref,
  onSecondary,
  floating,
}: {
  label: string;
  labelTone: "muted" | "success" | "warning";
  title: string;
  secondary: string;
  primary: string;
  primaryHref?: string;
  secondaryHref?: string;
  onSecondary?: () => void;
  floating?: boolean;
}) {
  const tone = labelTone === "success" ? "text-success" : labelTone === "warning" ? "text-warning" : "text-ink-3";
  const btn = "inline-flex h-8 shrink-0 items-center justify-center rounded-[4px] px-3.5 text-[13px] leading-4 whitespace-nowrap transition-[background-color,border-color,box-shadow] duration-200 active:scale-[0.97]";
  const sec = cn(btn, "border border-line text-ink hover:border-line-strong hover:bg-raised");
  const pri = cn(btn, "bg-accent font-medium text-on-accent hover:bg-accent-hover btn-sheen");
  return (
    <motion.div
      key={title}
      data-no-pan
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE, delay: 0.25 }}
      className={cn(
        "flex flex-wrap items-center gap-x-3.5 gap-y-2 border-line bg-card",
        floating
          ? "absolute bottom-6 left-1/2 z-20 min-h-14 w-[640px] max-w-[calc(100%-48px)] -translate-x-1/2 flex-nowrap rounded-[2px] border py-2 pr-2 pl-[18px] shadow-[0_16px_32px_rgb(0_0_0/0.4)]"
          : "border-t px-4 py-3 pb-[max(12px,env(safe-area-inset-bottom))]",
      )}
    >
      <span className={cn("shrink-0 font-mono text-[11px] leading-[14px] tracking-[0.06em]", tone)}>{label}</span>
      <span className={cn("min-w-0 grow basis-0 text-[14px] leading-[18px] text-ink", !floating && "basis-[60%]")}>{title}</span>
      <div className={cn("flex gap-2", floating ? "gap-3.5" : "w-full [&>*]:flex-1")}>
        {secondaryHref ? (
          <Link href={secondaryHref} className={sec}>
            {secondary}
          </Link>
        ) : (
          <button type="button" onClick={onSecondary} className={sec}>
            {secondary}
          </button>
        )}
        {primaryHref ? (
          <Link href={primaryHref} className={pri}>
            {primary}
          </Link>
        ) : (
          <button type="button" className={pri}>
            {primary}
          </button>
        )}
      </div>
    </motion.div>
  );
}

/* ------------------------------ Badge + node -------------------------------- */

export function RailNumber({ label, active, href }: { label: string; active?: boolean; href?: string }) {
  const cls = cn(
    "flex size-9 shrink-0 items-center justify-center rounded-[2px] font-mono text-[12px] leading-4 transition-colors",
    active ? "border border-accent bg-raised text-ink" : "text-ink-3 hover:bg-raised hover:text-ink",
  );
  return href ? (
    <Link href={href} className={cls} aria-current={active ? "page" : undefined}>
      {label}
    </Link>
  ) : (
    <span className={cls}>{label}</span>
  );
}
