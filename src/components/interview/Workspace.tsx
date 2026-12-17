"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useState } from "react";
import { RollingText } from "@/components/motion/micro";
import { cn } from "@/lib/cn";
import { fmtClock, interview, question, segments as seedSegments, stages, type InterviewState, type SegmentTone } from "@/data/interview";
import { Btn, I, Kicker, TextLink, useStateHref } from "./parts";
import { TerminalDrawer } from "./TerminalDrawer";
import { TopBar } from "./TopBar";
import { Whiteboard } from "./Whiteboard";
import { FinishDialog } from "./FinishDialog";

type Mode = "idle" | "recording" | "review" | "loading" | "feedback" | "typing" | "error";
type Tab = "how" | "yours" | "feedback";

const INITIAL: Record<string, { mode: Mode; tab: Tab; terminal?: boolean; finish?: boolean; floating?: boolean }> = {
  "how-to-answer": { mode: "idle", tab: "how" },
  recording: { mode: "recording", tab: "how" },
  review: { mode: "review", tab: "yours" },
  feedback: { mode: "feedback", tab: "feedback", floating: true },
  typing: { mode: "typing", tab: "how" },
  terminal: { mode: "idle", tab: "how", terminal: true },
  "feedback-error": { mode: "error", tab: "feedback" },
  finish: { mode: "idle", tab: "how", finish: true },
};

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */
function useCountdown(start: number) {
  const [t, setT] = useState(start);
  useEffect(() => {
    const id = window.setInterval(() => setT((v) => Math.max(0, v - 1)), 1000);
    return () => window.clearInterval(id);
  }, []);
  return t;
}

function Segments({ list }: { list: SegmentTone[] }) {
  const tone: Record<SegmentTone, string> = { done: "bg-success", warn: "bg-warning", current: "bg-accent", todo: "bg-line" };
  return (
    <div className="flex gap-[3px]" aria-label={`Question ${list.indexOf("current") + 1} of ${list.length}`}>
      {list.map((s, i) => (
        <motion.span
          key={i}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1, opacity: s === "current" ? [1, 0.45, 1] : 1 }}
          transition={{ scaleX: { delay: i * 0.03, duration: 0.35 }, opacity: s === "current" ? { duration: 1.8, repeat: Infinity } : undefined }}
          style={{ originX: 0 }}
          className={cn("h-1 grow basis-0 rounded-[2px] transition-colors duration-500", tone[s])}
        />
      ))}
    </div>
  );
}

function PanelTabs({ value, onChange, badge }: { value: Tab; onChange: (t: Tab) => void; badge?: boolean }) {
  const id = useId();
  const opts: { v: Tab; l: string }[] = [
    { v: "how", l: "How to answer" },
    { v: "yours", l: "Your answer" },
    { v: "feedback", l: "Feedback" },
  ];
  return (
    <div role="tablist" className="mx-[18px] flex gap-1 rounded-[2px] border border-line bg-card p-[3px]">
      {opts.map((o) => {
        const on = o.v === value;
        return (
          <button key={o.v} role="tab" aria-selected={on} onClick={() => onChange(o.v)} className={cn("relative flex h-7 grow basis-0 items-center justify-center rounded-[2px] text-[12px] leading-4 transition-colors", on ? "text-ink" : "text-ink-3 hover:text-ink-2")}>
            {on && <motion.span layoutId={`ptab-${id}`} className="absolute inset-0 rounded-[2px] bg-[var(--c-line)]" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <span className="relative">{o.l}</span>
            {badge && o.v === "feedback" && !on && <span className="relative ml-1.5 size-1.5 rounded-full bg-accent" />}
          </button>
        );
      })}
    </div>
  );
}

function Waveform() {
  const reduce = useReducedMotion();
  const seed = [6, 12, 18, 10, 22, 14, 8, 16, 20, 12, 6, 14, 22, 16, 10, 18, 8, 12, 20];
  const [bars, setBars] = useState(seed);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setBars((b) => [...b.slice(1), 4 + Math.round(Math.random() * 18)]), 110);
    return () => window.clearInterval(id);
  }, [reduce]);
  return (
    <div className="flex h-6 min-w-0 grow basis-0 items-center gap-[2px] overflow-hidden" aria-hidden>
      {bars.map((h, i) => (
        <span key={i} className="w-[2px] shrink-0 rounded-[1px] bg-danger transition-[height,opacity] duration-100" style={{ height: h, opacity: 0.45 + (i / bars.length) * 0.55 }} />
      ))}
      {[6, 4, 4, 4, 4].map((h, i) => (
        <span key={`d${i}`} className="w-[2px] shrink-0 rounded-[1px] bg-[#6B5A5C]" style={{ height: h }} />
      ))}
    </div>
  );
}

