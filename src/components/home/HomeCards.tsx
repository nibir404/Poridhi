"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { CountUp, Spotlight, Stagger, StaggerItem } from "@/components/motion";
import { continueLab, homeStats, skills } from "@/data/progress";
import { HoursChart } from "./HoursChart";

const EASE = [0.22, 1, 0.36, 1] as const;
const MotionLink = motion.create(Link);

/** Small terminal thumbnail drawn in the Continue card (Paper "Continue" preview). */
function LabThumb() {
  const lines = [
    { w: "70%", c: "var(--c-success)" },
    { w: "90%", c: "var(--c-line-strong)" },
    { w: "55%", c: "var(--c-line-strong)" },
    { w: "80%", c: "var(--c-warning)" },
    { w: "40%", c: "var(--c-line-strong)" },
  ];
  return (
    <div className="flex w-[140px] shrink-0 flex-col gap-[6px] rounded-[2px] border border-line-soft bg-terminal p-3 transition-transform duration-300 group-hover:scale-[1.03]">
      <div className="flex gap-1">
        <span className="size-[5px] rounded-[3px] bg-[var(--c-line-strong)]" />
        <span className="size-[5px] rounded-[3px] bg-[var(--c-line-strong)]" />
      </div>
      {lines.map((l, i) => (
        <motion.span
          key={i}
          className="h-[3px] shrink-0 rounded-[2px]"
          style={{ background: l.c, originX: 0 }}
          initial={{ width: 0 }}
          whileInView={{ width: l.w }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 + i * 0.12, ease: EASE }}
        />
      ))}
      <span className="-mt-1 h-[7px] w-[4px] animate-pulse bg-ink-3" />
    </div>
  );
}

const statCard = "flex min-h-[124px] flex-col justify-between gap-6 rounded-[2px] border border-line bg-card px-[22px] py-5 transition-colors duration-200 hover:border-line-strong";

export function StatRow() {
  return (
    <Stagger className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <StaggerItem className="sm:col-span-2">
        <MotionLink href={continueLab.href} whileTap={{ scale: 0.99 }} transition={{ type: "spring", stiffness: 500, damping: 34 }} className="group block h-full rounded-[2px] focus-visible:outline-offset-4">
          <Spotlight className="flex h-full min-w-0 overflow-clip rounded-[2px] border border-line bg-card transition-colors duration-200 group-hover:border-line-strong">
          <div className="flex min-w-0 grow basis-0 flex-col justify-between gap-[18px] px-[22px] py-5">
            <div className="flex flex-col gap-[6px]">
              <span className="text-[13px] leading-4 text-ink-3">{continueLab.eyebrow}</span>
              <span className="text-[20px] leading-6 tracking-[-0.01em] text-ink">{continueLab.title}</span>
            </div>
            <div className="flex gap-[5px]">
              {Array.from({ length: continueLab.checksTotal }).map((_, i) => (
                <motion.span
                  key={i}
                  className={`h-1 grow basis-0 rounded-[2px] ${i < continueLab.checksDone ? "bg-success" : "bg-line"}`}
                  style={{ originX: 0 }}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + i * 0.08, duration: 0.45, ease: EASE }}
                />
              ))}
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[12px] leading-4 text-ink-3">
                {continueLab.checksDone} of {continueLab.checksTotal} checks · {continueLab.minutesLeft} min left
              </span>
              <span className="inline-flex h-8 shrink-0 items-center justify-center rounded-[4px] bg-accent px-3 text-[13px] leading-4 font-medium text-on-accent transition-shadow group- btn-sheen">
                Resume <span className="ml-1 inline-block transition-transform group-hover:translate-x-0.5">→</span>
              </span>
            </div>
          </div>
          <div className="hidden w-[200px] shrink-0 items-center justify-center border-l border-line-soft bg-window sm:flex">
            <LabThumb />
          </div>
          </Spotlight>
        </MotionLink>
      </StaggerItem>
      <StaggerItem className={statCard}>
        <span className="text-[13px] leading-4 text-ink-3">Labs passed</span>
        <div className="flex items-baseline gap-2">
          <CountUp value={homeStats.labsPassed} className="text-[44px] leading-[48px] tracking-[-0.03em] text-ink" />
          <span className="text-[12px] leading-4 text-success">+{homeStats.labsThisWeek} this week</span>
        </div>
      </StaggerItem>
      <StaggerItem className={statCard}>
        <span className="text-[13px] leading-4 text-ink-3">Rank this week</span>
        <div className="flex items-baseline gap-2">
          <CountUp value={homeStats.rank} prefix="#" className="text-[44px] leading-[48px] tracking-[-0.03em] text-ink" />
          <RankDelta value={homeStats.rankDelta} />
        </div>
      </StaggerItem>
    </Stagger>
  );
}

