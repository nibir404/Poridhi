"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { AnimatedNumber, Burst, StatusGlyph, useShake } from "@/components/motion/micro";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { checks, type Lab } from "@/data/lab";
import { CopyIcon } from "../CopyButton";
import { IconAlarm, IconBranch, IconCheck, IconChevronRight, IconDatabase, IconGlobe, IconInfo, IconKey, IconSpinner, IconTerminal, IconX, PukuLogo } from "../icons";

function useOutside(ref: React.RefObject<HTMLElement | null>, onOut: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const down = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOut();
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && onOut();
    const t = setTimeout(() => document.addEventListener("mousedown", down), 0);
    document.addEventListener("keydown", key);
    return () => {
      clearTimeout(t);
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [ref, onOut, active]);
}

const pop = { initial: { opacity: 0, y: -6, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, exit: { opacity: 0, y: -6, scale: 0.98 }, transition: { duration: 0.16, ease: [0.22, 1, 0.36, 1] as const } };

/* ------------------------------ L05.05 New tab menu ------------------------------ */

export type NewTabKind = "terminal" | "puku-cli" | "exposed";

export function NewTabMenu({ open, onClose, onPick, left }: { open: boolean; onClose: () => void; onPick: (k: NewTabKind) => void; left?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, onClose, open);
  const items: { k: NewTabKind; title: string; sub: string; icon: React.ReactNode; kbd?: string }[] = [
    { k: "terminal", title: "Terminal", sub: "New shell on the lab machine", icon: <IconTerminal size={16} className="text-accent" />, kbd: "⌃⇧`" },
    { k: "puku-cli", title: "Puku CLI", sub: "Terminal with the Puku agent ready", icon: <PukuLogo width={14} height={18} /> },
    { k: "exposed", title: "Exposed app", sub: "Preview a port from the load balancer", icon: <IconGlobe size={16} className="text-ink-3" /> },
  ];
  return (
    <AnimatePresence>
      {open && (
        <motion.div ref={ref} role="menu" aria-label="Open a new tab" {...pop} style={left !== undefined ? { left } : undefined} className="absolute top-[40px] right-2 z-40 flex w-[300px] max-w-[calc(100vw-24px)] origin-top flex-col rounded-[2px] border border-line bg-card p-[6px] shadow-[0_24px_48px_#00000080] max-sm:!left-auto">
          <div className="px-[10px] pt-2 pb-[6px] font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-3">OPEN A NEW TAB</div>
          {items.map((it, i) => (
            <div key={it.k}>
              {i === 2 && <div className="my-0.5 h-px bg-line" />}
              <motion.button
                role="menuitem"
                autoFocus={i === 0}
                onClick={() => onPick(it.k)}
                initial={{ opacity: 0, x: -4 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.03 * i }}
                className="flex w-full items-center gap-[10px] rounded-[2px] px-[10px] py-[9px] text-left transition-colors hover:bg-pill focus-visible:bg-pill focus-visible:outline-none"
              >
                <span className="flex w-4 justify-center">{it.icon}</span>
                <span className="flex flex-1 flex-col gap-px">
                  <span className="text-[13px] leading-4 text-ink">{it.title}</span>
                  <span className="text-[12px] leading-4 text-ink-3">{it.sub}</span>
                </span>
                {it.kbd && <span className="font-mono text-[11px] leading-[14px] text-ink-3">{it.kbd}</span>}
              </motion.button>
            </div>
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------- L05.11 Cloud tray ------------------------------- */

export function CloudTray({ open, onClose, lab, onDatabases, onMachine, onIam }: { open: boolean; onClose: () => void; lab: Lab; onDatabases: () => void; onMachine: () => void; onIam: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useOutside(ref, onClose, open);
  const row = "flex w-full items-center gap-[10px] rounded-[2px] px-2 py-[10px] text-left transition-colors hover:bg-pill group";
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[55] bg-black/50 lg:hidden" />
          <motion.div
            ref={ref}
            role="dialog"
            aria-label="Cloud tray"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-3 bottom-[72px] z-[60] flex flex-col overflow-hidden rounded-[2px] border border-line bg-card shadow-[0_24px_48px_#00000080] lg:inset-x-auto lg:top-[230px] lg:bottom-auto lg:left-[60px] lg:w-[360px]"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-[14px]">
              <div className="flex flex-col gap-[2px]">
                <span className="text-[14px] leading-[18px] font-semibold text-ink">Cloud tray</span>
                <span className="text-[12px] leading-4 text-ink-3">Services and details for this lab</span>
              </div>
              <button type="button" onClick={onClose} aria-label="Close cloud tray" className="-m-1.5 rounded-[4px] p-1.5 text-ink-3 hover:bg-raised hover:text-ink">
                <IconX size={16} />
              </button>
            </div>
            <div className="flex flex-col gap-1 px-2 pt-3 pb-2">
              <span className="px-2 pb-1 font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-3">SERVICES</span>
              <button type="button" onClick={onDatabases} className={cn(row, "gap-3 bg-pill hover:bg-line-strong")}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-[2px] bg-on-accent">
                  <IconDatabase className="text-accent" />
                </span>
                <span className="flex flex-1 flex-col gap-[2px]">
                  <span className="text-[13px] leading-4 font-medium text-ink">Databases</span>
                  <span className="text-[12px] leading-4 text-ink-3">MongoDB, Redis, PostgreSQL</span>
                </span>
                <span className="font-mono text-[11px] leading-[14px] text-success">1 running</span>
                <IconChevronRight className="text-ink-3 transition-transform group-hover:translate-x-0.5" />
              </button>
              <div aria-disabled className="flex items-center gap-3 rounded-[2px] px-2 py-[10px] opacity-50">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-[2px] bg-line-strong">
                  <IconBranch className="text-ink-3" />
                </span>
                <span className="flex flex-1 flex-col gap-[2px]">
                  <span className="text-[13px] leading-4 font-medium text-ink">K8s worker node</span>
                  <span className="text-[12px] leading-4 text-ink-3">Not part of this lab</span>
                </span>
              </div>
            </div>
            <div className="flex flex-col gap-1 border-t border-line px-2 pt-2 pb-3">
              <span className="px-2 py-1 font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-3">THIS MACHINE</span>
              <div className="flex items-center justify-between p-2">
                <span className="text-[13px] leading-4 text-ink-2">Private IP</span>
                <span className="flex items-center gap-2 font-mono text-[12px] leading-4 text-ink">
                  {lab.machine.privateIp}
                  <CopyIcon text={lab.machine.privateIp} label="Copy private IP" />
                </span>
              </div>
              <div className="flex items-center justify-between p-2">
                <span className="text-[13px] leading-4 text-ink-2">Size</span>
                <span className="font-mono text-[12px] leading-4 text-ink">{lab.machine.size}</span>
              </div>
              <button type="button" onClick={onMachine} className={row}>
                <IconInfo className="text-ink-3" />
                <span className="flex-1 text-[13px] leading-4 text-ink">All machine details</span>
                <IconChevronRight className="text-ink-3 transition-transform group-hover:translate-x-0.5" />
              </button>
              <button type="button" onClick={onIam} className={row}>
                <IconKey className="text-ink-3" />
                <span className="flex-1 text-[13px] leading-4 text-ink">Poridhi IAM token</span>
                <IconChevronRight className="text-ink-3 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/* ----------------------------- L05.15 Session ending toast ----------------------------- */

export function SessionToast({ open, minutes, hoursLeft, onAdd, onDismiss }: { open: boolean; minutes: number; hoursLeft: string; onAdd: () => void; onDismiss: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.98 }}
          transition={{ type: "spring", stiffness: 360, damping: 30 }}
          className="fixed inset-x-3 bottom-[72px] z-[65] flex flex-col gap-[14px] rounded-[2px] border border-warning/40 bg-card p-[18px] shadow-[0_16px_48px_#0000008C] sm:inset-x-auto sm:right-6 sm:w-[380px] lg:bottom-[44px]"
        >
          <div className="flex gap-3">
            <motion.span animate={{ rotate: [0, -14, 14, -10, 0] }} transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 3 }} className="flex h-5">
              <IconAlarm size={20} className="text-warning" />
            </motion.span>
            <div className="flex flex-col gap-1">
              <span className="text-[14px] leading-[18px] font-medium text-ink">Session ends in {minutes} minute{minutes === 1 ? "" : "s"}</span>
              <span className="text-[13px] leading-[19px] text-ink-3">Save your files. Add time to keep the machine running, it comes from this lab&apos;s {hoursLeft} left.</span>
            </div>
          </div>
          <div className="flex gap-2 pl-8">
            <Button onClick={onAdd} className="border-0 bg-warning px-[14px] text-[var(--c-on-warning)] hover:brightness-110">
              Add 1 hour
            </Button>
            <Button onClick={onDismiss} className="border-line bg-transparent px-[14px] text-ink">
              Dismiss
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Small confirmation toast (e.g. "1 hour added"). */
export function MiniToast({ text, onDone }: { text: string | null; onDone: () => void }) {
  useEffect(() => {
    if (!text) return;
    const t = setTimeout(onDone, 2400);
    return () => clearTimeout(t);
  }, [text, onDone]);
  return (
    <AnimatePresence>
      {text && (
        <motion.div role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} className="fixed bottom-[72px] left-1/2 z-[65] flex -translate-x-1/2 items-center gap-2 rounded-[2px] border border-success-line bg-card px-3 py-2 text-[13px] whitespace-nowrap text-ink shadow-[0_16px_48px_#0000008C] lg:bottom-[44px]">
          <IconCheck size={14} strokeWidth={2.4} className="text-success" />
          {text}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* --------------------------- L05.16 Connection lost banner --------------------------- */

export function ReconnectBanner({ attempt, max, onRetry }: { attempt: number; max: number; onRetry: () => void }) {
  return (
    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="shrink-0 overflow-hidden">
      <div role="alert" className="flex items-center gap-3 border-b border-danger/40 bg-danger/10 px-4 py-3">
        <span className="flex animate-spin">
          <IconSpinner className="text-danger" />
        </span>
        <p className="min-w-0 flex-1 text-[13px] leading-4 text-ink">
          Connection lost. Reconnecting, attempt {attempt} of {max}… <span className="hidden text-ink-3 sm:inline">Your machine is still running and nothing is lost.</span>
        </p>
        <Button onClick={onRetry} className="border-line bg-transparent text-[12px] text-ink">
          Retry now
        </Button>
      </div>
    </motion.div>
  );
}

/* ----------------------------- L05.17 Check results panel ----------------------------- */

export function CheckResults({ running, passedAll, onAgain, onClose, items }: { running: boolean; passedAll: boolean; onAgain: () => void; onClose: () => void; items?: { label: string; detail: string; ok: boolean }[] }) {
  const list = items ?? (passedAll ? checks.map((c) => ({ ...c, ok: true, detail: c.ok ? c.detail : "3 lines in names.txt" })) : checks);
  /* Results resolve one row at a time (spinner → check / cross), then the
     panel celebrates (burst) or nudges (shake). */
  const [revealed, setRevealed] = useState(running ? 0 : list.length);
  const [fire, setFire] = useState(0);
  const [shakeCtl, shake] = useShake();
  useEffect(() => {
    if (running) {
      setRevealed(0);
      return;
    }
    if (revealed >= list.length) return;
    const t = setTimeout(() => setRevealed((n) => n + 1), revealed === 0 ? 120 : 170);
    return () => clearTimeout(t);
  }, [running, revealed, list.length]);
  const done = !running && revealed >= list.length;
  const settled = useRef(false);
  useEffect(() => {
    if (running) settled.current = false;
    if (!done || settled.current) return;
    settled.current = true;
    if (passedAll) setFire((n) => n + 1);
    else shake();
  }, [done, running, passedAll, shake]);
  const okCount = list.slice(0, revealed).filter((c) => c.ok).length;
  return (
    <motion.section aria-label="Check my work" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }} transition={{ type: "spring", stiffness: 380, damping: 34 }} className="flex shrink-0 flex-col border-t border-line bg-window">
      <motion.div animate={shakeCtl} className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-line px-4">
        <div className="flex min-w-0 items-center gap-[10px]">
          <span className="relative flex size-4 items-center justify-center">
            <StatusGlyph status={!done ? "running" : passedAll ? "pass" : "fail"} size={16} />
            <Burst fire={fire} radius={40} />
          </span>
          <span className="text-[13px] leading-4 font-medium whitespace-nowrap text-ink">Check my work</span>
          <span className="truncate text-[13px] leading-4 text-ink-3">
            {running ? (
              "Checking…"
            ) : (
              <>
                <AnimatedNumber value={okCount} duration={0.25} className={cn("transition-colors", done && (passedAll ? "text-success" : "text-ink-2"))} /> of {list.length} checks passed
              </>
            )}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button onClick={onAgain} disabled={running} className="border-line bg-transparent text-[12px] text-ink">
            Check again
          </Button>
          <button type="button" onClick={onClose} aria-label="Close check results" className="rounded-[4px] p-1 text-ink-3 transition-colors hover:bg-raised hover:text-ink">
            <IconX size={16} />
          </button>
        </div>
      </motion.div>
      <ul className="flex flex-col gap-[2px] px-4 pt-[10px] pb-[14px]">
        {list.map((c, i) => {
          const shown = !running && i < revealed;
          return (
            <motion.li key={c.label} initial={{ opacity: 0, x: -6 }} animate={{ opacity: shown ? 1 : 0.45, x: 0 }} transition={{ delay: running ? 0.06 * i : 0, duration: 0.2 }} className="flex min-h-8 flex-wrap items-center gap-x-[10px] gap-y-0.5 py-1">
              <StatusGlyph status={shown ? (c.ok ? "pass" : "fail") : "running"} size={15} />
              <span className="text-[13px] leading-4 text-ink">{c.label}</span>
              <AnimatePresence initial={false}>
                {shown && (
                  <motion.span initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.2 }} className={cn("font-mono text-[12px] leading-4", c.ok ? "text-ink-3" : "text-danger")}>
                    {c.detail}
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.li>
          );
        })}
      </ul>
    </motion.section>
  );
}
