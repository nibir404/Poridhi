"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CloseIcon, FlameIcon, FreezeIcon } from "@/components/streak/primitives";
import { streak } from "@/data/progress";

const EASE = [0.22, 1, 0.36, 1] as const;

/** S02 · "Your streak ends at midnight" bar above the greeting. */
export function AtRiskBar() {
  const [open, setOpen] = useState(true);
  return (
    <AnimatePresence initial>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -10, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: -6, height: 0, marginBottom: -24 }}
          transition={{ duration: 0.45, ease: EASE }}
          className="overflow-hidden"
        >
          <div className="flex items-start gap-3 rounded-[2px] border border-[#3D3122] bg-[#1F1A14] px-[14px] py-[10px] md:items-center">
            <span className="mt-0.5 md:mt-0">
              <FlameIcon size={15} />
            </span>
            <div className="flex min-w-0 grow basis-0 flex-col gap-2 md:flex-row md:items-center md:gap-3">
              <div className="flex min-w-0 flex-col gap-0.5 lg:flex-row lg:gap-3">
                <span className="text-[13px] leading-4 text-ink">Your {streak.days}-day streak ends at midnight.</span>
                <span className="text-[13px] leading-4 text-ink-3">One passed check keeps it. Lab 04 needs 2 more, about 12 min.</span>
              </div>
              <span className="hidden grow md:block" />
              <div className="flex items-center gap-3">
                <Countdown />
                <Link href="/lab/introduction-to-jq?state=terminal" className="inline-flex h-8 shrink-0 items-center rounded-[4px] bg-warning px-3 text-[12px] leading-4 font-medium text-[var(--c-warning-tint)] transition-[filter,transform] hover:brightness-110 active:scale-[0.97]">
                  Resume lab 04
                </Link>
              </div>
            </div>
            <button aria-label="Dismiss" onClick={() => setOpen(false)} className="flex size-6 shrink-0 items-center justify-center rounded-[4px] transition-colors hover:bg-[#2B2219]">
              <CloseIcon />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/** Ticks once a minute so the bar feels live: starts at 4h 52m. */
function Countdown() {
  const [mins, setMins] = useState(4 * 60 + 52);
  useEffect(() => {
    const t = setInterval(() => setMins((m) => Math.max(0, m - 1)), 60_000);
    return () => clearInterval(t);
  }, []);
  return <span className="font-mono text-[12px] leading-4 whitespace-nowrap text-warning tabular-nums">{Math.floor(mins / 60)}h {mins % 60}m left</span>;
}

