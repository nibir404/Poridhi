"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { AppShell } from "@/components/app/AppShell";
import { StateSwitcher, useScreenState } from "@/components/dev/StateSwitcher";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { useToast } from "@/components/feedback/Toaster";
import { useShareLink } from "@/components/shared/useShareLink";
import { calendar, streak, type DayStatus } from "@/data/progress";
import { user } from "@/data/user";
import { cn } from "@/lib/cn";
import { Bar, Burst, FlameIcon, FreezeIcon, Modal } from "./primitives";

export type StreakState = "overview" | "milestone" | "lost";
export const STREAK_STATES: { value: StreakState; label: string }[] = [
  { value: "overview", label: "S01 · Overview" },
  { value: "milestone", label: "S03 · Milestone reached" },
  { value: "lost", label: "S05 · Lost, repair" },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const card = "rounded-[2px] border border-line bg-card";

const cellStyle: Record<DayStatus, string> = {
  kept: "bg-[var(--c-success-line)] text-[var(--c-success)] hover:bg-[var(--c-success-line)]",
  freeze: "border border-[var(--c-accent-tint)] bg-[var(--c-accent-tint)] text-accent",
  missed: "text-[var(--c-ink-4)]",
  today: "border-[1.5px] border-warning text-ink",
  future: "border border-dashed border-[var(--c-line-strong)] text-[var(--c-ink-4)]",
  blank: "",
};
const cellTitle: Record<DayStatus, string> = {
  kept: "Day kept",
  freeze: "Freeze used",
  missed: "Missed",
  today: "Today, not yet kept",
  future: "",
  blank: "",
};

function HeroCard({ days }: { days: number }) {
  return (
    <Reveal className={cn(card, "flex flex-col items-stretch justify-between gap-6 p-5 sm:p-[28px] md:flex-row md:items-end")}>
      <div className="flex flex-col gap-[10px]">
        <div className="flex items-center gap-2">
          <FlameIcon size={16} />
          <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3">YOUR STREAK</span>
        </div>
        <div className="flex items-baseline gap-[10px] py-4">
          <CountUp value={days} duration={0.8} className="text-[64px] leading-8 tracking-[-0.04em] text-ink" />
          <span className="text-[22px] leading-7 text-ink-3">days</span>
        </div>
        <span className="text-[13px] leading-4 text-ink-3">{streak.best}</span>
      </div>
      <div className="flex w-full shrink-0 flex-col gap-3 rounded-[2px] border border-line bg-window px-[18px] py-4 md:w-[340px]">
        <div className="flex justify-between">
          <span className="text-[13px] leading-4 text-ink">Today</span>
          <span className="flex items-center gap-1.5 text-[12px] leading-4 text-warning">
            <span className="size-1.5 animate-pulse rounded-full bg-warning" />
            {streak.todayStatus}
          </span>
        </div>
        <span className="text-[13px] leading-5 text-ink-3">Pass one check in any lab, or pass a quiz.</span>
        <Link
          href="/lab/introduction-to-jq?state=terminal"
          className="inline-flex h-8 items-center self-start rounded-[4px] bg-accent px-[14px] text-[13px] leading-4 font-medium text-on-accent transition-[box-shadow,transform] btn-sheen active:scale-[0.97]"
        >
          Resume lab 04
        </Link>
      </div>
    </Reveal>
  );
}

function CalendarCard() {
  const weeks: (typeof calendar)[] = [];
  for (let i = 0; i < calendar.length; i += 7) weeks.push(calendar.slice(i, i + 7));
  const stats = [
    { v: streak.activeDays, l: "active days this month" },
    { v: streak.checksPassed, l: "checks passed" },
    { v: streak.freezesUsed, l: streak.freezesUsedNote },
  ];
  return (
    <Reveal delay={0.08} className={cn(card, "flex flex-col gap-8 px-4 py-5 sm:px-[28px] lg:flex-row lg:gap-[40px]")}>
      <div className="flex w-full flex-col gap-[18px] lg:w-[344px] lg:shrink-0">
        <div className="flex items-center justify-between">
          <span className="text-[15px] leading-[18px] text-ink">{streak.month}</span>
          <div className="flex gap-1">
            <button aria-label="Previous month" className="group flex size-6 items-center justify-center rounded-[4px] border border-line transition-[border-color,background-color,transform] hover:border-line-strong hover:bg-raised active:scale-90">
              <svg width="14" height="14" viewBox="0 0 24 24" className="transition-transform duration-150 group-hover:-translate-x-px">
                <path d="m15 18-6-6 6-6" fill="none" stroke="var(--c-ink-3)" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <button aria-label="Next month" disabled className="flex size-6 items-center justify-center rounded-[4px] border border-line opacity-80">
              <svg width="14" height="14" viewBox="0 0 24 24">
                <path d="m9 18 6-6-6-6" fill="none" stroke="var(--c-ink-4)" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
        <div className="flex flex-col gap-[6px]">
          <div className="grid grid-cols-7 gap-[6px]">
            {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((d) => (
              <span key={d} className="text-center font-mono text-[10px] leading-3 tracking-[0.06em] text-ink-4">
                {d}
              </span>
            ))}
          </div>
          <motion.div
            className="grid grid-cols-7 gap-[6px]"
            initial="hidden"
            whileInView="show"
            viewport={{ once: true }}
            variants={{
              hidden: {},
              show: { transition: { staggerChildren: 0.018 } },
            }}
          >
            {weeks.flat().map((c, i) => (
              <motion.div
                key={i}
                title={c.day ? `Dec ${c.day} · ${cellTitle[c.status]}` : undefined}
                variants={{
                  hidden: { opacity: 0, scale: 0.6 },
                  show: {
                    opacity: 1,
                    scale: 1,
                    transition: { duration: 0.35, ease: EASE },
                  },
                }}
                className={cn("relative flex aspect-square items-center justify-center rounded-[2px] font-mono text-[12px] leading-4 transition-[color,background-color,box-shadow] duration-150", c.day && "hover:shadow-[0_0_0_1px_var(--c-line-strong)]", cellStyle[c.status])}
              >
                {c.day}
                {c.status === "today" && (
                  <motion.span
                    className="absolute inset-[-1.5px] rounded-[2px] border border-warning"
                    animate={{ opacity: [0.8, 0], scale: [1, 1.18] }}
                    transition={{
                      duration: 1.8,
                      repeat: Infinity,
                      ease: "easeOut",
                    }}
                  />
                )}
              </motion.div>
            ))}
          </motion.div>
        </div>
      </div>
      <div className="flex grow basis-0 flex-col gap-5 lg:pt-[46px]">
        <div className="grid grid-cols-3 gap-4 lg:grid-cols-1 lg:gap-5">
          {stats.map((s) => (
            <div key={s.l} className="flex flex-col gap-1">
              <CountUp value={s.v} className="text-[28px] leading-[34px] tracking-[-0.02em] text-ink" />
              <span className="text-[12px] leading-4 text-ink-3">{s.l}</span>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-line pt-3 lg:flex-col lg:gap-2">
          <Legend swatch="bg-[var(--c-success-line)]" label="Day kept" />
          <Legend swatch="border border-[var(--c-accent-tint)] bg-[var(--c-accent-tint)]" label="Freeze used" />
          <Legend swatch="border-[1.5px] border-warning" label="Today" />
        </div>
      </div>
    </Reveal>
  );
}

function Legend({ swatch, label }: { swatch: string; label: string }) {
  return (
    <span className="flex items-center gap-2">
      <span className={cn("size-3 shrink-0 rounded-[3px]", swatch)} />
      <span className="text-[12px] leading-4 text-ink-3">{label}</span>
    </span>
  );
}

function SideRail() {
  return (
    <Stagger className="flex w-full flex-col gap-5 lg:w-[360px] lg:shrink-0">
      <StaggerItem className={cn(card, "flex flex-col gap-[14px] px-[22px] py-5")}>
        <div className="flex items-center justify-between">
          <span className="text-[15px] leading-[18px] text-ink">Streak freezes</span>
          <span className="font-mono text-[12px] leading-4 text-ink-3">
            {streak.freezes.have} / {streak.freezes.max}
          </span>
        </div>
        <div className="flex gap-2">
          <motion.div className="group flex h-[44px] grow basis-0 items-center justify-center rounded-[2px] border border-[var(--c-accent-tint)] bg-[var(--c-accent-tint)]">
            <span className="transition-transform duration-500 group-hover:rotate-180">
              <FreezeIcon />
            </span>
          </motion.div>
          <div className="flex h-[44px] grow basis-0 items-center justify-center rounded-[2px] border border-dashed border-line">
            <span className="text-[12px] leading-4 text-ink-4">{streak.freezes.nextIn}</span>
          </div>
        </div>
        <span className="text-[12px] leading-[18px] text-ink-3">Used on its own when you miss a day. You earn one every 7 days.</span>
      </StaggerItem>

      <StaggerItem className={cn(card, "flex flex-col px-[22px] pt-5 pb-2")}>
        <span className="pb-2 text-[15px] leading-[18px] text-ink">Milestones</span>
        {streak.milestones.map((m, i) => (
          <div key={m.label} className="flex items-center gap-3 border-t border-[var(--c-line-strong)] py-3">
            <span className={cn("w-[60px] shrink-0 font-mono text-[12px] leading-4 whitespace-pre", m.active ? "text-ink" : "text-ink-3")}>{m.label}</span>
            <Bar value={m.progress} color={m.active ? "var(--c-warning)" : "var(--c-ink-4)"} delay={0.2 + i * 0.12} />
            <span className={cn("text-[12px] leading-4 whitespace-nowrap", m.active ? "text-ink-2" : "text-ink-3")}>{m.reward}</span>
          </div>
        ))}
      </StaggerItem>

      <StaggerItem className={cn(card, "flex flex-col gap-[10px] px-[22px] py-5")}>
        <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3">WHAT KEEPS IT</span>
        <span className="text-[13px] leading-4 text-ink-2">Pass a lab check</span>
        <span className="text-[13px] leading-4 text-ink-2">Pass a quiz or AI exam</span>
        <span className="text-[12px] leading-4 text-ink-4">Days end at midnight, your time.</span>
      </StaggerItem>
    </Stagger>
  );
}

function MilestoneDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const week = ["M", "T", "W", "T", "F", "S", "S"];
  const { share, toast } = useShareLink("Streak link copied");
  return (
    <>
      <Modal open={open} onClose={onClose} label="7-day milestone reached">
        <div className="relative flex flex-col items-center gap-[22px] px-6 pt-[36px] pb-[28px]">
          <Burst />
          <div className="flex gap-[6px]">
            {week.map((d, i) => {
              const last = i === week.length - 1;
              return (
                <motion.span
                  key={i}
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: last ? [0, 1.25, 1] : 1, opacity: 1 }}
                  transition={{
                    delay: 0.15 + i * 0.06,
                    duration: last ? 0.5 : 0.3,
                    ease: EASE,
                  }}
                  className={cn("flex size-[30px] shrink-0 items-center justify-center rounded-full font-mono text-[10px] leading-3", last ? "bg-warning text-[var(--c-warning-tint)]" : "bg-[var(--c-success-line)] text-[var(--c-success)]")}
                >
                  {d}
                </motion.span>
              );
            })}
          </div>
          <div className="flex flex-col items-center gap-2 text-center">
            <span className="text-[26px] leading-9 tracking-[-0.02em] text-ink sm:text-[30px]">7 days in a row</span>
            <span className="text-[14px] leading-[22px] text-ink-3">A full week of passed checks. Next stop, 30 days.</span>
          </div>
          <div className="flex w-full rounded-[2px] border border-line">
            <div className="flex grow basis-0 flex-col gap-[3px] border-r border-line px-4 py-[14px]">
              <span className="text-[16px] leading-[22px] text-ink">
                +<CountUp value={50} /> coins
              </span>
              <span className="text-[12px] leading-4 text-ink-3">{(user.coins + 50).toLocaleString("en-US")} total</span>
            </div>
            <div className="flex grow basis-0 flex-col gap-[3px] px-4 py-[14px]">
              <span className="text-[16px] leading-[22px] text-ink">+1 freeze</span>
              <span className="text-[12px] leading-4 text-ink-3">2 of 2 now</span>
            </div>
          </div>
          <div className="flex w-full gap-[10px]">
            <button
              autoFocus
              onClick={onClose}
              className="inline-flex h-8 grow basis-0 items-center justify-center rounded-[4px] bg-accent text-[14px] font-medium text-on-accent transition-[box-shadow,transform] btn-sheen active:scale-[0.97]"
            >
              Keep going
            </button>
            <button onClick={() => share()} className="inline-flex h-8 items-center rounded-[4px] border border-line px-[14px] text-[14px] text-ink transition-colors hover:border-line-strong hover:bg-raised active:scale-[0.97]">
              Share
            </button>
          </div>
        </div>
      </Modal>
      {toast}
    </>
  );
}

function RepairDialog({ open, onClose, onRepair }: { open: boolean; onClose: () => void; onRepair: () => void }) {
  return (
    <Modal open={open} onClose={onClose} label="Streak ended">
      <div className="flex flex-col gap-[22px] p-6">
        <div className="flex flex-col gap-2">
          <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3">STREAK ENDED · YESTERDAY</span>
          <span className="text-[24px] leading-[34px] tracking-[-0.02em] text-ink sm:text-[28px]">Your {streak.days}-day streak ended</span>
          <span className="text-[14px] leading-[22px] text-ink-3">No freezes were left. You can bring it back once, for the next 46 hours.</span>
        </div>
        <div className="flex items-center gap-[14px] rounded-[2px] border border-line px-[18px] py-4">
          <div className="flex grow basis-0 flex-col gap-[3px]">
            <span className="text-[15px] leading-[18px] text-ink">Repair for 200 coins</span>
            <span className="text-[12px] leading-4 text-ink-3">
              You have {user.coins.toLocaleString("en-US")}. Streak goes back to {streak.days}.
            </span>
          </div>
          <span className="font-mono text-[12px] leading-4 whitespace-nowrap text-warning">46h left</span>
        </div>
        <div className="flex gap-[10px]">
          <button
            autoFocus
            onClick={onRepair}
            className="inline-flex h-8 grow basis-0 items-center justify-center rounded-[4px] bg-accent text-[14px] font-medium text-on-accent transition-[box-shadow,transform] btn-sheen active:scale-[0.97]"
          >
            Repair streak
          </button>
          <button onClick={onClose} className="inline-flex h-8 grow basis-0 items-center justify-center rounded-[4px] border border-line text-[14px] text-ink transition-colors hover:border-line-strong hover:bg-raised active:scale-[0.97]">
            Start fresh
          </button>
        </div>
        <span className="text-[12px] leading-4 text-ink-4">Your best, 11 days, stays on your profile either way.</span>
      </div>
    </Modal>
  );
}

export function StreakScreen() {
  const state = useScreenState<StreakState>("overview");
  return <StreakInner key={state} state={state} />;
}

function StreakInner({ state }: { state: StreakState }) {
  const [dialog, setDialog] = useState(state !== "overview");
  const toast = useToast();
  const close = () => setDialog(false);
  return (
    <AppShell active="progress">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 md:pt-1 lg:flex-row">
        <div className="flex min-w-0 grow basis-0 flex-col gap-5">
          <HeroCard days={state === "milestone" ? 7 : streak.days} />
          <CalendarCard />
        </div>
        <SideRail />
      </div>
      <MilestoneDialog open={state === "milestone" && dialog} onClose={close} />
      <RepairDialog
        open={state === "lost" && dialog}
        onClose={close}
        onRepair={() => {
          close();
          toast.success(`Streak repaired · back to ${streak.days} days`, { description: "200 coins spent. Keep it going today." });
        }}
      />
      <StateSwitcher states={STREAK_STATES} />
    </AppShell>
  );
}
