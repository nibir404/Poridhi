"use client";

import { animate, motion, useInView, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { interview, results } from "@/data/interview";
import { Btn, I, MonoTag, TextLink, useStateHref } from "./parts";

const TONE = { success: "var(--c-success)", warning: "var(--c-warning)", danger: "var(--c-danger)" } as const;

/** Score ring: 112px, 8px stroke, track var(--c-line), starts at 12 o'clock and sweeps clockwise. */
function ScoreRing({ score, color }: { score: number; color: string }) {
  const r = 52;
  const c = 2 * Math.PI * r;
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const p = useMotionValue(reduce ? score : 0);
  const offset = useTransform(p, (v) => c * (1 - v / 100));
  useEffect(() => {
    if (!inView || reduce) return;
    const ctl = animate(p, score, { duration: 1.3, ease: [0.22, 1, 0.36, 1], delay: 0.15 });
    return () => ctl.stop();
  }, [inView, reduce, p, score]);
  return (
    <div className="relative flex size-[112px] shrink-0 items-center justify-center">
      <svg ref={ref} width="112" height="112" viewBox="0 0 112 112" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="56" cy="56" r={r} fill="none" stroke="var(--c-line)" strokeWidth="8" />
        <motion.circle cx="56" cy="56" r={r} fill="none" stroke={color} strokeWidth="8" strokeDasharray={c} style={{ strokeDashoffset: offset }} />
      </svg>
      <div className="relative flex flex-col items-center">
        <CountUp value={score} className="text-[30px] leading-9 font-semibold text-ink tabular-nums" />
        <span className="font-mono text-[11px] leading-[14px] text-ink-3">/ 100</span>
      </div>
    </div>
  );
}

function StageBar({ pct, color, delay }: { pct: number; color: string; delay: number }) {
  return (
    <div className="flex h-1 shrink-0 overflow-hidden rounded-[2px] bg-[var(--c-line)]">
      <motion.div className="h-1 rounded-[2px]" style={{ backgroundColor: color }} initial={{ width: 0 }} whileInView={{ width: `${pct}%` }} viewport={{ once: true }} transition={{ duration: 1, delay, ease: [0.22, 1, 0.36, 1] }} />
    </div>
  );
}

/** I13 · Result · Passed and I14 · Result · Try again. */
export function Result({ kind }: { kind: "passed" | "try-again" }) {
  const d = results[kind];
  const href = useStateHref();
  const [reminded, setReminded] = useState(false);
  const ring = d.passed ? TONE.success : TONE.danger;

  return (
    <div className="mx-auto flex w-full max-w-[1184px] flex-col gap-6">
      <Link href={href("overview")} className="group flex w-fit items-center gap-2 text-[13px] leading-4 text-ink-3 transition-colors hover:text-ink">
        <I.Back className="shrink-0 transition-transform group-hover:-translate-x-0.5" />
        {interview.course} / AI interview · {interview.title}
      </Link>

      <Reveal className="flex flex-col items-start gap-5 rounded-[2px] border border-line bg-card p-5 sm:p-6 md:flex-row md:items-center md:gap-7">
        <ScoreRing score={d.score} color={ring} />
        <div className="flex min-w-0 grow basis-0 flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <MonoTag tone={d.passed ? "success" : "danger"} className="py-[3px]">
              {d.badge}
            </MonoTag>
            <span className="text-[12px] leading-4 text-ink-3">{d.meta}</span>
          </div>
          <h1 className="text-[20px] leading-[26px] font-medium text-ink sm:text-[24px] sm:leading-[30px]">{d.headline}</h1>
          <p className="max-w-[640px] text-[14px] leading-[21px] text-ink-2">{d.body}</p>
        </div>
        <div className="flex flex-col items-start gap-2 md:items-end">
          {d.passed ? (
            <Btn kind="primary" href="/app/lab-groups/kubernetes-aws-devops/docker?state=not-started" className="px-[14px] text-[14px]">
              {d.cta}
            </Btn>
          ) : (
            <Btn kind="outline" disabled className="px-[14px] text-[14px] font-medium disabled:opacity-100">
              <I.Clock size={14} />
              {d.cta}
            </Btn>
          )}
          <span className={cn("text-[12px] leading-4", d.passed ? "text-success" : "text-ink-3")}>{d.ctaNote}</span>
        </div>
      </Reveal>

      <div className="flex flex-col gap-5 lg:flex-row">
        <div className="flex min-w-0 grow basis-0 flex-col gap-3">
          <h2 className="text-[15px] leading-[18px] font-medium text-ink">By stage</h2>
          <Stagger className="flex flex-col rounded-[2px] border border-line bg-card">
            {d.stages.map((s, i) => (
              <StaggerItem key={s.name}>
                <div className={cn("flex flex-col gap-2 px-4 py-[14px] transition-colors hover:bg-raised", i < d.stages.length - 1 && "border-b border-line")}>
                  <div className="flex gap-3">
                    <span className="grow basis-0 text-[13px] leading-4 text-ink">{s.name}</span>
                    <span className="font-mono text-[13px] leading-4 whitespace-pre text-ink">{s.score}</span>
                  </div>
                  <StageBar pct={s.pct} color={TONE[s.tone]} delay={0.2 + i * 0.12} />
                  <span className="text-[12px] leading-4 text-ink-3">{s.note}</span>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <div className="flex w-full shrink-0 flex-col gap-3 lg:w-[380px] xl:w-[420px]">
          <h2 className="text-[15px] leading-[18px] font-medium text-ink">{d.asideTitle}</h2>
          <Reveal delay={0.1} className="flex flex-col gap-[10px] rounded-[2px] border border-line bg-card p-4">
            {d.aside.map((a) => (
              <div key={a.text} className="flex gap-[10px]">
                {a.icon === "check" ? (
                  <I.Check size={14} sw={2.4} className="mt-[3px]" />
                ) : a.icon === "plus" ? (
                  <I.Plus className="mt-[3px]" />
                ) : (
                  <span className="w-[14px] shrink-0 text-center text-[13px] leading-5 text-ink-2">✗</span>
                )}
                <span className="text-[13px] leading-5 text-ink-2">{a.text}</span>
              </div>
            ))}
            <TextLink href={href("answers")} className="group w-fit text-[13px] leading-4">
              Go through every question and your board <span className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
            </TextLink>
          </Reveal>
        </div>
      </div>

      <Reveal delay={0.15} className="flex flex-wrap items-center gap-x-[14px] gap-y-2 rounded-[2px] border border-[#3A3B6B] bg-accent-tint px-4 py-[14px]">
        <I.Mic color="var(--c-accent)" stem={false} />
        <span className="min-w-0 grow basis-0 text-[13px] leading-4 text-ink">{d.banner.text}</span>
        {d.passed ? (
          <TextLink href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" className="text-[13px] leading-4">
            {d.banner.action}
          </TextLink>
        ) : (
          <TextLink onClick={() => setReminded(true)} className="text-[13px] leading-4">
            {reminded ? "We'll remind you in 24h ✓" : d.banner.action}
          </TextLink>
        )}
      </Reveal>
    </div>
  );
}
