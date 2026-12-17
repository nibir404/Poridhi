"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronLeft, ChevronRight, Lock, Play } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatedNumber, Bump, Burst, StatusGlyph, useShake } from "@/components/motion/micro";
import { cn } from "@/lib/cn";
import { examRules, singleTask, steps, type Check as CheckT } from "@/data/exam";
import { EASE, Spinner, StepGlyph, StepTile, Todo, stepBar } from "./parts";

export type CheckStatus = "pending" | "running" | "pass" | "fail";
export type RunState = { status: "idle" | "running" | "done"; results: CheckStatus[]; ranAt: number | null };
export type PanelTab = "task" | "checks" | "rules";

/* ------------------------------- Step strip ------------------------------- */

export function StepStrip({ step, done, onStep }: { step: number; done: boolean[]; onStep: (i: number) => void }) {
  const s = steps[step];
  return (
    <div className="flex flex-col gap-3 border-b border-line px-4 pt-3 pb-[14px]">
      <div className="flex items-center gap-[10px]">
        <AnimatePresence mode="wait">
          <motion.span key={s.key} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.2 }}>
            <StepTile step={s.key} size={32} />
          </motion.span>
        </AnimatePresence>
        <div className="flex min-w-0 flex-1 flex-col gap-px">
          <span className="font-mono text-[10px] leading-3 tracking-[0.08em] text-ink-3">
            STEP {step + 1} OF 3 · {s.pts} PTS
          </span>
          <AnimatePresence mode="wait">
            <motion.span key={s.key} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }} className="text-[14px] leading-[18px] font-medium text-ink">
              {s.name}
            </motion.span>
          </AnimatePresence>
        </div>
        <button aria-label="Previous step" disabled={step === 0} onClick={() => onStep(step - 1)} className="group/prev flex size-8 items-center justify-center rounded-[4px] border border-line text-ink-2 transition-colors hover:border-line-strong hover:bg-raised disabled:opacity-40">
          <ChevronLeft className="size-3 transition-transform duration-150 group-hover/prev:-translate-x-px" strokeWidth={2.4} />
        </button>
        <button aria-label="Next step" disabled={step === steps.length - 1} onClick={() => onStep(step + 1)} className="group/next flex size-8 items-center justify-center rounded-[4px] border border-line text-ink-2 transition-colors hover:border-line-strong hover:bg-raised disabled:opacity-40">
          <ChevronRight className="size-3 transition-transform duration-150 group-hover/next:translate-x-px" strokeWidth={2.4} />
        </button>
      </div>
      <div className="flex gap-[6px]">
        {steps.map((st, i) => {
          const isDone = done[i];
          const current = i === step;
          return (
            <button key={st.key} onClick={() => onStep(i)} className="group flex flex-1 flex-col gap-[6px] text-left">
              <span className="relative h-1 overflow-hidden rounded-[2px] bg-line">
                <motion.span
                  className={cn("absolute inset-y-0 left-0 rounded-[2px]", isDone ? "bg-success" : stepBar[st.key])}
                  initial={false}
                  animate={{ width: isDone || current ? "100%" : "0%" }}
                  transition={{ duration: 0.6, ease: EASE }}
                />
              </span>
              <span className="flex items-center gap-[5px]">
                {isDone ? <Check className="size-3 text-success" strokeWidth={2.6} /> : <StepGlyph step={st.key} className={cn("size-3", current ? (st.key === "accounts" ? "text-accent" : st.key === "sudo" ? "text-warning" : "text-success") : "text-ink-3")} />}
                <span className={cn("truncate text-[11px] leading-[14px] transition-colors", isDone ? "text-success" : current ? "text-ink" : "text-ink-3 group-hover:text-ink-2")}>{st.name}</span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------- Panel ---------------------------------- */

export function TaskPanel({
  tab,
  onTab,
  checks,
  run,
  multiStep,
  stepDone,
  onStep,
  onRun,
  className,
}: {
  tab: PanelTab;
  onTab: (t: PanelTab) => void;
  checks: CheckT[];
  run: RunState;
  multiStep: number | null;
  stepDone: boolean[];
  onStep: (i: number) => void;
  onRun: () => void;
  className?: string;
}) {
  const id = useId();
  const passed = run.results.filter((r) => r === "pass").length;
  const total = checks.length;
  const hasRun = run.ranAt !== null || run.status === "running";
  const step = multiStep !== null ? steps[multiStep] : null;
  const allPass = hasRun && run.status === "done" && passed === total;

  /* Celebrate a clean run, nudge a failing one (only on running → done). */
  const [fire, setFire] = useState(0);
  const [shakeCtl, shake] = useShake();
  const prevStatus = useRef(run.status);
  useEffect(() => {
    if (prevStatus.current === "running" && run.status === "done") {
      if (passed === total) setFire((n) => n + 1);
      else shake();
    }
    prevStatus.current = run.status;
  }, [run.status, passed, total, shake]);

  const tabs: { v: PanelTab; label: string; count?: string }[] = [
    { v: "task", label: "Task" },
    { v: "checks", label: "Checks", count: `${hasRun ? passed : 0}/${total}` },
    { v: "rules", label: "Rules" },
  ];

  return (
    <section className={cn("flex min-h-0 flex-col overflow-hidden rounded-[2px] border border-line-soft bg-window", className)} aria-label="Task">
      {multiStep !== null && <StepStrip step={multiStep} done={stepDone} onStep={onStep} />}
      <div role="tablist" className="flex h-10 shrink-0 items-center gap-1 border-b border-line px-2">
        {tabs.map((t) => {
          const on = t.v === tab;
          return (
            <button key={t.v} role="tab" aria-selected={on} onClick={() => onTab(t.v)} className={cn("relative flex h-7 items-center gap-[6px] rounded-[2px] px-[10px] text-[12px] leading-4 transition-colors", on ? "text-ink" : "text-ink-3 hover:text-ink-2")}>
              {on && <motion.span layoutId={`ptab-${id}`} className="absolute inset-0 rounded-[2px] bg-raised" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <span className="relative">{t.label}</span>
              {t.count && (
                <Bump k={t.count} className="relative">
                  <span className={cn("font-mono text-[10px] leading-3 transition-colors", !hasRun ? "text-ink-3" : allPass ? "text-success" : run.status === "running" ? "text-accent" : "text-danger")}>{t.count}</span>
                </Bump>
              )}
            </button>
          );
        })}
      </div>

      <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab + (step?.key ?? "")} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.2, ease: EASE }}>
            {tab === "task" && (
              <div className="flex flex-col gap-[22px] p-5 sm:p-[22px]">
                <div className="flex flex-col gap-2">
                  {!step && <span className="text-[12px] leading-4 text-ink-3">{singleTask.meta}</span>}
                  <h2 className="text-[19px] leading-[25px] font-medium text-ink">{step ? step.title : singleTask.title}</h2>
                  <p className="text-[13px] leading-5 text-ink-2">{step ? step.lead : singleTask.lead}</p>
                </div>
                <div className="flex flex-col gap-[10px]">
                  <span className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-3">DO THIS</span>
                  {(step ? step.todo : singleTask.todo).map((t, i) => (
                    <motion.div key={i} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.04 * i }} className="flex gap-[10px]">
                      <span className="w-[14px] shrink-0 font-mono text-[12px] leading-4 text-accent">{i + 1}</span>
                      <span className="text-[13px] leading-[19px] text-ink">
                        <Todo text={t.text} code={t.code} />
                      </span>
                    </motion.div>
                  ))}
                </div>
                <div className="flex flex-col gap-[10px]">
                  <span className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-3">YOU&apos;RE DONE WHEN</span>
                  <motion.button whileTap={{ scale: 0.99 }} onClick={onRun} className="group flex items-center gap-[10px] rounded-[2px] border border-line bg-card px-3 py-[10px] text-left transition-colors hover:border-line-strong hover:bg-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.span key={run.status === "running" ? "r" : "p"} className="flex" initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.14 }}>
                        {run.status === "running" ? <Spinner className="size-3" /> : <Play className="size-3 fill-ink-2 text-ink-2 transition-transform group-hover:scale-110" />}
                      </motion.span>
                    </AnimatePresence>
                    <span className="flex-1 text-[13px] leading-4 text-ink">Run checks shows {total} / {total}</span>
                    <motion.span key={`${passed}-${run.status}`} initial={{ opacity: 0, y: 3 }} animate={{ opacity: 1, y: 0 }} className={cn("font-mono text-[12px] leading-4", !hasRun ? "text-ink-3" : allPass ? "text-success" : "text-warning")}>
                      {!hasRun ? "not run yet" : run.status === "running" ? "running…" : allPass ? `${total} / ${total} ✓` : `${passed} / ${total} now`}
                    </motion.span>
                  </motion.button>
                  {!step && <p className="text-[12px] leading-[18px] text-ink-3">4 more checks run when you submit, so test it on the machine — not just in the file.</p>}
                </div>
                {!step && (
                  <div className="flex flex-col gap-[10px]">
                    <span className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-3">HAND IN</span>
                    <p className="text-[13px] leading-[19px] text-ink-2">
                      <span className="font-mono text-ink">setup_team.sh</span> and one short answer in <span className="font-mono text-ink">REFLECTION.md</span> (step 4).
                    </p>
                  </div>
                )}
              </div>
            )}

            {tab === "checks" && (
              <div className="flex flex-col gap-[14px] px-5 py-5 sm:px-[22px]">
                <motion.div animate={shakeCtl} className="relative flex items-center justify-between">
                  <Burst fire={fire} radius={70} count={18} className="justify-start pl-10" />
                  <span className="text-[16px] leading-5 font-medium text-ink">
                    {!hasRun ? (
                      `${total} checks`
                    ) : run.status === "running" ? (
                      "Running checks…"
                    ) : (
                      <>
                        <AnimatedNumber value={passed} duration={0.35} className={cn("transition-colors", allPass && "text-success")} /> of {total} checks pass
                      </>
                    )}
                  </span>
                  <span className="text-[12px] leading-4 text-ink-3">{run.status === "running" ? "live machine" : hasRun ? "ran just now" : "not run yet"}</span>
                </motion.div>
                {multiStep === null && (
                  <div className="flex h-[6px] gap-[2px] overflow-hidden rounded-[3px] bg-line-strong">
                    {run.results.map((r, i) => (
                      <motion.span
                        key={i}
                        className={cn("h-full flex-1 rounded-[3px]", r === "pass" ? "bg-success" : r === "fail" ? "bg-danger" : r === "running" ? "bg-accent/60" : "bg-transparent")}
                        initial={false}
                        animate={{ opacity: r === "pending" ? 0 : 1, scaleY: r === "running" ? [1, 0.6, 1] : 1 }}
                        transition={r === "running" ? { scaleY: { duration: 0.6, repeat: Infinity }, opacity: { duration: 0.2 } } : { duration: 0.25 }}
                      />
                    ))}
                  </div>
                )}
                <ul className="flex flex-col overflow-hidden rounded-[2px] border border-line">
                  {checks.map((c, i) => (
                    <CheckRow key={c.id} check={c} status={hasRun ? run.results[i] : "pending"} />
                  ))}
                </ul>
                {multiStep === null && (
                  <div className="flex items-center gap-[10px] rounded-[2px] border border-dashed border-line px-3 py-[10px]">
                    <Lock className="size-3.5 text-ink-3" strokeWidth={2} />
                    <span className="flex-1 text-[12px] leading-4 text-ink-3">4 hidden checks run when you submit</span>
                  </div>
                )}
                <p className="text-[12px] leading-[18px] text-ink-3">Checks run on the live machine. Run them as often as you like — it doesn&apos;t affect your score.</p>
              </div>
            )}

            {tab === "rules" && (
              <div className="flex flex-col gap-3 p-5 sm:p-[22px]">
                <span className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-3">EXAM RULES</span>
                {examRules.map((r, i) => (
                  <div key={i} className="flex gap-[10px]">
                    <span className="w-[18px] shrink-0 font-mono text-[12px] leading-[19px] text-accent">0{i + 1}</span>
                    <span className="text-[13px] leading-[19px] text-ink-2">{r}</span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

function CheckRow({ check, status }: { check: CheckT; status: CheckStatus }) {
  const [open, setOpen] = useState(true);
  const failed = status === "fail";
  return (
    <motion.li layout className={cn("flex flex-col gap-2 border-b border-line px-3 py-[11px] transition-colors duration-300 last:border-b-0", failed && "bg-danger/5", status === "running" && "bg-raised")}>
      <div className="flex items-center gap-[10px]">
        <StatusGlyph status={status === "pending" ? "idle" : status} size={14} />
        <span className={cn("flex-1 text-[13px] leading-4", status === "pending" ? "text-ink-3" : "text-ink")}>{check.name}</span>
        {failed && check.output && (
          <button onClick={() => setOpen((o) => !o)} className="text-[11px] leading-[14px] text-accent underline-offset-4 hover:underline">
            {open ? "Hide output" : "Show output"}
          </button>
        )}
      </div>
      <AnimatePresence initial={false}>
        {failed && open && check.output && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25, ease: EASE }} className="overflow-hidden pl-6">
            <span className="font-mono text-[11.5px] leading-[17px] text-ink-2">{check.output}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}