export function RankDelta({ value, suffix = "", className = "text-[12px]" }: { value: number; suffix?: string; className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-1 leading-4 text-success ${className}`}>
      <motion.span
        className="inline-block"
        initial={{ y: 8, opacity: 0 }}
        whileInView={{ y: [8, -3, 0], opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, delay: 0.6, ease: EASE }}
      >
        ↑
      </motion.span>
      {value}
      {suffix}
    </span>
  );
}

export function ChartRow() {
  return (
    <Stagger className="grid grid-cols-1 gap-3 lg:grid-cols-3">
      <StaggerItem className="flex min-w-0 flex-col gap-[14px] rounded-[2px] border border-line bg-card px-[22px] py-5 lg:col-span-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[15px] leading-[18px] text-ink">Hands-on hours</span>
          <div className="flex items-center gap-[14px]">
            <span className="flex items-center gap-[6px]">
              <span className="h-[2px] w-[14px] bg-ink" />
              <span className="text-[11px] leading-[14px] text-ink-3">You</span>
            </span>
            <span className="flex items-center gap-[6px]">
              <span className="w-[14px] border-t-2 border-dashed border-ink-4" />
              <span className="text-[11px] leading-[14px] text-ink-3">Group average</span>
            </span>
          </div>
        </div>
        <HoursChart />
      </StaggerItem>
      <StaggerItem className="flex flex-col gap-4 rounded-[2px] border border-line bg-card px-[22px] py-5">
        <div className="flex items-center justify-between">
          <span className="text-[15px] leading-[18px] text-ink">Skills proven</span>
          <span className="text-[11px] leading-[14px] text-ink-4">by checks</span>
        </div>
        {skills.map((s, i) => (
          <Link key={s.name} href={s.href} className="group -mx-2 flex flex-col gap-[6px] rounded-[2px] px-2 py-1 transition-[background-color,transform] duration-150 hover:bg-raised/40 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50">
            <div className="flex justify-between">
              <span className="text-[13px] leading-4 text-ink-2 transition-colors group-hover:text-ink">{s.name}</span>
              <CountUp value={s.checks} className="font-mono text-[12px] leading-4 text-ink" />
            </div>
            <motion.span
              className="h-[3px] shrink-0 border-t-[3px] border-dotted border-ink-3 transition-colors group-hover:border-accent"
              initial={{ width: 0 }}
              whileInView={{ width: `${s.width}%` }}
              viewport={{ once: true }}
              transition={{ duration: 0.9, delay: 0.2 + i * 0.1, ease: EASE }}
            />
          </Link>
        ))}
        <div className="flex flex-col gap-[6px]">
          <div className="flex justify-between">
            <span className="text-[13px] leading-4 text-ink-4">Sudo</span>
            <span className="font-mono text-[12px] leading-4 text-ink-4">next</span>
          </div>
          <span className="h-[3px] w-full shrink-0 border-t-[3px] border-dotted border-line" />
        </div>
      </StaggerItem>
    </Stagger>
  );
}
