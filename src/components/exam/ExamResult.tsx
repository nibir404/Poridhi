"use client";

import { AnimatePresence, animate, motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowLeft, Check, Mic, Plus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { Button } from "@/components/ui";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { Burst } from "@/components/motion/micro";
import { cn } from "@/lib/cn";
import { exam, gradingSteps, resultFailed, resultMulti, resultPassed, type Breakdown } from "@/data/exam";
import { CheckMark, EASE, EmptyDot, Rich, Spinner, StepTile, useGoState } from "./parts";

const toneBar = { success: "bg-success", warning: "bg-warning", danger: "bg-danger" };

/* Fires a small particle burst once, after the score ring has filled. */
function DelayedBurst({ delay }: { delay: number }) {
  const [fire, setFire] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setFire(1), delay);
    return () => clearTimeout(t);
  }, [delay]);
  return <Burst fire={fire} radius={76} count={18} />;
}

/* ------------------------------- Score ring ------------------------------- */

export function ScoreRing({ score, tone }: { score: number; tone: "success" | "danger" }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [n, setN] = useState(reduce ? score : 0);
  const r = 52;
  const c = 2 * Math.PI * r;
  useEffect(() => {
    if (!inView || reduce) return;
    const ctl = animate(0, score, { duration: 1.4, ease: EASE, delay: 0.2, onUpdate: (v) => setN(Math.round(v)) });
    return () => ctl.stop();
  }, [inView, score, reduce]);
  const color = tone === "success" ? "var(--color-success)" : "var(--color-danger)";
  return (
    <div ref={ref} className="relative size-[96px] shrink-0 sm:size-[112px]">
      <svg viewBox="0 0 112 112" className="size-full -rotate-90">
        <circle cx="56" cy="56" r={r} fill="none" stroke="var(--color-line-strong)" strokeWidth="8" />
        <motion.circle
          cx="56"
          cy="56"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={inView ? { strokeDashoffset: c * (1 - score / 100) } : undefined}
          transition={{ duration: 1.4, ease: EASE, delay: 0.2 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[26px] leading-8 font-semibold text-ink tabular-nums sm:text-[30px] sm:leading-9">{n}</span>
        <span className="font-mono text-[11px] leading-[14px] text-ink-3">/ 100</span>
      </div>
    </div>
  );
}

function Bar({ pct, tone, delay = 0 }: { pct: number; tone: keyof typeof toneBar; delay?: number }) {
  return (
    <div className="h-1 w-full overflow-hidden rounded-[2px] bg-line-strong">
      <motion.div
        className={cn("h-full rounded-[2px]", toneBar[tone])}
        initial={{ width: 0 }}
        whileInView={{ width: `${pct}%` }}
        viewport={{ once: true }}
        transition={{ duration: 1, ease: EASE, delay }}
      />
    </div>
  );
}

/* --------------------------------- Result --------------------------------- */

export function ExamResult({ kind }: { kind: "passed" | "not-passed" | "multi" }) {
  const go = useGoState();
  const d = kind === "passed" ? resultPassed : kind === "not-passed" ? resultFailed : resultMulti;
  const passed = kind !== "not-passed";
  const [reminded, setReminded] = useState(false);
  const toast = useToast();

  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 md:-mt-2">
      <Link href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" className="group flex w-fit items-center gap-2 text-[13px] leading-4 text-ink-3 transition-colors hover:text-ink">
        <ArrowLeft className="size-3.5 text-accent transition-transform group-hover:-translate-x-0.5" strokeWidth={2} />
        {exam.course} / {exam.title} · attempt 1
      </Link>

      {/* Hero */}
      <Reveal className="flex flex-col gap-5 rounded-[2px] border border-line bg-card p-5 sm:flex-row sm:p-6 sm:items-center sm:gap-7">
        <div className="flex items-center gap-5 sm:contents">
          <span className="relative inline-flex">
            <ScoreRing score={d.score} tone={passed ? "success" : "danger"} />
            {passed && <DelayedBurst delay={1600} />}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <motion.span
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.2, type: "spring", stiffness: 400, damping: 18 }}
                className={cn("rounded-[2px] px-2 py-[3px] font-mono text-[11px] leading-[14px] tracking-[0.06em]", passed ? "bg-success/15 text-success" : "bg-danger/15 text-danger")}
              >
                {d.tag}
              </motion.span>
              <span className="text-[12px] leading-4 text-ink-3">{d.meta}</span>
            </div>
            <h1 className="text-[19px] leading-[25px] font-medium text-ink sm:text-[24px] sm:leading-[30px]">{d.title}</h1>
            <p className="max-w-[640px] text-[14px] leading-[21px] text-ink-2 max-sm:hidden">{d.lead}</p>
          </div>
        </div>
        <p className="text-[14px] leading-[21px] text-ink-2 sm:hidden">{d.lead}</p>
        <div className="flex flex-col gap-2 sm:items-end">
          {passed ? (
            <Button variant="primary" className="text-[14px]" href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress">
              {d.cta}
            </Button>
          ) : (
            <Button variant="secondary" className="text-[14px] text-ink" disabled>
              {d.cta}
            </Button>
          )}
          <span className={cn("text-[12px] leading-4", passed ? "text-success" : "text-ink-3")}>{d.reward}</span>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_420px]">
        {/* Breakdown */}
        <section className="flex min-w-0 flex-col gap-3">
          <h2 className="text-[15px] leading-[18px] font-medium text-ink">{kind === "multi" ? "By step" : "Score breakdown"}</h2>
          <Stagger className="flex flex-col overflow-hidden rounded-[2px] border border-line bg-card">
            {d.breakdown.map((b: Breakdown, i) => (
              <StaggerItem key={b.label} className={cn("flex flex-col gap-2 border-b border-line px-4 py-[14px] last:border-b-0", b.highlight && "bg-warning/5")}>
                <div className="flex items-center gap-2">
                  {b.icon && <StepTile step={b.icon} size={20} />}
                  <span className="flex-1 text-[13px] leading-4 text-ink">{b.label}</span>
                  <span className={cn("font-mono text-[13px] leading-4", b.highlight ? "text-warning" : "text-ink")}>
                    {b.score} / {b.max}
                  </span>
                </div>
                <Bar pct={(b.score / b.max) * 100} tone={b.tone} delay={0.3 + i * 0.12} />
                <span className="text-[12px] leading-4 text-ink-3">{b.note}</span>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        {/* Takeaways */}
        <section className="flex flex-col gap-3">
          <h2 className="text-[15px] leading-[18px] font-medium text-ink">{passed ? "What to take away" : "Before you retake"}</h2>
          <Stagger className="flex flex-col gap-[10px] rounded-[2px] border border-line bg-card p-4">
            {d.takeaways.map((t) => (
              <StaggerItem key={t.text} className="flex gap-[10px]">
                {t.kind === "good" && <Check className="mt-[3px] size-3.5 shrink-0 text-success" strokeWidth={2.6} />}
                {t.kind === "bad" && <X className="mt-[3px] size-3.5 shrink-0 text-danger" strokeWidth={2.6} />}
                {t.kind === "tip" && <Plus className="mt-[3px] size-3.5 shrink-0 text-warning" strokeWidth={2.2} />}
                <span className="text-[13px] leading-5 text-ink-2">
                  <Rich text={t.text} />
                </span>
              </StaggerItem>
            ))}
            <StaggerItem>
              <button onClick={() => go("review")} className="group text-left text-[13px] leading-4 text-accent">
                <span className="underline-offset-4 group-hover:underline">{d.takeawayLink.replace(" →", "")}</span>{" "}
                <span className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
              </button>
            </StaggerItem>
          </Stagger>
        </section>
      </div>

      <Reveal delay={0.1} className="flex flex-col gap-3 rounded-[2px] border border-accent/30 bg-accent-tint px-4 py-[14px] sm:flex-row sm:items-center sm:gap-[14px]">
        <div className="flex flex-1 items-start gap-[14px] sm:items-center">
          <Mic className="mt-px size-4 shrink-0 text-accent" strokeWidth={2} />
          <span className="text-[13px] leading-[18px] text-ink">{d.banner.text}</span>
        </div>
        <button
          onClick={() => {
            if (passed || reminded) return;
            setReminded(true);
            toast.success("Reminder set", { description: "We'll nudge you when your retake opens." });
          }}
          className="flex items-center gap-1.5 self-start pl-[30px] text-[13px] leading-4 text-accent underline-offset-4 hover:underline sm:self-auto sm:pl-0"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span key={reminded ? "y" : "n"} className="flex items-center gap-1.5" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.16 }}>
              {reminded ? (
                <>
                  <Check className="size-3.5" /> Reminder set
                </>
              ) : (
                d.banner.action
              )}
            </motion.span>
          </AnimatePresence>
        </button>
      </Reveal>
    </div>
  );
}

