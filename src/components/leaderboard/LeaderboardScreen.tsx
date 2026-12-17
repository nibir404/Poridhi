"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { AppShell } from "@/components/app/AppShell";
import { StateSwitcher, useScreenState } from "@/components/dev/StateSwitcher";
import { RankDelta } from "@/components/home/HomeCards";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Bar, Burst, Modal } from "@/components/streak/primitives";
import { Toggle } from "@/components/ui";
import { leaderAround, leaderTop, pointsRules, privacyOptions, weekResult, yourWeek, type LeaderRow } from "@/data/progress";
import { useToast } from "@/components/feedback/Toaster";
import { cn } from "@/lib/cn";
import { useShareLink } from "@/components/shared/useShareLink";

export type LeaderState = "week" | "result" | "privacy";
export const LEADER_STATES: { value: LeaderState; label: string }[] = [
  { value: "week", label: "S06 · This week" },
  { value: "result", label: "S07 · Week result" },
  { value: "privacy", label: "S08 · Privacy" },
];

const EASE = [0.22, 1, 0.36, 1] as const;
const card = "rounded-[2px] border border-line bg-card";

function Pills<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; label: string }) {
  const id = useId();
  return (
    <div role="tablist" aria-label={label} className="flex shrink-0 rounded-[2px] border border-line p-[2px]">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={on}
            onClick={() => onChange(o.value)}
            className={cn("relative px-3 py-[7px] text-[12px] leading-4 whitespace-nowrap transition-colors", on ? "text-ink" : "text-ink-3 hover:text-ink-2")}
          >
            {on && <motion.span layoutId={`lb-${id}`} className="absolute inset-0 rounded-[2px] bg-raised" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function Row({ r, shownAs, last }: { r: LeaderRow; shownAs?: string; last?: boolean }) {
  const top3 = r.rank <= 3;
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, x: -10 },
        show: { opacity: 1, x: 0, transition: { duration: 0.45, ease: EASE } },
      }}
      className={cn("group relative flex h-[60px] shrink-0 items-center gap-3 px-4 transition-colors sm:h-[52px] sm:gap-[14px] sm:px-5", !last && "border-b border-line-soft", r.you ? "bg-[var(--c-accent-tint)]" : "hover:bg-raised/60")}
    >
      {r.you && <motion.span aria-hidden className="pointer-events-none absolute inset-0 bg-accent/10" initial={{ opacity: 0 }} whileInView={{ opacity: [0, 1, 0] }} viewport={{ once: true }} transition={{ duration: 1.4, delay: 0.9 }} />}
      <span className={cn("w-6 shrink-0 font-mono text-[13px] leading-4 sm:w-[28px]", r.you ? "text-accent" : top3 ? "text-ink" : "text-ink-3")}>{r.rank}</span>
      <span className={cn("flex size-[30px] shrink-0 items-center justify-center rounded-full text-[11px] leading-[14px] transition-transform group-hover:scale-105", r.you ? "bg-accent text-on-accent" : "bg-[var(--c-line)] text-ink-2")}>
        {r.initials}
      </span>
      <div className="flex min-w-0 grow basis-0 flex-col gap-0.5">
        <span className="truncate text-[14px] leading-[18px] text-ink">
          {r.name}
          {r.you && shownAs && <span className="text-ink-3"> · shown as {shownAs}</span>}
        </span>
        <span className="truncate text-[12px] leading-4 text-ink-3 md:hidden">
          {r.track} · {r.labs} labs
        </span>
      </div>
      <span className="hidden w-[160px] shrink-0 text-[12px] leading-4 text-ink-3 md:inline">{r.track}</span>
      <span className="hidden w-[60px] shrink-0 text-right font-mono text-[12px] leading-4 text-ink-3 md:inline">{r.labs}</span>
      <span className="w-[64px] shrink-0 text-right font-mono text-[13px] leading-4 text-ink sm:w-[80px]">
        <CountUp value={r.points} duration={1} />
      </span>
    </motion.div>
  );
}

