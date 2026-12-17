"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { Row } from "@/components/marketing/primitives";
import { CellIcons, ProductCell, ProductGrid, firstCellBorder } from "./ProductCard";
import { examSteps, interviewQuestion, waveformBars, type CheckStatus, type ExamStep } from "@/data/marketing-home-a";
import { cn } from "@/lib/cn";

/* ---------- AI exam: step header + checks card ---------- */

const ShieldPath = "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z";

function StepStatusIcon({ status }: { status: ExamStep["status"] }) {
  const p = { width: 12, height: 12, viewBox: "0 0 24 24", fill: "none", strokeLinecap: "round" as const, "aria-hidden": true, className: "shrink-0" };
  if (status === "done")
    return (
      <svg {...p} stroke="var(--c-success)" strokeWidth="2.4">
        <path d="M20 6 9 17l-5-5" />
      </svg>
    );
  if (status === "partial")
    return (
      <svg {...p} stroke="var(--c-warning)" strokeWidth="2">
        <path d={ShieldPath} />
      </svg>
    );
  return (
    <svg {...p} stroke="var(--c-ink-3)" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

const barColor: Record<ExamStep["status"], string> = { done: "bg-success", partial: "bg-warning", todo: "bg-line-strong" };

function CheckIcon({ status }: { status: CheckStatus }) {
  const p = { width: 14, height: 14, viewBox: "0 0 24 24", fill: "none", strokeLinecap: "round" as const, "aria-hidden": true, className: "shrink-0" };
  if (status === "pass")
    return (
      <svg {...p} stroke="var(--c-success)" strokeWidth="2.4">
        <motion.path d="M20 6 9 17l-5-5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.15 }} />
      </svg>
    );
  if (status === "fail")
    return (
      <svg {...p} stroke="var(--c-danger)" strokeWidth="2.4">
        <path d="M18 6 6 18M6 6l12 12" />
      </svg>
    );
  return (
    <svg {...p} stroke="var(--c-ink-4)" strokeWidth="2">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

function ExamMock() {
  const [stepIndex, setStepIndex] = useState(1);
  const step = examSteps[stepIndex];
  const passed = step.checks.filter((c) => c.status === "pass").length;
  const others = examSteps.map((s, i) => ({ s, i })).filter(({ i }) => i !== stepIndex);

  return (
    <div className="absolute inset-0">
      {/* Step header card */}
      <div className="absolute left-[44px] top-[48px] w-[380px] overflow-hidden rounded-[14px] border border-line-strong bg-[var(--c-terminal)] shadow-[0_20px_50px_#140A0573]">
        <div className="flex flex-col gap-[12px] px-[16px] pb-[14px] pt-[12px]">
          <div className="flex items-center gap-[10px]">
            <div className="flex size-[32px] shrink-0 items-center justify-center rounded-[8px] bg-[var(--c-warning-tint)]">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--c-warning)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d={ShieldPath} />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>
            <div className="flex min-w-0 grow basis-0 flex-col gap-px">
              <span className="font-mono text-[10px] leading-[12px] tracking-[0.08em] text-ink-3">
                STEP {stepIndex + 1} OF {examSteps.length} · {step.points} PTS
              </span>
              <span className="text-[14px] font-medium leading-[18px] text-ink">{step.name}</span>
            </div>
            {[
              { dir: -1, label: "Previous step", d: "m15 18-6-6 6-6" },
              { dir: 1, label: "Next step", d: "m9 18 6-6-6-6" },
            ].map(({ dir, label, d }) => {
              const target = stepIndex + dir;
              const disabled = target < 0 || target >= examSteps.length;
              return (
                <button
                  key={label}
                  type="button"
                  aria-label={label}
                  disabled={disabled}
                  onClick={() => setStepIndex(target)}
                  className="flex size-[28px] shrink-0 items-center justify-center rounded-[6px] border border-line-strong transition-colors hover:border-[#4A4D42] hover:bg-raised disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-2 focus-visible:outline-accent"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="var(--c-ink-2)" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
                    <path d={d} />
                  </svg>
                </button>
              );
            })}
          </div>
          <div className="flex gap-[6px]">
            {examSteps.map((s, i) => (
              <button
                key={s.name}
                type="button"
                onClick={() => setStepIndex(i)}
                aria-current={i === stepIndex ? "step" : undefined}
                className="flex grow basis-0 flex-col gap-[6px] text-left"
              >
                <span className={cn("h-[4px] w-full shrink-0 rounded-[2px]", barColor[s.status])} />
                <span className="flex items-center gap-[5px]">
                  <StepStatusIcon status={s.status} />
                  <span
                    className={cn(
                      "text-[11px] leading-[14px] transition-colors",
                      i === stepIndex ? "text-ink" : s.status === "done" ? "text-success" : "text-ink-3",
                    )}
                  >
                    {s.name}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Checks card */}
      <div className="absolute left-[214px] top-[120px] h-[262px] w-[340px] overflow-hidden rounded-[14px] border border-line-strong bg-page shadow-[0_24px_60px_#140A0580]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={stepIndex}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-[14px] px-[22px] py-[20px]"
          >
            <div className="flex flex-col gap-[4px]">
              <span className="text-[12px] leading-[16px] text-ink-3">
                Step {stepIndex + 1} · {step.name}
              </span>
              <div className="flex items-center justify-between">
                <span className="text-[16px] font-medium leading-[20px] text-ink">
                  {passed} of {step.checks.length} checks pass
                </span>
                <span className="text-[12px] leading-[16px] text-ink-3">{step.ranAgo}</span>
              </div>
            </div>
            <div className="flex flex-col overflow-hidden rounded-[10px] border border-line-strong">
              {step.checks.map((c, i) => (
                <div
                  key={c.label}
                  className={cn(
                    "flex flex-col gap-[6px] px-[12px] py-[11px]",
                    i < step.checks.length - 1 && "border-b border-line-strong",
                    c.status === "fail" && "bg-[color-mix(in_srgb,_var(--c-danger)_5%,_transparent)]",
                  )}
                >
                  <div className="flex items-center gap-[10px]">
                    <CheckIcon status={c.status} />
                    <span className={cn("grow basis-0 text-[13px] leading-[16px]", c.status === "pending" ? "text-ink-3" : "text-ink")}>
                      {c.label}
                    </span>
                  </div>
                  {c.detail && <span className="pl-[24px] font-mono text-[11.5px] leading-[17px] text-ink-2">{c.detail}</span>}
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-[8px] pt-[6px]">
              <span className="text-[11px] font-semibold leading-[14px] tracking-[0.06em] text-ink-3">OTHER STEPS</span>
              {others.map(({ s, i }) => (
                <div key={s.name} className="flex items-center gap-[10px] rounded-[8px] border border-line-strong px-[12px] py-[9px]">
                  <span className="grow basis-0 text-[13px] leading-[16px] text-ink-2">
                    {i + 1} · {s.name}
                  </span>
                  <span className={cn("font-mono text-[12px] leading-[16px]", s.status === "done" ? "text-success" : "text-ink-3")}>
                    {s.status === "done"
                      ? `${s.checks.length} / ${s.checks.length} ✓`
                      : s.status === "todo"
                        ? "not started"
                        : `${s.checks.filter((c) => c.status === "pass").length} / ${s.checks.length}`}
                  </span>
                </div>
              ))}
            </div>
            <span className="text-[12px] leading-[18px] text-ink-3">
              Run checks tests every step, so a fix here can&apos;t quietly break step 1.
            </span>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

/* ---------- AI interview: question, recorder pill, feedback chip ---------- */

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

function InterviewMock() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const [recording, setRecording] = useState(true);
  const [seconds, setSeconds] = useState(70);
  const live = recording && inView && !reduce;

  useEffect(() => {
    if (!recording || !inView) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s >= 120) {
          setRecording(false);
          return s;
        }
        return s + 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [recording, inView]);

  const filled = Math.min(waveformBars.length, 19 + Math.floor((seconds - 70) / 10));

  return (
    <div ref={ref} className="absolute inset-0">
      <div className="absolute left-[40px] top-[44px] w-[380px] overflow-hidden rounded-[14px] border border-line-strong bg-[var(--c-terminal)] shadow-[0_20px_50px_#14143C73]">
        <div className="flex flex-col gap-[8px] px-[18px] pb-[12px] pt-[16px]">
          <span className="self-start rounded-[4px] border border-line-strong px-[8px] py-[2px] text-[11px] leading-[14px] text-ink-2">
            {interviewQuestion.tag}
          </span>
          <p className="text-[17px] font-medium leading-[24px] text-ink">{interviewQuestion.question}</p>
          <p className="text-[13px] leading-[19px] text-ink-3">{interviewQuestion.hint}</p>
        </div>
      </div>

      <div className="absolute left-[200px] top-[212px] w-[360px] rounded-[30px] border border-line-strong bg-[var(--c-terminal)] p-[12px] shadow-[0_24px_60px_#14143C80]">
        <div className="flex h-[48px] w-[334px] items-center gap-[12px] rounded-[24px] border border-danger bg-[var(--c-danger-tint)] pl-[14px] pr-[6px]">
          <motion.span
            className="size-[8px] shrink-0 rounded-[4px] bg-danger"
            animate={live ? { opacity: [1, 0.3, 1] } : { opacity: recording ? 1 : 0.4 }}
            transition={live ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" } : { duration: 0.2 }}
          />
          <span className="font-mono text-[12px] leading-[16px] tabular-nums text-ink">
            {fmt(seconds)} / 2:00
          </span>
          <div aria-hidden className="flex h-[24px] grow basis-0 items-center gap-[2px]">
            {waveformBars.map((h, i) => (
              <motion.span
                key={i}
                className={cn("w-[2px] shrink-0 rounded-[1px]", i < filled ? "bg-danger" : "bg-[#6B5A5C]")}
                style={{ height: i < filled ? h : 4 }}
                animate={live && i < filled && i >= filled - 8 ? { scaleY: [1, 0.55, 1.1, 1] } : { scaleY: 1 }}
                transition={live ? { duration: 0.9 + (i % 4) * 0.15, repeat: Infinity, ease: "easeInOut", delay: (i % 5) * 0.08 } : { duration: 0.2 }}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              if (!recording && seconds >= 120) setSeconds(70);
              setRecording((r) => !r);
            }}
            aria-label={recording ? "Stop recording" : "Resume recording"}
            className="flex size-[36px] shrink-0 items-center justify-center rounded-[18px] bg-danger transition-transform hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
          >
            {recording ? (
              <span className="size-[12px] rounded-[2px] bg-[var(--c-danger-tint)]" />
            ) : (
              <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden>
                <path d="M7 4.5v15l12-7.5z" fill="var(--c-danger-tint)" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: 0.5, duration: 0.5 }}
        className="absolute left-[60px] top-[300px] flex items-center gap-[10px] rounded-[12px] border border-line-strong bg-[var(--c-terminal)] px-[14px] py-[10px] shadow-[0_18px_40px_#14143C73]"
      >
        <span className="rounded-[4px] border border-[var(--c-warning-tint)] bg-[var(--c-warning-tint)] px-[8px] py-[3px] text-[12px] font-medium leading-[16px] text-warning">
          {recording ? "Partly there" : "Answer saved"}
        </span>
        <span className="whitespace-pre text-[12px] leading-[16px] text-ink-2">
          {recording ? "2 of 3 points covered" : "Feedback is ready"}
        </span>
      </motion.div>
    </div>
  );
}

/** "Row · Products 2" — AI exam + AI interview. */
export default function ProductsRow2() {
  return (
    <Row>
      <ProductGrid>
        <ProductCell
          className={firstCellBorder}
          backdrop="/assets/cell-exam.png"
          fitWidth={560}
          stage={<ExamMock />}
          icon={CellIcons.exam}
          title="AI exam"
          body="Real tasks on a real machine, step by step. Checks read the machine, AI Chat helps you think."
          primary={{ label: "See an example", href: "/exam/users-and-groups" }}
          secondary={{ label: "How grading works", href: "/ai-exam" }}
        />
        <ProductCell
          backdrop="/assets/cell-interview.png"
          fitWidth={560}
          stage={<InterviewMock />}
          icon={CellIcons.interview}
          title="AI interview"
          body="Sketch on a whiteboard, explain it out loud, and get feedback after every question."
          primary={{ label: "Hear a sample", href: "/interview/url-shortener" }}
          secondary={{ label: "What we score", href: "/ai-interview" }}
        />
      </ProductGrid>
    </Row>
  );
}
