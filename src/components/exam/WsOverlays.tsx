"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, AlertTriangle, Check, FileText, Flag, Info, Keyboard, ListChecks, Lock, LogOut, Wifi, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button, Textarea } from "@/components/ui";
import { cn } from "@/lib/cn";
import { steps } from "@/data/exam";
import { CheckMark, Dialog, EASE, StepTile, TimerIcon, fmtClock } from "./parts";

/* ------------------------------- More menu -------------------------------- */

export function MoreMenu({ open, onClose, onPick }: { open: boolean; onClose: () => void; onPick: (k: "rules" | "shortcuts" | "report" | "end") => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node) && !(e.target as HTMLElement).closest("[data-more-trigger]")) onClose();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("mousedown", onDoc);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);
  const items = [
    { k: "rules" as const, label: "Exam rules", I: ListChecks },
    { k: "shortcuts" as const, label: "Keyboard shortcuts", I: Keyboard, hint: "?" },
    { k: "report" as const, label: "Report a problem", I: Flag },
  ];
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          ref={ref}
          role="menu"
          initial={{ opacity: 0, y: -6, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4, scale: 0.98 }}
          transition={{ duration: 0.16, ease: EASE }}
          style={{ transformOrigin: "top right" }}
          className="absolute top-[42px] right-2 z-50 flex w-[250px] flex-col rounded-[2px] border border-line bg-card p-[6px] shadow-[0_20px_40px_#00000080]"
        >
          {items.map((it, i) => (
            <motion.button
              key={it.k}
              role="menuitem"
              initial={{ opacity: 0, x: 4 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.03 * i }}
              onClick={() => onPick(it.k)}
              className="group flex h-[34px] items-center gap-[10px] rounded-[2px] px-[10px] text-left transition-colors hover:bg-pill first:bg-pill"
            >
              <it.I className="size-3.5 text-ink-2" strokeWidth={2} />
              <span className="flex-1 text-[13px] leading-4 text-ink">{it.label}</span>
              {it.hint && <span className="font-mono text-[11px] text-ink-3">{it.hint}</span>}
            </motion.button>
          ))}
          <span className="my-1 h-px bg-line" />
          <button role="menuitem" onClick={() => onPick("end")} className="flex h-[34px] items-center gap-[10px] rounded-[2px] px-[10px] text-left text-danger transition-colors hover:bg-danger-tint">
            <LogOut className="size-3.5" strokeWidth={2} />
            <span className="text-[13px] leading-4">End exam early</span>
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* --------------------------------- Toasts --------------------------------- */