function Table({ shownAs }: { shownAs?: string }) {
  return (
    <div className={cn(card, "flex min-w-0 grow basis-0 flex-col overflow-clip")}>
      <div className="flex h-[40px] shrink-0 items-center gap-3 border-b border-line px-4 font-mono text-[10px] leading-3 tracking-[0.08em] text-ink-4 sm:gap-[14px] sm:px-5">
        <span className="w-6 shrink-0 sm:w-[28px]">#</span>
        <span className="w-[30px] shrink-0" />
        <span className="grow basis-0">ENGINEER</span>
        <span className="hidden w-[160px] shrink-0 md:inline">WORKING ON</span>
        <span className="hidden w-[60px] shrink-0 text-right md:inline">LABS</span>
        <span className="w-[64px] shrink-0 text-right sm:w-[80px]">POINTS</span>
      </div>
      <motion.div
        initial="hidden"
        whileInView="show"
        viewport={{ once: true }}
        variants={{
          hidden: {},
          show: { transition: { staggerChildren: 0.04 } },
        }}
        className="flex flex-col"
      >
        {leaderTop.map((r) => (
          <Row key={r.rank} r={r} />
        ))}
        <motion.div variants={{ hidden: { opacity: 0 }, show: { opacity: 1 } }} className="flex h-[34px] shrink-0 items-center gap-[10px] border-b border-line-soft bg-window px-4 sm:px-5">
          <motion.span
            className="h-px grow basis-0 bg-line"
            style={{ originX: 1 }}
            variants={{
              hidden: { scaleX: 0 },
              show: { scaleX: 1, transition: { duration: 0.6 } },
            }}
          />
          <span className="font-mono text-[10px] leading-3 tracking-[0.08em] whitespace-nowrap text-success">TOP 10 GET +30 COINS ON MONDAY</span>
          <motion.span
            className="h-px grow basis-0 bg-line"
            style={{ originX: 0 }}
            variants={{
              hidden: { scaleX: 0 },
              show: { scaleX: 1, transition: { duration: 0.6 } },
            }}
          />
        </motion.div>
        {leaderAround.map((r, i) => (
          <Row key={r.rank} r={r} shownAs={shownAs} last={i === leaderAround.length - 1} />
        ))}
      </motion.div>
    </div>
  );
}

function SideRail() {
  return (
    <Stagger className="flex w-full flex-col gap-5 lg:w-[340px] lg:shrink-0">
      <StaggerItem className={cn(card, "flex flex-col gap-4 p-[22px]")}>
        <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3">YOUR WEEK</span>
        <div className="flex items-baseline gap-[10px] py-2.5">
          <CountUp value={yourWeek.rank} prefix="#" className="text-[48px] leading-7 tracking-[-0.03em] text-ink" />
          <RankDelta value={yourWeek.delta} suffix=" since Monday" className="text-[13px]" />
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-[12px] leading-4 text-ink-3">
            <span>{yourWeek.toNext}</span>
            <span>{yourWeek.toTop}</span>
          </div>
          <Bar value={yourWeek.progress} color="var(--c-accent)" delay={0.4} className="grow-0" />
        </div>
        <Link href={yourWeek.nudgeHref} className="group flex items-center gap-[10px] rounded-[2px] border border-line px-[14px] py-3 transition-colors hover:border-line-strong hover:bg-raised">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--c-ink-2)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <rect width="18" height="16" x="3" y="4" rx="2" />
            <path d="m7 10 3 2-3 2M12 15h5" />
          </svg>
          <span className="grow basis-0 text-[13px] leading-4 text-ink">{yourWeek.nudge}</span>
          <span className="text-[12px] leading-4 text-accent">
            Resume <span className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
          </span>
        </Link>
      </StaggerItem>
      <StaggerItem className={cn(card, "flex flex-col px-[22px] pt-5 pb-2")}>
        <span className="pb-[6px] font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3">HOW POINTS WORK</span>
        {pointsRules.map((p) => (
          <div key={p.label} className="flex justify-between border-t border-line-soft py-[10px]">
            <span className="text-[13px] leading-4 text-ink-2">{p.label}</span>
            <span className="font-mono text-[12px] leading-4 text-ink">{p.value}</span>
          </div>
        ))}
      </StaggerItem>
    </Stagger>
  );
}

