"use client";

import { motion } from "framer-motion";
import { ArrowLeft, Check, Clock, Lock, RotateCw, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, Checkbox } from "@/components/ui";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { cn } from "@/lib/cn";
import { exam, howItWorks, multiOverviewStats, overviewStats, scoring, steps } from "@/data/exam";
import { user } from "@/data/user";
import { Dialog, EASE, ExamThumb, PukuMark, StepTile, useGoState } from "./parts";

export type OverviewVariant = "ready" | "locked" | "retake-waiting" | "attempt-2" | "start-confirm" | "multi";

type Item = { icon: React.ReactNode; text: string; tone?: string };

const pukuItem: Item = { icon: <PukuMark className="h-[18px] w-[14px] text-ink-2" />, text: "AI Chat allowed, and part of the review" };
const ic = "size-4 shrink-0";

function cardFor(v: OverviewVariant) {
  switch (v) {
    case "locked":
      return {
        title: "Opens after lab 03",
        items: [
          { icon: <Lock className={cn(ic, "text-warning")} strokeWidth={2} />, text: "2 of 3 labs passed — lab 03 left", tone: "text-warning" },
          { icon: <Clock className={cn(ic, "text-ink-2")} strokeWidth={2} />, text: "Timer starts when your machine is ready" },
          { icon: <RotateCw className={cn(ic, "text-ink-2")} strokeWidth={2} />, text: "2 attempts · best score counts" },
          pukuItem,
        ],
        cta: { label: "Go to lab 03", variant: "secondary" as const, href: "/app/labs/user-and-group-management" },
        foot: "You can read this page and try the sample now.",
      };
    case "retake-waiting":
      return {
        title: "Retake opens in 21h 40m",
        items: [
          { icon: <X className={cn(ic, "text-danger")} strokeWidth={2.2} />, text: "Attempt 1 scored 54 — 16 short" },
          { icon: <Clock className={cn(ic, "text-ink-2")} strokeWidth={2} />, text: "Next attempt: fresh machine, new details" },
          { icon: <RotateCw className={cn(ic, "text-ink-2")} strokeWidth={2} />, text: "Best score counts" },
          pukuItem,
        ],
        cta: { label: "Remind me when it opens", variant: "secondary" as const, toggle: "Reminder set · we'll email you" },
        foot: "Meanwhile, redo lab 03 task 3 — it's the part you missed.",
      };
    case "attempt-2":
      return {
        title: "Attempt 2 of 2 — your last one",
        items: [
          { icon: <Check className={cn(ic, "text-success")} strokeWidth={2.2} />, text: "You redid lab 03 task 3 since attempt 1" },
          { icon: <Clock className={cn(ic, "text-ink-2")} strokeWidth={2} />, text: "Fresh machine, same skills, new details" },
          { icon: <RotateCw className={cn(ic, "text-ink-2")} strokeWidth={2} />, text: "Best score counts — 54 is kept if this is lower" },
          pukuItem,
        ],
        cta: { label: "Start attempt 2", variant: "primary" as const, start: true },
        foot: "Doesn't use your lab machine hours.",
      };
    case "multi":
      return {
        title: `You're ready, ${user.firstName}`,
        items: [
          { icon: <Check className={cn(ic, "text-success")} strokeWidth={2.2} />, text: "Labs 01–03 passed · avg 94%" },
          { icon: <Clock className={cn(ic, "text-ink-2")} strokeWidth={2} />, text: "One timer for all 3 steps" },
          { icon: <RotateCw className={cn(ic, "text-ink-2")} strokeWidth={2} />, text: "2 attempts · best score counts" },
          pukuItem,
        ],
        cta: { label: "Start exam", variant: "primary" as const, start: true },
        foot: "Doesn't use your lab machine hours.",
      };
    case "start-confirm":
      return {
        title: "Ready when you are",
        items: [
          { icon: <Check className={cn(ic, "text-success")} strokeWidth={2.2} />, text: "Labs 01–03 passed" },
          { icon: <Clock className={cn(ic, "text-ink-2")} strokeWidth={2} />, text: "Timer starts when your machine is ready" },
          { icon: <RotateCw className={cn(ic, "text-ink-2")} strokeWidth={2} />, text: "2 attempts · best score counts" },
          pukuItem,
        ],
        cta: { label: "Start exam", variant: "primary" as const, start: true },
        foot: "Doesn't use your lab machine hours.",
      };
    default:
      return {
        title: `You're ready, ${user.firstName}`,
        items: [
          { icon: <Check className={cn(ic, "text-success")} strokeWidth={2.2} />, text: "Labs 01–03 passed · avg 94%" },
          { icon: <Clock className={cn(ic, "text-ink-2")} strokeWidth={2} />, text: "Timer starts when your machine is ready" },
          { icon: <RotateCw className={cn(ic, "text-ink-2")} strokeWidth={2} />, text: "2 attempts · best score counts" },
          pukuItem,
        ],
        cta: { label: "Start exam", variant: "primary" as const, start: true },
        foot: "Learners with your lab scores pass 8 times in 10.",
      };
  }
}

