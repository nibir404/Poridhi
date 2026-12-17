"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { leaderboard, type Period, type Podium } from "@/data/marketing";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { CoinIcon, PRow, gutter } from "./primitives";

const periods: { value: Period; label: string }[] = [
  { value: "weekly", label: "Weekly" },
  { value: "monthly", label: "Monthly" },
  { value: "all", label: "All time" },
];

const medal = {
  1: { ring: "var(--c-warning)", glow: "color-mix(in srgb, var(--c-warning) 25%, transparent)", badge: "bg-warning text-[var(--c-on-warning)]" },
  2: { ring: "#C9CDC0", glow: "#C9CDC026", badge: "bg-[#C9CDC0] text-[#282C22]" },
  3: { ring: "#9A6A4A", glow: "#9A6A4A33", badge: "bg-[#9A6A4A] text-[#FFF3E8]" },
} as const;

const Trophy = ({ className, size = 14 }: { className?: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={cn("shrink-0 text-ink-3", className)} aria-hidden>
    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6M18 9h1.5a2.5 2.5 0 0 0 0-5H18M4 22h16M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22M18 2H6v7a6 6 0 0 0 12 0V2Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function LeaderboardView() {
  const state = useScreenState<"signed-in" | "signed-out">("signed-in");
  const [period, setPeriod] = useState<Period>("weekly");
  const data = leaderboard[period];
  const [first, second, third] = data.podium;

  return (
    <>
      <PRow
        innerClassName={cn("flex flex-col items-center gap-10 pt-12 pb-14 sm:pt-16", gutter)}
        innerStyle={{
          background:
            "radial-gradient(40% 45%, rgba(232,177,135,0.1) 0%, rgba(232,177,135,0) 100%), radial-gradient(circle, color-mix(in_oklab,var(--color-ink)_7%,transparent) 1px, transparent 1.5px) 0 0 / 24px 24px",
        }}
      >
        <Reveal className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.035em] text-ink sm:text-[52px] sm:leading-[56px]">Leaderboard</h1>
          <p className="text-[17px] leading-[26px] text-ink-3">Coins come from finished labs, passed exams and completed interviews.</p>
        </Reveal>

        <div role="tablist" className="flex gap-1 rounded-[8px] border border-line-strong bg-raised p-1">
          {periods.map((p) => (
            <button
              key={p.value}
              role="tab"
              aria-selected={period === p.value}
              onClick={() => setPeriod(p.value)}
              className={cn("relative flex h-9 items-center px-4 text-[14px] leading-[18px] transition-colors sm:px-5", period === p.value ? "text-ink" : "text-ink-3 hover:text-ink-2")}
            >
              {period === p.value && <motion.span layoutId="lb-period" className="absolute inset-0 rounded-[6px] bg-line-strong" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              <span className="relative">{p.label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div key={period} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="grid w-full max-w-[892px] grid-cols-[1fr_1.07fr_1fr] items-end gap-2 sm:gap-4">
            <PodiumCol p={second} place={2} height={180} />
            <PodiumCol p={first} place={1} height={240} ends={data.ends} />
            <PodiumCol p={third} place={3} height={150} />
          </motion.div>
        </AnimatePresence>

        <Reveal delay={0.2}>
          {state === "signed-in" ? (
            <div className="flex min-h-10 flex-wrap items-center justify-center gap-x-2 rounded-[20px] border border-line-strong bg-raised px-4 py-2 text-center text-[14px] leading-[18px]">
              <span className="text-ink-3">You earned</span>
              <span className="text-warning">
                <CountUp value={data.earned} /> coins
              </span>
              <span className="text-ink-3">{period === "all" ? "in total and rank" : `this ${period === "weekly" ? "week" : "month"} and rank`}</span>
              <span className="text-ink">
                {data.you.place.toLocaleString("en-US")} of {data.total.toLocaleString("en-US")}
              </span>
            </div>
          ) : (
            <Link href="/sign-in" className="flex h-10 items-center gap-2 rounded-[20px] border border-line-strong bg-raised px-4 text-[14px] leading-[18px] text-ink-3 transition-colors hover:border-ink-4 hover:text-ink">
              <span className="text-accent">Sign in</span> to see your rank
            </Link>
          )}
        </Reveal>
      </PRow>

      <PRow innerClassName="flex flex-col gap-2 px-4 pt-10 pb-16 sm:px-6 lg:px-[120px]">
        <div className="flex items-center gap-4 px-4 pb-2 text-[13px] leading-4 text-ink-3 sm:px-5">
          <span className="w-10 shrink-0 sm:w-14">Place</span>
          <span className="grow">Learner</span>
          <span className="hidden w-[200px] shrink-0 sm:block">Lab group</span>
          <span className="w-[90px] shrink-0 text-right sm:w-[120px]">Coins</span>
        </div>
        <Stagger key={period} className="flex flex-col gap-2">
          {data.rows.map((r) => (
            <StaggerItem key={r.place}>
              <div className="group flex h-14 items-center gap-4 rounded-[10px] border border-line-strong bg-raised px-4 transition-[border-color,transform,background-color] duration-200 hover:-translate-y-px hover:border-ink-4 hover:bg-pill sm:px-5">
                <span className="flex w-10 shrink-0 items-center gap-[6px] sm:w-14">
                  <Trophy className="transition-transform group-hover:-rotate-12" />
                  <span className="font-mono text-[14px] leading-[18px] text-ink-3">{r.place}</span>
                </span>
                <span className="flex min-w-0 grow items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] border border-line-strong bg-pill text-[12px] leading-4 text-ink">{r.initials}</span>
                  <span className="truncate text-[15px] leading-[18px] text-ink">{r.name}</span>
                </span>
                <span className="hidden w-[200px] shrink-0 text-[14px] leading-[18px] text-ink-3 sm:block">{r.group}</span>
                <span className="flex w-[90px] shrink-0 items-center justify-end gap-[6px] sm:w-[120px]">
                  <CoinIcon />
                  <CountUp value={r.coins} className="font-mono text-[14px] leading-[18px] text-ink" />
                </span>
              </div>
            </StaggerItem>
          ))}
          {state === "signed-in" && (
            <StaggerItem>
              <div className="mt-3 flex h-14 items-center gap-4 rounded-[10px] border border-accent bg-pill px-4 shadow-[0_0_0_4px_rgb(176_179_252/0.06)] sm:px-5">
                <span className="w-10 shrink-0 font-mono text-[14px] leading-[18px] text-accent sm:w-14">{data.you.place.toLocaleString("en-US")}</span>
                <span className="flex min-w-0 grow items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-accent text-[12px] leading-4 text-on-accent">{data.you.initials}</span>
                  <span className="text-[15px] leading-[18px] text-ink">You</span>
                </span>
                <span className="hidden w-[200px] shrink-0 text-[14px] leading-[18px] text-ink-3 sm:block">{data.you.group}</span>
                <span className="flex w-[90px] shrink-0 items-center justify-end gap-[6px] sm:w-[120px]">
                  <CoinIcon />
                  <CountUp value={data.you.coins} className="font-mono text-[14px] leading-[18px] text-ink" />
                </span>
              </div>
            </StaggerItem>
          )}
        </Stagger>
      </PRow>
    </>
  );
}

function PodiumCol({ p, place, height, ends }: { p: Podium; place: 1 | 2 | 3; height: number; ends?: string }) {
  const m = medal[place];
  const big = place === 1;
  return (
    <div className="flex min-w-0 flex-col items-center gap-[10px] sm:gap-[14px]">
      {big && (
        <motion.div initial={{ y: -8, opacity: 0, rotate: -12 }} animate={{ y: 0, opacity: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.5 }}>
          <Trophy size={28} className="text-warning" />
        </motion.div>
      )}
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.15 + (3 - place) * 0.08 }}
        whileHover={{ scale: 1.06, rotate: place === 2 ? -3 : 3 }}
        className={cn("flex shrink-0 items-center justify-center border-2 font-medium text-ink", big ? "size-16 rounded-[16px] bg-line-strong text-[22px] sm:size-[88px] sm:rounded-[20px] sm:text-[26px]" : "size-14 rounded-[14px] bg-pill text-[18px] sm:size-[72px] sm:rounded-[16px] sm:text-[22px]")}
        style={{ borderColor: m.ring, boxShadow: `${m.glow} 0px 0px ${big ? 56 : 40}px` }}
      >
        {p.initials}
      </motion.div>
      <div className={cn("max-w-full truncate text-center font-medium text-ink", big ? "text-[15px] leading-5 sm:text-[20px]" : "text-[14px] leading-[18px] sm:text-[18px] sm:leading-[22px]")}>{p.name}</div>
      <motion.div
        initial={{ height: 0 }}
        animate={{ height }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.1 + (3 - place) * 0.1 }}
        className={cn("flex w-full flex-col items-center gap-3 overflow-hidden rounded-t-[12px] border-x border-t px-2 sm:px-6", big ? "py-6 sm:py-7" : "py-4 sm:py-6")}
        style={{
          borderColor: big ? "color-mix(in srgb, var(--c-warning) 40%, transparent)" : "var(--color-line-strong)",
          backgroundImage: big ? "linear-gradient(180deg, color-mix(in srgb, var(--c-warning) 15%, transparent) 0%, color-mix(in srgb, var(--c-raised) 0%, transparent) 100%)" : "linear-gradient(180deg, var(--color-pill) 0%, transparent 100%)",
        }}
      >
        <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-[8px] font-mono text-[14px] leading-[18px] sm:size-8", m.badge)}>{place}</span>
        <span className="flex items-center gap-1.5 sm:gap-2">
          <CoinIcon size={big ? 24 : 20} className="hidden sm:block" />
          <CountUp value={p.coins} className={cn("font-medium text-ink", big ? "text-[20px] leading-7 sm:text-[30px] sm:leading-9" : "text-[17px] leading-6 sm:text-[24px] sm:leading-[30px]")} />
        </span>
        <span className="text-center text-[12px] leading-4 text-ink-3 sm:text-[13px]">
          {p.group} · {p.modules} modules
        </span>
        {big && ends && (
          <span className="hidden items-center gap-[6px] pt-2 font-mono text-[12px] leading-4 text-ink-3 sm:flex">
            <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden>
              <circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" className="text-ink-3" strokeWidth="2" />
              <path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3" fill="none" stroke="currentColor" className="text-ink-3" strokeWidth="2" strokeLinecap="round" />
            </svg>
            {ends}
          </span>
        )}
      </motion.div>
    </div>
  );
}