function PrivacyPopover({ open, onClose, value, onChange }: { open: boolean; onClose: () => void; value: string; onChange: (v: (typeof privacyOptions)[number]["value"]) => void }) {
  const [visible, setVisible] = useState(true);
  const toast = useToast();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    const c = (e: MouseEvent) => {
      const t = e.target as HTMLElement;
      if (ref.current && !ref.current.contains(t) && !t.closest("[data-privacy-trigger]")) onClose();
    };
    window.addEventListener("keydown", k);
    window.addEventListener("mousedown", c);
    return () => {
      window.removeEventListener("keydown", k);
      window.removeEventListener("mousedown", c);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="dialog"
          aria-label="How others see you"
          initial={{ opacity: 0, y: -6, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98 }}
          transition={{ duration: 0.25, ease: EASE }}
          style={{ originX: 1, originY: 0 }}
          className="absolute top-[calc(100%+6px)] right-0 z-40 flex w-[min(320px,calc(100vw-32px))] flex-col gap-[14px] rounded-[2px] border border-line bg-card p-[18px] shadow-[0_16px_40px_#00000080]"
        >
          <span className="text-[14px] leading-[18px] text-ink">How others see you</span>
          <div role="radiogroup" className="flex flex-col gap-1">
            {privacyOptions.map((o) => {
              const on = o.value === value;
              return (
                <button
                  key={o.value}
                  role="radio"
                  aria-checked={on}
                  onClick={() => onChange(o.value)}
                  className={cn("flex items-center gap-3 rounded-[2px] border px-3 py-[10px] text-left transition-[border-color,background-color,transform] duration-150 active:scale-[0.99]", on ? "border-accent bg-[var(--c-accent-tint)]" : "border-line hover:border-line-strong hover:bg-raised")}
                >
                  <span className={cn("size-[14px] shrink-0 rounded-full border-solid transition-all", on ? "border-4 border-accent" : "border-[1.5px] border-[var(--c-ink-4)]")} />
                  <span className="flex grow basis-0 flex-col gap-[2px]">
                    <span className="text-[13px] leading-4 text-ink">{o.label}</span>
                    <span className="text-[11px] leading-[14px] text-ink-3">{o.preview}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-3 border-t border-line pt-3">
            <div className="flex flex-col gap-[2px]">
              <span className="text-[13px] leading-4 text-ink">Show me on leaderboards</span>
              <span className="text-[11px] leading-[14px] text-ink-3">Off hides you, you still see your rank</span>
            </div>
            <Toggle
              checked={visible}
              onChange={(v) => {
                setVisible(v);
                if (v) toast.success("You're back on leaderboards");
                else toast.info("Hidden from leaderboards", { description: "You still see your own rank." });
              }}
              label="Show me on leaderboards"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ResultDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { share, toast } = useShareLink("Result link copied");
  return (
    <>
      <Modal open={open} onClose={onClose} width={460} label="Week 51 result">
        <div className="relative flex flex-col gap-[22px] p-6">
          <Burst count={18} />
          <div className="flex flex-col gap-2">
            <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3">{weekResult.eyebrow}</span>
            <div className="flex flex-wrap items-baseline gap-3">
              <motion.span
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 260,
                  damping: 14,
                  delay: 0.15,
                }}
                className="origin-left text-[52px] leading-[56px] tracking-[-0.04em] text-ink sm:text-[56px]"
              >
                #{weekResult.rank}
              </motion.span>
              <RankDelta value={10} suffix=" from last week" className="text-[14px]" />
            </div>
            <span className="text-[14px] leading-[22px] text-ink-3">{weekResult.body}</span>
          </div>
          <div className="flex rounded-[2px] border border-line">
            {weekResult.stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.3 + i * 0.08,
                  duration: 0.4,
                  ease: EASE,
                }}
                className={cn("flex min-w-0 grow basis-0 flex-col gap-[3px] px-3 py-[14px] sm:px-4", i < weekResult.stats.length - 1 && "border-r border-line")}
              >
                <span className="text-[15px] leading-[22px] text-ink sm:text-[16px]">{s.value}</span>
                <span className="text-[12px] leading-4 text-ink-3">{s.label}</span>
              </motion.div>
            ))}
          </div>
          <div className="flex gap-[10px]">
            <button
              autoFocus
              onClick={onClose}
              className="inline-flex h-8 grow basis-0 items-center justify-center rounded-[4px] bg-accent text-[14px] font-medium text-on-accent transition-[box-shadow,transform] btn-sheen active:scale-[0.97]"
            >
              Start week 52
            </button>
            <button onClick={() => share()} className="inline-flex h-8 items-center rounded-[4px] border border-line px-[14px] text-[14px] text-ink transition-colors hover:border-line-strong hover:bg-raised active:scale-[0.97]">
              Share
            </button>
          </div>
          <span className="text-[12px] leading-4 text-ink-4">Everyone starts at 0 again. All-time ranks keep counting.</span>
        </div>
      </Modal>
      {toast}
    </>
  );
}