const attempts: Partial<Record<OverviewVariant, { n: number; title: string; sub?: string; review?: boolean }[]>> = {
  "retake-waiting": [
    { n: 1, title: "54 / 100 · not passed", sub: "Yesterday · missed sudo scope and re-run", review: true },
    { n: 2, title: "Opens tomorrow 10:00" },
  ],
  "attempt-2": [
    { n: 1, title: "54 / 100 · not passed", sub: "2 days ago · missed sudo scope and re-run", review: true },
    { n: 2, title: "Ready now" },
  ],
};

export function ExamOverview({ variant, multi = false }: { variant: OverviewVariant; multi?: boolean }) {
  const go = useGoState();
  const card = cardFor(variant);
  const [solo, setSolo] = useState(true);
  const [toggled, setToggled] = useState(false);
  const confirmOpen = variant === "start-confirm";
  const stats = multi ? multiOverviewStats : overviewStats;
  const lead = multi
    ? "Three steps on one fresh Linux machine. Each step has its own checks. Submit once at the end."
    : variant === "ready"
      ? "One real task on a fresh Linux machine. Write a script, run it, and the AI checks the machine and your code."
      : "One real task on a fresh Linux machine. You write and run a script, the AI checks the machine and reads your code, then gives you a score and feedback.";
  const att = attempts[variant];

  const onCta = () => {
    if ("start" in card.cta && card.cta.start) {
      if (multi) go("step-1");
      else go("start-confirm");
    } else if ("toggle" in card.cta) setToggled((t) => !t);
  };

  return (
    <div className="mx-auto w-full max-w-[1200px] md:-mt-2">
      <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Header */}
        <Reveal className="flex min-w-0 flex-col gap-[22px] lg:col-start-1 lg:row-start-1">
          <Link href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" className="group flex w-fit items-center gap-2 text-[13px] leading-4 text-ink-3 transition-colors hover:text-ink">
            <ArrowLeft className="size-3.5 text-accent transition-transform group-hover:-translate-x-0.5" strokeWidth={2} />
            {exam.crumb}
          </Link>
          <div className="flex flex-col gap-[10px]">
            <span className="w-fit rounded-[2px] bg-accent/15 px-2 py-[2px] font-mono text-[11px] leading-[14px] tracking-[0.06em] text-accent">AI EXAM · CHECKPOINT</span>
            <div className="flex items-center gap-4">
              <ExamThumb size={60} className="max-sm:size-12" />
              <div className="flex min-w-0 flex-col gap-1">
                <h1 className="text-[26px] leading-[32px] font-medium tracking-[-0.02em] text-ink sm:text-[32px] sm:leading-[40px]">{exam.title}</h1>
                <p className="text-[13px] leading-4 text-ink-3">{exam.subtitle}</p>
              </div>
            </div>
            <p className="max-w-[640px] text-[15px] leading-[23px] text-ink-2">{lead}</p>
          </div>
          <div className="grid max-w-[700px] grid-cols-2 overflow-hidden rounded-[2px] border border-line bg-card sm:grid-cols-4">
            {stats.map((s, i) => (
              <div key={s.label} className={cn("flex flex-col gap-1 px-4 py-[14px] border-line", i % 2 === 0 && "border-r", i < 2 && "max-sm:border-b", "sm:border-r sm:last:border-r-0")}>
                <span className="text-[12px] leading-4 text-ink-3">{s.label}</span>
                <span className="text-[16px] leading-5 text-ink">{s.value}</span>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Start card column */}
        <div className="flex flex-col gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: EASE, delay: 0.1 }}
            className="flex flex-col gap-4 rounded-[2px] border border-line bg-card p-5 lg:sticky lg:top-[84px]"
          >
            <h2 className="text-[15px] leading-[18px] font-medium text-ink">{card.title}</h2>
            <ul className="flex flex-col gap-[10px]">
              {(card.items as Item[]).map((it, i) => (
                <motion.li key={it.text} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.06, duration: 0.35 }} className="flex items-center gap-[10px]">
                  <span className="flex w-4 justify-center">{it.icon}</span>
                  <span className={cn("text-[13px] leading-4", it.tone ?? "text-ink-2")}>{it.text}</span>
                </motion.li>
              ))}
            </ul>
            {"href" in card.cta && card.cta.href ? (
              <Link
                href={card.cta.href}
                className="flex h-8 w-full items-center justify-center rounded-[4px] border border-line bg-card text-[14px] text-ink transition-colors hover:border-line-strong hover:bg-raised active:scale-[0.98]"
              >
                {card.cta.label}
              </Link>
            ) : (
              <Button variant={card.cta.variant} onClick={onCta} className={cn("w-full text-[14px]", card.cta.variant === "secondary" && "text-ink")}>
                {toggled && "toggle" in card.cta ? (
                  <motion.span initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 text-success">
                    <Check className="size-3.5" /> {card.cta.toggle}
                  </motion.span>
                ) : (
                  card.cta.label
                )}
              </Button>
            )}
            <p className="text-center text-[12px] leading-[18px] text-ink-3">{card.foot}</p>
          </motion.div>

          {att ? (
            <Reveal delay={0.15} className="flex flex-col gap-3 rounded-[2px] border border-line bg-card px-5 py-4">
              <h3 className="text-[13px] leading-4 font-medium text-ink">Your attempts</h3>
              <ul className="flex flex-col gap-3">
                {att.map((a) => (
                  <li key={a.n} className="flex items-center gap-3">
                    <span className="w-3 font-mono text-[11px] text-ink-3">{a.n}</span>
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className={cn("text-[13px] leading-4", a.sub ? "text-ink" : "text-ink-2")}>{a.title}</span>
                      {a.sub && <span className="text-[11px] leading-[14px] text-ink-3">{a.sub}</span>}
                    </div>
                    {a.review && (
                      <button onClick={() => go("review")} className="text-[12px] text-accent underline-offset-4 hover:underline">
                        Review
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </Reveal>
          ) : (
            <Reveal delay={0.15} className="flex flex-col gap-[10px] rounded-[2px] border border-line bg-card px-5 py-4">
              <h3 className="text-[13px] leading-4 font-medium text-ink">Not sure you&apos;re ready?</h3>
              <p className="text-[12px] leading-[18px] text-ink-3">Try a 10-minute sample with the same tools. It isn&apos;t scored.</p>
              <button onClick={() => go("start-confirm")} className="group flex w-fit items-center gap-1 text-[13px] leading-4 text-accent">
                Try the sample <span className="transition-transform group-hover:translate-x-0.5">→</span>
              </button>
            </Reveal>
          )}
        </div>

        {/* Details */}
        <div className="flex min-w-0 flex-col gap-[22px] lg:col-start-1 lg:row-start-2">
          <section className="flex max-w-[700px] flex-col gap-3">
            <h2 className="text-[15px] leading-[18px] font-medium text-ink">How it works</h2>
            <Stagger className="grid grid-cols-1 gap-3 xs:grid-cols-2 md:grid-cols-4">
              {howItWorks.map((h) => (
                <StaggerItem key={h.k} className="group flex flex-col gap-2 rounded-[2px] border border-line bg-card p-[14px] transition-[border-color,transform] duration-200 hover:-translate-y-px hover:border-line-strong">
                  <span className="font-mono text-[11px] leading-[14px] text-accent">{h.k}</span>
                  <span className="text-[13px] leading-[19px] text-ink-2">{h.t}</span>
                </StaggerItem>
              ))}
            </Stagger>
          </section>

          {multi ? (
            <section className="flex max-w-[700px] flex-col gap-[10px]">
              <h2 className="flex flex-wrap items-baseline gap-x-2 text-[15px] leading-[18px] font-medium text-ink">
                3 steps, one machine <span className="text-[11px] font-normal text-ink-3">In order, about 12 min each</span>
              </h2>
              <Stagger className="flex flex-col overflow-hidden rounded-[2px] border border-line bg-card">
                {[...steps.map((s) => ({ key: s.key, name: s.long, desc: s.desc, pts: s.pts })), { key: "reflection" as const, name: "One reflection at the end", desc: "About a decision you made in any step", pts: 15 }].map((s) => (
                  <StaggerItem key={s.key} className="group flex items-center gap-3 border-b border-line px-[14px] py-3 transition-colors last:border-b-0 hover:bg-raised">
                    <StepTile step={s.key} size={34} className="transition-transform group-hover:scale-105" />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="text-[13px] leading-4 text-ink">{s.name}</span>
                      <span className="text-[11px] leading-[14px] text-ink-3">{s.desc}</span>
                    </div>
                    <span className="font-mono text-[12px] text-ink-2">{s.pts} pts</span>
                  </StaggerItem>
                ))}
              </Stagger>
              <p className="text-[12px] leading-4 text-ink-3">Work in order, or skip ahead if you&apos;re stuck. Pass at 70.</p>
            </section>
          ) : (
            <section className="flex max-w-[700px] flex-col gap-[10px]">
              <h2 className="text-[15px] leading-[18px] font-medium text-ink">How you&apos;re scored</h2>
              <Stagger className="flex flex-col rounded-[2px] border border-line bg-card">
                {scoring.map((s) => (
                  <StaggerItem key={s.label} className="flex items-center gap-3 border-b border-line px-[14px] py-[11px] last:border-b-0">
                    <span className="flex-1 text-[13px] leading-4 text-ink">{s.label}</span>
                    <span className="font-mono text-[12px] leading-4 text-ink-2">{s.pts}</span>
                  </StaggerItem>
                ))}
              </Stagger>
            </section>
          )}
        </div>
      </div>

      {/* X05 · Start confirm */}
      <Dialog open={confirmOpen} onClose={() => go("overview")} label="Start exam" width={520}>
        <div className="flex flex-col gap-[18px] px-5 pt-[26px] pb-[22px] sm:px-[26px]">
          <div className="flex flex-col gap-[6px]">
            <h2 className="text-[19px] leading-5 font-semibold text-ink">Start {exam.title}?</h2>
            <p className="text-[13px] leading-[19px] text-ink-3">This uses attempt 1 of 2. Set aside 30 minutes without breaks.</p>
          </div>
          <ol className="flex flex-col gap-3">
            {[
              "We start a fresh machine. The timer begins only when it's ready — about 40 seconds.",
              "If you close the tab or lose connection, the timer keeps running and your work is saved.",
              "At 0:00 we submit whatever you have. You can submit early any time.",
            ].map((t, i) => (
              <motion.li key={i} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.12 + i * 0.07 }} className="flex gap-3">
                <span className="w-[18px] shrink-0 font-mono text-[12px] leading-4 text-accent">0{i + 1}</span>
                <span className="text-[13px] leading-[19px] text-ink-2">{t}</span>
              </motion.li>
            ))}
          </ol>
          <div className="rounded-[2px] border border-line bg-window px-3 py-[10px]">
            <Checkbox checked={solo} onChange={setSolo} label={<span className="text-[13px] leading-4 text-ink-2">I&apos;ll do this on my own, using only the editor&apos;s AI Chat</span>} />
          </div>
          <div className="flex flex-col-reverse justify-end gap-[10px] sm:flex-row">
            <Button variant="secondary" className="text-[14px] text-ink" onClick={() => go("overview")}>
              Not now
            </Button>
            <Button variant="primary" className="text-[14px]" disabled={!solo} onClick={() => go("starting")}>
              Start machine
            </Button>
          </div>
        </div>
      </Dialog>
    </div>
  );
}