/** L00.1 · popover under the navbar streak counter. */
export function StreakPopover() {
  const [open, setOpen] = useState(true);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, []);
  return (
    <AnimatePresence>
      {open && (
        <>
          <button aria-label="Close streak details" className="fixed inset-0 z-[45] cursor-default" onClick={() => setOpen(false)} />
          <motion.div
            role="dialog"
            aria-label="Streak details"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.3, ease: EASE }}
            style={{ originX: 0.7, originY: 0 }}
            className="fixed inset-x-3 top-[64px] z-50 flex flex-col gap-[14px] rounded-[2px] border border-line bg-card p-[18px] shadow-[0_16px_40px_#00000080] sm:inset-x-auto sm:right-4 sm:w-[330px] md:top-[76px] md:right-[62px] 3xl:right-[calc((100vw-1920px)/2+62px)]"
          >
            <div className="flex items-center gap-[10px]">
              <FlameIcon size={22} color="var(--c-danger)" />
              <div className="flex flex-col">
                <span className="text-[16px] leading-5 font-semibold text-ink">{streak.days}-day streak</span>
                <span className="text-[12px] leading-4 text-ink-3">{streak.bestShort}</span>
              </div>
            </div>
            <div className="flex flex-col gap-2 rounded-[2px] border border-line-soft bg-window p-3">
              <div className="flex justify-between">
                <span className="text-[12px] leading-4 text-ink-2">Today</span>
                <span className="flex h-[22px] shrink-0 items-center rounded-[2px] bg-[#2A2016] px-2 text-[11px] leading-[14px] text-warning">Not yet</span>
              </div>
              <span className="text-[13px] leading-4 text-ink">Pass one check in any lab to keep it.</span>
              <span className="text-[12px] leading-4 text-ink-3">Lab 04 needs 2 more checks, about 12 min.</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[12px] leading-4 text-ink-3">7 days → +50 coins</span>
              <Link href="/lab/introduction-to-jq?state=terminal" className="inline-flex h-8 items-center rounded-[4px] bg-accent px-3 text-[12px] leading-4 font-medium text-on-accent transition-shadow btn-sheen">
                Resume lab 04
              </Link>
            </div>
            <Link href="/app/streak" className="-mt-1 text-[12px] leading-4 text-ink-4 transition-colors hover:text-ink-2">
              See full streak →
            </Link>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

/** L00.2 · "The timer keeps running" toast. */
export function ExamToast() {
  return (
    <motion.div
      role="status"
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.4, ease: EASE }}
      className="fixed inset-x-3 bottom-[76px] z-50 sm:inset-x-auto sm:left-1/2 sm:w-[500px] sm:-translate-x-1/2 lg:bottom-9"
    >
      <div className="flex items-center gap-3 rounded-[2px] border border-[var(--c-warning-tint)] bg-[var(--c-warning-tint)] py-3 pr-3 pl-4 shadow-[0_16px_40px_#00000080]">
        <motion.svg width="18" height="18" viewBox="0 0 24 24" className="shrink-0" aria-hidden>
          <circle cx="12" cy="13" r="8" fill="none" stroke="var(--c-warning)" strokeWidth="2" strokeLinecap="round" />
          <motion.path d="M12 9v4l2 2" fill="none" stroke="var(--c-warning)" strokeWidth="2" strokeLinecap="round" animate={{ rotate: 360 }} style={{ originX: "12px", originY: "13px" }} transition={{ duration: 6, repeat: Infinity, ease: "linear" }} />
        </motion.svg>
        <div className="flex min-w-0 grow basis-0 flex-col gap-[2px]">
          <span className="text-[13px] leading-4 font-medium text-ink">The timer keeps running</span>
          <span className="text-[12px] leading-4 text-ink-2">Your files are saved. 24:18 left on Users and groups.</span>
        </div>
        <Link href="/exam/users-and-groups?state=build" className="inline-flex h-8 shrink-0 items-center rounded-[4px] bg-warning px-3 text-[12px] leading-4 font-semibold text-[var(--c-warning-tint)] transition-[filter,transform] hover:brightness-110 active:scale-[0.97]">
          Back to exam
        </Link>
      </div>
    </motion.div>
  );
}

/** S04 · "A freeze saved your streak" toast. */
export function FreezeToast() {
  const [open, setOpen] = useState(true);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          transition={{ duration: 0.5, delay: 0.4, ease: EASE }}
          className="fixed inset-x-3 bottom-[76px] z-50 sm:inset-x-auto sm:right-4 sm:w-[380px] lg:right-9 lg:bottom-16"
        >
          <div className="flex gap-[14px] rounded-[2px] border border-line bg-card px-[18px] py-4 shadow-[0_16px_40px_#00000080]">
            <motion.span
              className="flex size-9 shrink-0 items-center justify-center rounded-[2px] border border-[var(--c-accent-tint)] bg-[var(--c-accent-tint)]"
              initial={{ rotate: -90, scale: 0.6 }}
              animate={{ rotate: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.6 }}
            >
              <FreezeIcon />
            </motion.span>
            <div className="flex min-w-0 grow basis-0 flex-col gap-1">
              <span className="text-[14px] leading-[18px] text-ink">A freeze saved your streak</span>
              <span className="text-[12px] leading-[18px] text-ink-3">You missed yesterday, so we used one. Still 6 days. 0 freezes left, next one in 4 days.</span>
              <Link href="/app/streak" className="pt-1 text-[12px] leading-4 text-accent transition-colors hover:text-accent-hover">
                See streak →
              </Link>
            </div>
            <button aria-label="Dismiss" onClick={() => setOpen(false)} className="flex size-6 shrink-0 items-center justify-center rounded-[4px] transition-colors hover:bg-raised">
              <CloseIcon color="var(--c-ink-4)" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