export function LeaderboardScreen() {
  const state = useScreenState<LeaderState>("week");
  return <LeaderInner key={state} state={state} />;
}

function LeaderInner({ state }: { state: LeaderState }) {
  const [scope, setScope] = useState<"everyone" | "track" | "team">("everyone");
  const [range, setRange] = useState<"week" | "all">("week");
  const [privacyOpen, setPrivacyOpen] = useState(state === "privacy");
  const [display, setDisplay] = useState<(typeof privacyOptions)[number]["value"]>("initial");
  const [result, setResult] = useState(state === "result");
  const shownAs = state === "privacy" || privacyOpen ? privacyOptions.find((o) => o.value === display)?.preview : undefined;

  return (
    <AppShell active="leaderboard">
      <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 md:pt-1">
        <Reveal className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-2">
            <h1 className="text-[28px] leading-9 font-normal tracking-[-0.02em] text-ink sm:text-[32px] sm:leading-10">Leaderboard</h1>
            <span className="text-[13px] leading-4 text-ink-3">Week 51 · resets Monday 6:00 AM, in 3d 14h</span>
          </div>
          <div className="relative flex items-center gap-[10px]">
            <div className="no-scrollbar -mx-4 flex min-w-0 items-center gap-[10px] overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <Pills
                label="Scope"
                value={scope}
                onChange={setScope}
                options={[
                  { value: "everyone", label: "Everyone" },
                  { value: "track", label: "Linux For DevOps" },
                  { value: "team", label: "My team" },
                ]}
              />
              <Pills
                label="Range"
                value={range}
                onChange={setRange}
                options={[
                  { value: "week", label: "This week" },
                  { value: "all", label: "All time" },
                ]}
              />
            </div>
            <button
              data-privacy-trigger
              aria-label="Leaderboard privacy"
              aria-expanded={privacyOpen}
              onClick={() => setPrivacyOpen((v) => !v)}
              className={cn("flex size-8 shrink-0 items-center justify-center rounded-[4px] border transition-[border-color,background-color,transform] active:scale-90", privacyOpen ? "border-line-strong bg-raised" : "border-line hover:border-line-strong hover:bg-raised")}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={privacyOpen ? "var(--c-ink)" : "var(--c-ink-3)"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            </button>
            <PrivacyPopover open={privacyOpen} onClose={() => setPrivacyOpen(false)} value={display} onChange={setDisplay} />
          </div>
        </Reveal>
        <div className="flex flex-col gap-5 lg:flex-row">
          <Table key={`${scope}-${range}`} shownAs={shownAs} />
          <SideRail />
        </div>
      </div>
      <ResultDialog open={result} onClose={() => setResult(false)} />
      <StateSwitcher states={LEADER_STATES} />
    </AppShell>
  );
}