export function WarningToast({ open, onClose, onReflect, onSubmit, reflected }: { open: boolean; onClose: () => void; onReflect: () => void; onSubmit: () => void; reflected?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="alert"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 40 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="fixed top-[60px] right-3 left-3 z-50 flex flex-col gap-3 rounded-[2px] border border-warning bg-card p-4 shadow-[0_20px_40px_#00000080] sm:left-auto sm:w-[380px] lg:right-12"
        >
          <div className="flex items-center gap-[10px]">
            <motion.span animate={{ rotate: [0, -12, 12, -8, 0] }} transition={{ duration: 0.6, delay: 0.3 }}>
              <TimerIcon className="size-4 text-warning" />
            </motion.span>
            <span className="flex-1 text-[14px] leading-[18px] font-medium text-ink">5 minutes left</span>
            <button aria-label="Dismiss" onClick={onClose} className="text-ink-3 transition-colors hover:text-ink">
              <X className="size-3.5" strokeWidth={2} />
            </button>
          </div>
          <p className="text-[13px] leading-[19px] text-ink-2">
            Your work saves every few seconds. When time runs out we submit what you have{reflected ? "." : " — the reflection is still empty."}
          </p>
          <div className="flex gap-2">
            <Button variant="primary" onClick={onReflect}>
              Write reflection
            </Button>
            <Button variant="secondary" className="text-ink" onClick={onSubmit}>
              Submit now
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function OnlineBanner({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence initial={false}>
      {open && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }} className="shrink-0 overflow-hidden">
          <div className="flex min-h-11 items-center gap-3 border-b border-success-line bg-success-tint px-4 py-2">
            <motion.span initial={{ scale: 0.5 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 400, damping: 14, delay: 0.2 }}>
              <Wifi className="size-4 text-success" strokeWidth={2} />
            </motion.span>
            <span className="text-[13px] leading-4 text-ink">Back online. You were away for 3 min — the timer kept running, but nothing was lost.</span>
            <span className="flex-1" />
            <span className="text-[12px] leading-4 whitespace-nowrap text-ink-3 max-md:hidden">Last saved 11:42:08</span>
            <button aria-label="Dismiss" onClick={onClose} className="text-ink-3 hover:text-ink">
              <X className="size-3.5" strokeWidth={2} />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function StepPassedToast({ open, step, onBack, onDone }: { open: boolean; step: number; onBack: () => void; onDone: () => void }) {
  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(onDone, 6000);
    return () => window.clearTimeout(t);
  }, [open, onDone]);
  const s = steps[step];
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="status"
          initial={{ opacity: 0, y: -16, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35, ease: EASE }}
          className="absolute top-3 left-1/2 z-40 w-[calc(100%-24px)] max-w-[460px] -translate-x-1/2 overflow-hidden rounded-[2px] border border-success-line bg-success-tint shadow-[0_12px_32px_#00000066]"
        >
          <div className="flex items-center gap-3 py-3 pr-3 pl-[14px]">
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 16, delay: 0.15 }} className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-success">
              <svg viewBox="0 0 24 24" className="size-[15px] text-success-tint" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden>
                <motion.path d="M20 6 9 17l-5-5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.3, duration: 0.35 }} />
              </svg>
            </motion.span>
            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[13px] leading-4 font-medium text-ink">
                Step {step + 1} passed · {s.total}/{s.total} checks
              </span>
              <span className="text-[12px] leading-4 text-ink-2">
                {s.pts} points banked. You&apos;re on step {step + 2} now.
              </span>
            </div>
            <button onClick={onBack} className="flex h-8 shrink-0 items-center rounded-[4px] border border-success-line px-[10px] text-[12px] text-ink transition-colors hover:bg-success/10">
              Back to step {step + 1}
            </button>
          </div>
          <motion.span className="block h-0.5 origin-left bg-success/60" initial={{ scaleX: 1 }} animate={{ scaleX: 0 }} transition={{ duration: 6, ease: "linear" }} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ChatHint({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -6, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.3, ease: EASE, delay: 0.5 }}
          style={{ transformOrigin: "top right" }}
          className="absolute top-[42px] right-2 z-30 flex w-[min(300px,calc(100vw-24px))] flex-col gap-[10px] rounded-[2px] border border-accent bg-on-accent p-[14px] shadow-[0_16px_32px_#00000073]"
        >
          <span className="absolute -top-[6px] right-[60px] size-[10px] rotate-45 border-t border-l border-accent bg-on-accent" />
          <span className="text-[13px] leading-4 font-medium text-ink">AI Chat lives in the editor</span>
          <span className="text-[12px] leading-[18px] text-ink-2">It can explain errors and read your files. Your prompts are part of the review.</span>
          <div className="flex items-center gap-3">
            <Button variant="primary" className="h-8 px-[10px] text-[12px]" onClick={onClose}>
              Got it
            </Button>
            <span className="font-mono text-[11px] leading-[14px] text-accent">⌘L to open</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------- Dialogs --------------------------------- */

const reasons = ["Machine not responding", "A check looks wrong", "Task is unclear", "Something else"];