/* --------------------------------- Grading -------------------------------- */

export function ExamGrading({ next = "passed" }: { next?: string }) {
  const go = useGoState();
  // 2 steps done when the screen opens (matches X18), the rest finish live.
  const [done, setDone] = useState(2);
  useEffect(() => {
    if (done >= gradingSteps.length) return;
    const t = window.setTimeout(() => setDone((d) => d + 1), 2600);
    return () => window.clearTimeout(t);
  }, [done]);
  const pct = done >= gradingSteps.length ? 100 : 16 + done * 24;
  const finished = done >= gradingSteps.length;

  return (
    <div className="flex min-h-[calc(100dvh-220px)] items-center justify-center">
      <div className="flex w-full max-w-[520px] flex-col gap-[22px]">
        <Reveal className="flex flex-col gap-2">
          <span className="w-fit rounded-[2px] bg-accent/15 px-2 py-[2px] font-mono text-[11px] leading-[14px] tracking-[0.06em] text-accent">SUBMITTED 11:47</span>
          <h1 className="text-[26px] leading-8 font-medium text-ink">{finished ? "Your result is ready" : "Grading your exam"}</h1>
          <p className="text-[14px] leading-[21px] text-ink-3">About 2 minutes. You can leave this page — we&apos;ll notify you and email the result.</p>
        </Reveal>
        <div className="flex flex-col overflow-hidden rounded-[2px] border border-line bg-card" aria-live="polite">
          {gradingSteps.map((s, i) => {
            const state = i < done ? "done" : i === done ? "running" : "pending";
            return (
              <motion.div
                key={s.label}
                layout
                className={cn("flex items-center gap-3 border-b border-line px-4 py-[14px] transition-colors duration-500 last:border-b-0", state === "running" && "bg-pill")}
              >
                {state === "done" && <CheckMark className="size-4" draw={i >= 2} />}
                {state === "running" && <Spinner className="size-4" />}
                {state === "pending" && <EmptyDot />}
                <span className={cn("flex-1 text-[14px] leading-[18px]", state === "done" ? "text-ink-2" : state === "running" ? "text-ink" : "text-ink-3")}>{s.label}</span>
                {state === "done" && (
                  <motion.span initial={{ opacity: 0, x: 4 }} animate={{ opacity: 1, x: 0 }} className="font-mono text-[12px] leading-4 text-success">
                    {s.result}
                  </motion.span>
                )}
                {state === "running" && <span className="animate-pulse font-mono text-[12px] leading-4 text-accent">…</span>}
              </motion.div>
            );
          })}
        </div>
        <div className="flex items-center gap-3">
          <div className="h-1 flex-1 overflow-hidden rounded-[2px] bg-line-strong">
            <motion.div className="h-full rounded-[2px] bg-accent" initial={{ width: "40%" }} animate={{ width: `${pct}%` }} transition={{ duration: 0.9, ease: EASE }} />
          </div>
          {finished ? (
            <Button variant="primary" onClick={() => go(next)}>
              See your result
            </Button>
          ) : (
            <Link href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" className="text-[13px] leading-4 text-accent underline-offset-4 hover:underline">
              Back to roadmap
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