function StreamText({ text, animate }: { text: string; animate: boolean }) {
  const words = text.split(" ");
  const [n, setN] = useState(animate ? 0 : words.length);
  useEffect(() => {
    if (!animate) return;
    const id = window.setInterval(() => setN((v) => (v >= words.length ? (window.clearInterval(id), v) : v + 1)), 45);
    return () => window.clearInterval(id);
  }, [animate, words.length]);
  return (
    <p className="text-[14px] leading-[22px] text-ink">
      {animate
        ? words.slice(0, n).map((w, i) => (
            <motion.span key={i} initial={{ opacity: 0, filter: "blur(3px)" }} animate={{ opacity: 1, filter: "blur(0px)" }} transition={{ duration: 0.25 }}>
              {w}
              {i < n - 1 ? " " : ""}
            </motion.span>
          ))
        : words.join(" ")}
      {n < words.length && <span className="ml-0.5 inline-block h-[14px] w-[2px] translate-y-[2px] animate-pulse bg-accent" />}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Tab contents                                                        */
/* ------------------------------------------------------------------ */
function HowTo() {
  return (
    <div className="flex flex-col gap-[14px]">
      <div className="flex flex-col gap-[6px]">
        <Kicker>AIM FOR</Kicker>
        <p className="text-[13px] leading-5 text-ink-2">{question.aimFor}</p>
      </div>
      <div className="flex flex-col gap-[6px]">
        <Kicker>COVER</Kicker>
        {question.cover.map((c, i) => (
          <motion.div key={c} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }} className="flex gap-2">
            <span className="text-[13px] leading-4 text-accent">·</span>
            <span className="text-[13px] leading-[19px] text-ink-2">{c}</span>
          </motion.div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-[10px] gap-y-1 rounded-[2px] border border-line bg-card px-3 py-[10px]">
        <I.Clock size={14} color="var(--c-ink-3)" />
        <span className="grow basis-0 text-[12px] leading-4 whitespace-nowrap text-ink-2">{question.spend}</span>
        <TextLink className="text-[12px] leading-4">See a sample answer</TextLink>
      </div>
    </div>
  );
}

function Yours({ has, fresh, onEdit, shapes }: { has: boolean; fresh: boolean; onEdit: () => void; shapes: number }) {
  if (!has)
    return (
      <div className="flex flex-col items-center gap-2 rounded-[2px] border border-dashed border-line px-4 py-8 text-center">
        <I.Mic color="var(--c-ink-4)" />
        <p className="text-[13px] leading-5 text-ink-3">Nothing yet. Press the mic and talk it through, or type your answer.</p>
      </div>
    );
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <Kicker>WHAT WE HEARD · {question.transcriptLength}</Kicker>
        <TextLink onClick={onEdit} className="text-[12px] leading-4">
          Edit text
        </TextLink>
      </div>
      <StreamText text={question.transcript} animate={fresh} />
      <div className="flex items-center gap-2 rounded-[2px] border border-line bg-card px-3 py-[10px]">
        <I.Check size={14} sw={2} />
        <span className="grow basis-0 text-[12px] leading-4 text-ink-2">Your board is sent with your answer</span>
        <span className="font-mono text-[11px] leading-[14px] text-ink-3">{shapes} shapes</span>
      </div>
      <p className="text-[12px] leading-[18px] text-ink-3">Fix any words we got wrong before asking for feedback. You can re-record as many times as you like.</p>
    </div>
  );
}

function FeedbackBody() {
  const f = question.feedback;
  return (
    <div className="flex flex-col gap-[14px]">
      <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-[10px]">
        <span className="rounded-[2px] border border-[var(--c-warning-tint)] bg-[var(--c-warning-tint)] px-2 py-[3px] text-[12px] leading-4 font-medium text-warning">{f.verdict}</span>
        <span className="text-[12px] leading-4 text-ink-3">{f.summary}</span>
      </motion.div>
      <div className="flex flex-col gap-2">
        <Kicker>YOU COVERED</Kicker>
        {f.covered.map((c, i) => (
          <motion.div key={c} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + i * 0.08 }} className="flex gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" className="mt-[3px] shrink-0" fill="none">
              <motion.path d="M20 6 9 17l-5-5" stroke="var(--c-success)" strokeWidth="2.4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.2 + i * 0.08, duration: 0.3 }} />
            </svg>
            <span className="text-[13px] leading-[19px] text-ink-2">{c}</span>
          </motion.div>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <Kicker>MISSING</Kicker>
        {f.missing.map((c) => (
          <motion.div key={c} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.32 }} className="flex gap-2">
            <I.Alert className="mt-[3px]" />
            <span className="text-[13px] leading-[19px] text-ink-2">{c}</span>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function FeedbackLoading() {
  return (
    <div className="flex flex-col gap-3" aria-live="polite">
      <div className="flex items-center gap-2 text-[12px] leading-4 text-ink-3">
        <I.Spinner size={14} />
        Reading your answer and your board…
      </div>
      <div className="skeleton h-6 w-28 rounded-[2px]" />
      <div className="skeleton h-3 w-full rounded-[2px]" />
      <div className="skeleton h-3 w-4/5 rounded-[2px]" />
      <div className="skeleton h-3 w-2/3 rounded-[2px]" />
    </div>
  );
}

function FeedbackError({ onRetry, onMove }: { onRetry: () => void; onMove: () => void }) {
  return (
    <div className="flex flex-col gap-[14px]">
      <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} role="alert" className="flex flex-col gap-3 rounded-[2px] border border-[var(--c-warning-tint)] bg-[var(--c-warning-tint)] p-4">
        <div className="flex items-center gap-[10px]">
          <I.Warn />
          <span className="text-[14px] leading-[18px] font-medium text-ink">Feedback didn&apos;t load</span>
        </div>
        <p className="text-[13px] leading-5 text-ink-2">Your answer is saved. Our reviewer sent back something we couldn&apos;t read. Nothing you did caused this.</p>
        <div className="flex gap-2">
          <Btn kind="primary" onClick={onRetry} className="gap-[6px] px-[14px] text-[12px]">
            <I.Undo size={13} color="var(--c-on-accent)" sw={2.2} />
            Try again
          </Btn>
          <Btn kind="outlineWarm" onClick={onMove} className="px-[14px] text-[12px]">
            Move on
          </Btn>
        </div>
      </motion.div>
      <p className="text-[12px] leading-[18px] text-ink-3">If you move on, this answer is still graded with the rest when you finish. The timer keeps running either way.</p>
      <TextLink className="w-fit text-[12px] leading-4">Report this</TextLink>
    </div>
  );
}

function FeedbackEmpty() {
  return (
    <div className="flex flex-col items-center gap-2 rounded-[2px] border border-dashed border-line px-4 py-8 text-center">
      <I.Clock color="var(--c-ink-4)" />
      <p className="text-[13px] leading-5 text-ink-3">Feedback shows up here after you answer. It takes about 10 seconds.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Answer bars                                                         */
/* ------------------------------------------------------------------ */
function Recorder({ recording, onToggle, elapsed }: { recording: boolean; onToggle: () => void; elapsed: number }) {
  return (
    <div className={cn("flex h-12 shrink-0 items-center gap-3 rounded-[24px] border pr-[6px] pl-[14px] transition-colors duration-300", recording ? "border-danger bg-[var(--c-danger-tint)]" : "border-line bg-card")}>
      {recording && <span className="size-2 shrink-0 animate-pulse rounded-[4px] bg-danger" />}
      <span className={cn("font-mono text-[12px] leading-4 whitespace-nowrap tabular-nums transition-colors", recording ? "text-ink" : "text-ink-3")}>
        <RollingText value={fmtClock(recording ? elapsed : 0)} /> / 2:00
      </span>
      {recording ? <Waveform /> : <span className="min-w-0 grow basis-0 truncate text-[12px] leading-4 text-ink-3">Press to answer out loud</span>}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={onToggle}
        aria-label={recording ? "Stop recording" : "Start recording"}
        className={cn("relative flex size-9 shrink-0 items-center justify-center rounded-[18px]", recording ? "bg-danger" : "bg-accent")}
      >
        {!recording && <span className="absolute inset-0 rounded-full bg-accent opacity-20 motion-safe:animate-ping motion-safe:[animation-duration:2.4s]" />}
        {recording && (
          <>
            {/* Breathing rings while the mic is live. */}
            <motion.span aria-hidden className="absolute inset-0 rounded-full border border-danger" initial={{ scale: 1, opacity: 0.6 }} animate={{ scale: 1.55, opacity: 0 }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut" }} />
            <motion.span aria-hidden className="absolute inset-0 rounded-full border border-danger" initial={{ scale: 1, opacity: 0.6 }} animate={{ scale: 1.55, opacity: 0 }} transition={{ duration: 1.6, repeat: Infinity, ease: "easeOut", delay: 0.8 }} />
          </>
        )}
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={recording ? "stop" : "mic"} className="relative flex" initial={{ scale: 0.4, opacity: 0, rotate: recording ? -90 : 0 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ type: "spring", stiffness: 600, damping: 28 }}>
            {recording ? <span className="size-3 rounded-[2px] bg-[var(--c-danger-tint)]" /> : <I.Mic color="var(--c-on-accent)" sw={2.2} />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
    </div>
  );
}

function BarFooter({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      {left}
      <span className="text-right text-[11px] leading-[14px] text-ink-3">{right}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Workspace                                                           */
/* ------------------------------------------------------------------ */
export function Workspace({ initial }: { initial: InterviewState }) {
  const cfg = INITIAL[initial] ?? INITIAL["how-to-answer"];
  const router = useRouter();
  const href = useStateHref();
  const floating = !!cfg.floating;
  const [mode, setMode] = useState<Mode>(cfg.mode);
  const [tab, setTab] = useState<Tab>(cfg.tab);
  const [terminal, setTerminal] = useState(!!cfg.terminal);
  const [finish, setFinish] = useState(!!cfg.finish);
  const [hasAnswer, setHasAnswer] = useState(["review", "feedback", "feedback-error"].includes(initial));
  const [fresh, setFresh] = useState(false);
  const [typed, setTyped] = useState(question.typed);
  const [elapsed, setElapsed] = useState(70);
  const [qIndex, setQIndex] = useState(question.index);
  const [segs, setSegs] = useState<SegmentTone[]>(seedSegments);
  const [view, setView] = useState<"question" | "board">("question");
  const [failNext, setFailNext] = useState(initial === "feedback-error");
  const time = useCountdown(interview.timeLeft);

  // Recording clock
  useEffect(() => {
    if (mode !== "recording") return;
    const id = window.setInterval(() => setElapsed((e) => (e >= 120 ? e : e + 1)), 1000);
    return () => window.clearInterval(id);
  }, [mode]);

  const startRecording = useCallback(() => {
    setElapsed(0);
    setMode("recording");
  }, []);
  const stopRecording = useCallback(() => {
    setMode("review");
    setHasAnswer(true);
    setFresh(true);
    setTab("yours");
  }, []);
  const getFeedback = useCallback(() => {
    setHasAnswer(true);
    setMode("loading");
    setTab("feedback");
    window.setTimeout(() => {
      setMode(failNext ? "error" : "feedback");
      setFailNext(false);
    }, 1600);
  }, [failNext]);
  const nextQuestion = () => {
    setSegs((s) => {
      const i = s.indexOf("current");
      return s.map((t, j) => (j === i ? "done" : j === i + 1 ? "current" : t));
    });
    setQIndex((q) => Math.min(question.total, q + 1));
    setMode("idle");
    setTab("how");
    setHasAnswer(false);
  };

  // Keyboard: space to record/stop, ⌘↵ for feedback, ⌃` for terminal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest("input, textarea, [contenteditable=true]");
      if (e.ctrlKey && e.key === "`") {
        e.preventDefault();
        setTerminal((v) => !v);
        return;
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && (mode === "review" || mode === "typing")) {
        e.preventDefault();
        getFeedback();
        return;
      }
      if (typing || finish) return;
      if (e.code === "Space") {
        if (mode === "idle" || mode === "error") {
          e.preventDefault();
          startRecording();
        } else if (mode === "recording") {
          e.preventDefault();
          stopRecording();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, finish, getFeedback, startRecording, stopRecording]);

  const words = typed.trim() ? typed.trim().split(/\s+/).length : 0;

  /* ---------------------------- answer bar ---------------------------- */
  let bar: React.ReactNode;
  if (mode === "recording") {
    bar = (
      <>
        <Recorder recording onToggle={stopRecording} elapsed={elapsed} />
        <BarFooter left={<span className="text-[12px] leading-4 text-ink-2">Listening… point at the board as you talk</span>} right={<span className="font-mono">space to stop</span>} />
      </>
    );
  } else if (mode === "review") {
    bar = (
      <>
        <div className="flex items-center gap-2">
          <Btn kind="outline" onClick={startRecording} className="px-[14px] text-[13px]">
            <I.Undo />
            Re-record
          </Btn>
          <Btn kind="primary" onClick={getFeedback} className="grow basis-0 text-[13px]">
            Get feedback
            <span className="hidden font-mono text-[11px] leading-[14px] font-normal text-[var(--c-accent-tint)] xs:inline">⌘↵</span>
          </Btn>
        </div>
        <BarFooter
          left={
            <TextLink onClick={() => setMode("typing")} className="text-[12px] leading-4">
              Type instead
            </TextLink>
          }
          right="Feedback takes about 10 seconds"
        />
      </>
    );
  } else if (mode === "feedback" || mode === "loading") {
    bar = (
      <div className="flex items-center gap-2">
        <Btn kind="outline" disabled={mode === "loading"} onClick={startRecording} className="px-[14px] text-[13px]">
          <I.Undo />
          Try again
        </Btn>
        <Btn kind="primary" disabled={mode === "loading"} onClick={nextQuestion} className="group grow basis-0 text-[13px]">
          Next question
          <I.Arrow className="transition-transform group-hover:translate-x-0.5" />
        </Btn>
      </div>
    );
  } else if (mode === "typing") {
    bar = (
      <>
        <div className="flex h-[150px] shrink-0 flex-col gap-2 rounded-[2px] border border-accent bg-card px-[14px] py-3 transition-shadow focus-within:shadow-[0_0_0_3px_rgb(176_179_252/0.12)]">
          <textarea
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            autoFocus
            aria-label="Type your answer"
            placeholder="Explain your design…"
            data-lenis-prevent
            className="min-h-0 grow basis-0 resize-none bg-transparent text-[13px] leading-5 text-ink placeholder:text-ink-4 focus:outline-none"
          />
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] leading-[14px] text-ink-3 tabular-nums">{words} words</span>
            <Btn kind="primary" disabled={!words} onClick={getFeedback} className="gap-[6px] px-3 text-[12px]">
              Get feedback
              <span className="font-mono text-[10px] leading-3 font-normal text-[var(--c-accent-tint)]">⌘↵</span>
            </Btn>
          </div>
        </div>
        <BarFooter
          left={
            <button onClick={() => setMode("idle")} className="flex items-center gap-[6px] text-[12px] leading-4 text-accent hover:text-accent-hover">
              <I.Mic size={13} color="var(--c-accent)" stem={false} />
              Answer out loud instead
            </button>
          }
          right="Saved as you type"
        />
      </>
    );
  } else {
    bar = (
      <>
        <Recorder recording={false} onToggle={startRecording} elapsed={0} />
        <BarFooter
          left={
            <TextLink onClick={() => setMode("typing")} className="text-[12px] leading-4">
              Type instead
            </TextLink>
          }
          right={<span className="font-mono">space to record</span>}
        />
      </>
    );
  }

  /* ----------------------------- tab body ----------------------------- */
  let body: React.ReactNode;
  if (tab === "how") body = <HowTo />;
  else if (tab === "yours") body = <Yours has={hasAnswer} fresh={fresh} onEdit={() => setMode("typing")} shapes={4} />;
  else if (mode === "loading") body = <FeedbackLoading />;
  else if (mode === "feedback") body = <FeedbackBody />;
  else if (mode === "error")
    body = (
      <FeedbackError
        onRetry={() => {
          setMode("loading");
          window.setTimeout(() => setMode("feedback"), 1400);
        }}
        onMove={nextQuestion}
      />
    );
  else body = <FeedbackEmpty />;

  const segList = segs;

  return (
    <div className={cn("flex h-dvh flex-col overflow-hidden", floating ? "bg-frame" : "bg-window")}>
      <TopBar
        floating={floating}
        theme={!floating}
        right={
          <>
            <div className={cn("flex h-8 items-center gap-[6px] rounded-[2px] px-3", !floating && "border border-line")} aria-label="Time left">
              <I.Clock size={13} color={time < 300 ? "var(--c-warning)" : "var(--c-success)"} />
              <RollingText value={fmtClock(time).padStart(5, "0")} className={cn("font-mono text-[12px] leading-4 whitespace-pre transition-colors", time < 300 ? "text-warning" : "text-ink")} />
            </div>
            <Btn kind="raised" onClick={() => setFinish(true)} className="gap-[6px] px-3 text-[13px]">
              Finish<span className="hidden xs:inline"> interview</span>
            </Btn>
          </>
        }
      />

      <div className={cn("flex min-h-0 grow basis-0", floating && "gap-2 px-2 pb-2")}>
        {/* Question panel */}
        <section
          aria-label="Question"
          className={cn(
            "min-h-0 w-full shrink-0 flex-col lg:flex lg:w-[380px] xl:w-[420px]",
            view === "question" ? "flex" : "hidden",
            floating ? "overflow-hidden rounded-[2px] border border-line-soft bg-window" : "border-line bg-terminal lg:border-r",
          )}
        >
          <div className="flex flex-col gap-[10px] border-b border-line px-4 py-[14px]">
            <div className="flex items-center gap-[10px]">
              <button aria-label="Previous question" onClick={() => setQIndex((q) => Math.max(1, q - 1))} className="flex size-8 items-center justify-center rounded-[4px] border border-line transition-colors hover:border-line-strong hover:bg-raised">
                <I.Chevron dir="left" color="var(--c-ink-2)" sw={2.2} />
              </button>
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={qIndex} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }} className="grow basis-0 text-center text-[13px] leading-4 text-ink">
                  Question {qIndex} of {question.total}
                </motion.span>
              </AnimatePresence>
              <button aria-label="Next question" onClick={() => setQIndex((q) => Math.min(question.total, q + 1))} className="flex size-8 items-center justify-center rounded-[4px] border border-line transition-colors hover:border-line-strong hover:bg-raised">
                <I.Chevron dir="right" color="var(--c-ink-2)" sw={2.2} />
              </button>
            </div>
            <Segments list={segList} />
          </div>

          <div data-lenis-prevent className="flex min-h-0 grow basis-0 flex-col overflow-y-auto">
            <div className="flex flex-col gap-2 px-[18px] pt-4 pb-3">
              <span className="self-start rounded-[2px] border border-line px-2 py-[2px] text-[11px] leading-[14px] text-ink-2">{question.stage}</span>
              <h1 className="text-[17px] leading-5 font-medium text-ink">{question.text}</h1>
              <p className="text-[13px] leading-[19px] text-ink-3">{question.hint}</p>
            </div>
            <PanelTabs value={tab} onChange={setTab} badge={mode === "feedback" && tab !== "feedback"} />
            <div className="px-[18px] py-4">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={`${tab}-${mode === "loading" ? "l" : mode}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
                  {body}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          <div className="flex flex-col gap-[10px] border-t border-line px-4 pt-3 pb-4">{bar}</div>
        </section>

        {/* Board area */}
        <section
          aria-label="Whiteboard"
          className={cn(
            "min-h-0 min-w-0 grow basis-0 flex-col lg:flex",
            view === "board" ? "flex" : "hidden",
            floating && "overflow-hidden rounded-[2px] border border-line-soft bg-window",
          )}
        >
          {!floating && (
            <div className="flex h-11 shrink-0 items-center gap-1 overflow-x-auto border-b border-line bg-terminal px-3 no-scrollbar">
              {stages.map((s) => {
                const cur = "current" in s;
                const done = "done" in s;
                return (
                  <button key={s.name} className={cn("flex h-[30px] shrink-0 items-center gap-[6px] rounded-[2px] px-[10px] transition-colors", cur ? "bg-raised" : "hover:bg-card")}>
                    {done && <I.Check size={12} sw={2.8} />}
                    {cur && <span className="font-mono text-[11px] leading-[14px] text-accent">{s.current}</span>}
                    <span className={cn("text-[12px] leading-4 whitespace-nowrap", cur ? "text-ink" : "text-ink-3")}>{s.name}</span>
                  </button>
                );
              })}
              <span className="grow basis-0" />
              <span className="hidden shrink-0 pl-3 text-[11px] leading-[14px] text-ink-3 xl:inline">The board is shared across all questions</span>
            </div>
          )}
          <Whiteboard floating={floating} terminalButton={!terminal} onTerminal={() => setTerminal(true)} dimmed={false} />
          <AnimatePresence>{terminal && <TerminalDrawer onClose={() => setTerminal(false)} />}</AnimatePresence>
        </section>
      </div>

      {/* Mobile: Question · Board */}
      <nav className="flex h-14 shrink-0 items-center justify-center border-t border-line bg-terminal px-4 pb-[env(safe-area-inset-bottom)] lg:hidden" aria-label="Workspace view">
        <MobileSwitch value={view} onChange={setView} feedback={mode === "feedback"} />
      </nav>

      <AnimatePresence>
        {finish && (
          <FinishDialog
            timeLeft={fmtClock(time)}
            onClose={() => setFinish(false)}
            onFinish={() => router.push(href("processing"))}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function MobileSwitch({ value, onChange, feedback }: { value: "question" | "board"; onChange: (v: "question" | "board") => void; feedback: boolean }) {
  const id = useId();
  return (
    <div role="tablist" className="flex w-full max-w-[360px] gap-0.5 rounded-[4px] border border-line bg-card p-0.5">
      {(["question", "board"] as const).map((v) => {
        const on = v === value;
        return (
          <button key={v} role="tab" aria-selected={on} onClick={() => onChange(v)} className={cn("relative flex h-9 grow basis-0 items-center justify-center gap-1.5 rounded-[3px] text-[13px] transition-colors", on ? "text-ink" : "text-ink-3")}>
            {on && <motion.span layoutId={`mob-${id}`} className="absolute inset-0 rounded-[3px] bg-pill" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <span className="relative">{v === "question" ? "Question" : "Board"}</span>
            {v === "question" && feedback && !on && <span className="relative size-1.5 rounded-full bg-accent" />}
          </button>
        );
      })}
    </div>
  );
}