export function ReportDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [reason, setReason] = useState(reasons[0]);
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (!open) setSent(false);
  }, [open]);
  return (
    <Dialog open={open} onClose={onClose} label="Report a problem">
      <AnimatePresence mode="wait">
        {sent ? (
          <motion.div key="sent" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center gap-3 p-[26px] text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-success-tint">
              <CheckMark className="size-5" />
            </span>
            <h2 className="text-[17px] font-semibold text-ink">Report sent</h2>
            <p className="text-[13px] leading-5 text-ink-3">A person looks at it within a few minutes. Keep working — if it&apos;s on our side you&apos;ll get a fresh attempt.</p>
            <Button variant="primary" className="mt-1 text-[14px]" onClick={onClose}>
              Back to the exam
            </Button>
          </motion.div>
        ) : (
          <motion.div key="form" exit={{ opacity: 0 }} className="flex flex-col gap-4 p-5 sm:p-[26px]">
            <div className="flex flex-col gap-[6px]">
              <h2 className="text-[19px] leading-5 font-semibold text-ink">Report a problem</h2>
              <p className="text-[13px] leading-5 text-ink-3">The timer keeps running. If the problem is on our side, we&apos;ll give you a fresh attempt.</p>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[12px] leading-4 text-ink-3">What&apos;s wrong?</span>
              <div className="flex flex-wrap gap-2" role="radiogroup">
                {reasons.map((r) => (
                  <button
                    key={r}
                    role="radio"
                    aria-checked={reason === r}
                    onClick={() => setReason(r)}
                    className={cn("h-8 rounded-[2px] border px-3 text-[13px] leading-4 transition-colors", reason === r ? "border-accent bg-accent-tint text-ink" : "border-line text-ink-2 hover:border-line-strong")}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <span className="text-[12px] leading-4 text-ink-3">Details (optional)</span>
              <Textarea defaultValue="" placeholder="Terminal stopped responding after I ran the script…" className="h-[84px] min-h-0 rounded-[2px] bg-window" />
            </div>
            <div className="flex gap-[10px] rounded-[2px] bg-accent/10 px-3 py-[10px]">
              <Info className="mt-0.5 size-3.5 shrink-0 text-accent" strokeWidth={2} />
              <span className="text-[12px] leading-[18px] text-ink-2">We&apos;ll attach the last 5 minutes of machine logs so you don&apos;t have to explain.</span>
            </div>
            <div className="flex flex-col-reverse justify-end gap-[10px] sm:flex-row">
              <Button variant="secondary" className="text-[14px] text-ink" onClick={onClose}>
                Cancel
              </Button>
              <Button variant="primary" className="text-[14px]" onClick={() => setSent(true)}>
                Send report
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Dialog>
  );
}

export function EndEarlyDialog({ open, onClose, left, onEnd }: { open: boolean; onClose: () => void; left: number; onEnd: (mode: "submit" | "discard") => void }) {
  const [mode, setMode] = useState<"submit" | "discard">("submit");
  const opts = [
    { v: "submit" as const, t: "Submit what I have", d: "Graded now. Checks at 4 / 6, reflection empty — likely below the pass mark." },
    { v: "discard" as const, t: "Discard and leave", d: "Not graded, counts as a fail. Retake opens in 24h." },
  ];
  return (
    <Dialog open={open} onClose={onClose} label="End the exam">
      <div className="flex flex-col gap-[18px] p-5 sm:p-[26px]">
        <div className="flex flex-col gap-[6px]">
          <h2 className="text-[19px] leading-5 font-semibold text-ink">End the exam now?</h2>
          <p className="text-[13px] leading-5 text-ink-3">Choose what happens to your work. Either way this uses attempt 1 of 2.</p>
        </div>
        <div className="flex flex-col gap-2" role="radiogroup">
          {opts.map((o) => {
            const on = mode === o.v;
            return (
              <button key={o.v} role="radio" aria-checked={on} onClick={() => setMode(o.v)} className={cn("flex gap-3 rounded-[2px] border p-[14px] text-left transition-colors", on ? "border-accent bg-accent-tint" : "border-line hover:border-line-strong")}>
                <motion.span animate={{ borderWidth: on ? 5 : 1.5 }} transition={{ type: "spring", stiffness: 500, damping: 30 }} className={cn("mt-0.5 size-4 shrink-0 rounded-full border-solid", on ? "border-accent" : "border-line-strong")} />
                <span className="flex flex-col gap-1">
                  <span className="text-[14px] leading-[18px] text-ink">{o.t}</span>
                  <span className="text-[12px] leading-[18px] text-ink-3">{o.d}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-col-reverse justify-end gap-[10px] sm:flex-row">
          <Button variant="secondary" className="text-[14px] text-ink" onClick={onClose}>
            Keep working · {fmtClock(left)} left
          </Button>
          <button onClick={() => onEnd(mode)} className="flex h-8 items-center justify-center rounded-[4px] bg-danger px-[14px] text-[14px] font-medium text-[var(--c-danger-tint)] transition-[filter,transform] hover:brightness-110 active:scale-[0.97]">
            End exam
          </button>
        </div>
      </div>
    </Dialog>
  );
}

function Row({ icon, label, value, valueCls, extra, warn }: { icon: React.ReactNode; label: React.ReactNode; value: React.ReactNode; valueCls?: string; extra?: React.ReactNode; warn?: boolean }) {
  return (
    <div className={cn("flex items-center gap-3 border-b border-line px-[14px] py-3 last:border-b-0", warn && "bg-warning/5")}>
      {icon}
      <div className="flex min-w-0 flex-1 items-center gap-[10px] text-[13px] leading-4 text-ink">{label}</div>
      <span className={cn("text-right font-mono text-[12px] leading-4", valueCls)}>{value}</span>
      {extra}
    </div>
  );
}

export function SubmitDialog({ open, onClose, onSubmit, left, passed, words }: { open: boolean; onClose: () => void; onSubmit: () => void; left: number; passed: number; words: number }) {
  return (
    <Dialog open={open} onClose={onClose} width={560} label="Submit for grading">
      <div className="flex flex-col gap-[6px] px-5 pt-[22px] pb-4 sm:px-6">
        <h2 className="text-[18px] leading-[22px] font-semibold text-ink">Submit for grading?</h2>
        <p className="text-[13px] leading-[19px] text-ink-3">You can&apos;t change anything after this. {fmtClock(left)} is left on the clock if you want to keep going.</p>
      </div>
      <div className="mx-5 flex flex-col rounded-[2px] border border-line sm:mx-6">
        <Row icon={passed === 6 ? <CheckMark className="size-4" /> : <AlertCircle className="size-4 text-warning" />} label="Visible checks" value={`${passed} / 6`} valueCls={passed === 6 ? "text-success" : "text-warning"} />
        <Row icon={<Lock className="size-4 text-ink-3" strokeWidth={2} />} label="Hidden checks" value={<span className="font-sans text-ink-3">run after you submit</span>} />
        <Row icon={words >= 80 ? <CheckMark className="size-4" delay={0.1} /> : <AlertCircle className="size-4 text-warning" />} label="Reflection" value={`${words} words`} valueCls={words >= 80 ? "text-success" : "text-warning"} />
        <Row icon={<FileText className="size-4 text-ink-2" strokeWidth={2} />} label="Files changed" value={<span className="text-ink-2">setup_team.sh +24<span className="max-sm:hidden"> · REFLECTION.md</span></span>} />
      </div>
      <div className="mx-5 mt-[14px] flex gap-[10px] rounded-[2px] bg-accent/10 px-3 py-[10px] sm:mx-6">
        <Info className="mt-0.5 size-3.5 shrink-0 text-accent" strokeWidth={2} />
        <span className="text-[12px] leading-[18px] text-ink-2">The machine stays as you left it while it&apos;s graded. Results take about 2 minutes.</span>
      </div>
      <div className="flex flex-col-reverse justify-end gap-[10px] px-5 py-5 sm:flex-row sm:px-6">
        <Button variant="secondary" className="text-[14px] text-ink" onClick={onClose}>
          Keep working
        </Button>
        <Button variant="primary" className="text-[14px]" onClick={onSubmit}>
          Submit for grading
        </Button>
      </div>
    </Dialog>
  );
}

export function SubmitMultiDialog({ open, onClose, onSubmit, onOpenStep }: { open: boolean; onClose: () => void; onSubmit: () => void; onOpenStep: (i: number) => void }) {
  return (
    <Dialog open={open} onClose={onClose} width={560} label="Submit all steps">
      <div className="flex flex-col gap-[6px] px-5 pt-[22px] pb-4 sm:px-6">
        <h2 className="text-[18px] leading-[22px] font-semibold text-ink">Submit all 3 steps?</h2>
        <p className="text-[13px] leading-[19px] text-ink-3">Everything is graded together and can&apos;t be changed after. 11:20 is left.</p>
      </div>
      <div className="mx-5 flex flex-col rounded-[2px] border border-line sm:mx-6">
        {steps.map((s, i) => {
          const notStarted = s.key === "cleanup";
          return (
            <Row
              key={s.key}
              warn={notStarted}
              icon={notStarted ? <AlertCircle className="size-4 text-warning" strokeWidth={2} /> : <CheckMark className="size-4" delay={i * 0.08} />}
              label={
                <>
                  <StepTile step={s.key} size={24} />
                  <span>{s.name}</span>
                  <span className="text-[12px] text-ink-3">{s.pts} pts</span>
                </>
              }
              value={notStarted ? "not started" : `${s.total} / ${s.total}`}
              valueCls={notStarted ? "text-warning" : "text-success"}
              extra={
                notStarted && (
                  <button onClick={() => onOpenStep(i)} className="text-[12px] text-accent hover:underline">
                    Open
                  </button>
                )
              }
            />
          );
        })}
        <Row icon={<CheckMark className="size-4" delay={0.3} />} label={<><StepTile step="reflection" size={24} /><span>Reflection</span><span className="text-[12px] text-ink-3">15 pts</span></>} value="104 words" valueCls="text-success" />
      </div>
      <div className="mx-5 mt-[14px] flex gap-[10px] rounded-[2px] border border-warning/25 bg-warning/10 px-3 py-[10px] sm:mx-6">
        <AlertTriangle className="mt-0.5 size-3.5 shrink-0 text-warning" strokeWidth={2} />
        <span className="text-[12px] leading-[18px] text-ink-2">Step 3 is worth 20 points and you have 11 minutes. Without it the best you can score is 80.</span>
      </div>
      <div className="flex flex-col-reverse justify-end gap-[10px] px-5 py-5 sm:flex-row sm:px-6">
        <Button variant="secondary" className="text-[14px] text-ink" onClick={onSubmit}>
          Submit anyway
        </Button>
        <Button variant="primary" className="text-[14px]" onClick={() => onOpenStep(2)}>
          Go to step 3
        </Button>
      </div>
    </Dialog>
  );
}

export function TimesUpDialog({ open, multi, onSee }: { open: boolean; multi?: boolean; onSee: () => void }) {
  return (
    <Dialog open={open} width={500} label="Time's up">
      <div className="flex flex-col items-center gap-4 px-5 pt-6 pb-[26px] text-center sm:px-7">
        <motion.span initial={{ scale: 0.6, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.1 }} className="flex size-[52px] items-center justify-center rounded-full bg-warning/15">
          <TimerIcon className="size-6 text-warning" />
        </motion.span>
        <h2 className="text-[18px] leading-6 font-semibold text-ink sm:text-[20px]">Time&apos;s up — we submitted your work</h2>
        <p className="text-[14px] leading-[21px] text-ink-3">
          {multi ? "All 3 steps were sent for grading. Partial checks still earn points." : "Everything saved up to 00:00 was sent for grading: setup_team.sh and a 46-word reflection. The editor is now read-only."}
        </p>
        {multi ? (
          <div className="flex w-full flex-col overflow-hidden rounded-[2px] border border-line bg-window text-left">
            {[
              { l: "1 · Accounts", v: "6 / 6", c: "text-success" },
              { l: "2 · Sudo rules", v: "3 / 4", c: "text-warning" },
              { l: "3 · Clean-up", v: "1 / 3 · in progress", c: "text-warning" },
              { l: "Reflection", v: "46 words", c: "text-ink-3" },
            ].map((r, i) => (
              <motion.div key={r.l} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.07 }} className="flex items-center border-b border-line px-[14px] py-[9px] last:border-b-0">
                <span className="flex-1 text-[13px] leading-4 text-ink-2">{r.l}</span>
                <span className={cn("font-mono text-[12px]", r.c)}>{r.v}</span>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex w-full gap-[10px] rounded-[2px] border border-line bg-window px-[14px] py-3 text-left">
            <span className="flex-1 text-[13px] leading-4 text-ink-2">Visible checks at submit</span>
            <span className="font-mono text-[13px] leading-4 text-warning">5 / 6</span>
          </div>
        )}
        <Button variant="primary" className="w-full text-[14px]" onClick={onSee}>
          See grading progress
        </Button>
      </div>
    </Dialog>
  );
}

export function ShortcutsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const keys = [
    ["⌘ ↵", "Run checks"],
    ["⌘ L", "Open AI Chat"],
    ["⌃ `", "Toggle terminal"],
    ["⌘ S", "Save (also automatic)"],
    ["?", "This list"],
  ];
  return (
    <Dialog open={open} onClose={onClose} width={420} label="Keyboard shortcuts">
      <div className="flex flex-col gap-4 p-5 sm:p-[26px]">
        <h2 className="text-[17px] font-semibold text-ink">Keyboard shortcuts</h2>
        <div className="flex flex-col">
          {keys.map(([k, l]) => (
            <div key={k} className="flex items-center justify-between border-b border-line py-2.5 last:border-b-0">
              <span className="text-[13px] text-ink-2">{l}</span>
              <kbd className="rounded-[2px] border border-line bg-raised px-2 py-0.5 font-mono text-[11px] text-ink">{k}</kbd>
            </div>
          ))}
        </div>
        <Button variant="secondary" className="text-ink" onClick={onClose}>
          <Check className="size-3.5" /> Done
        </Button>
      </div>
    </Dialog>
  );
}
