"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { cn } from "@/lib/cn";
import { answerList, fmtClock, stageTotals, type AnswerAttempt } from "@/data/interview";
import { Btn, I, Kicker, TextLink, useStateHref } from "./parts";

/** Audio replay pill with play/pause and a scrubbable track (no real audio). */
function AudioRow({ duration, attempt }: { duration: number; attempt: number }) {
  const [t, setT] = useState(duration * 0.3);
  const [playing, setPlaying] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => setT((v) => (v + 0.25 >= duration ? (setPlaying(false), duration) : v + 0.25)), 250);
    return () => window.clearInterval(id);
  }, [playing, duration]);

  const seek = (clientX: number) => {
    const r = track.current!.getBoundingClientRect();
    setT(Math.max(0, Math.min(1, (clientX - r.left) / r.width)) * duration);
  };

  return (
    <div className="flex h-9 max-w-full items-center gap-[10px] self-start rounded-[18px] border border-line bg-card px-3">
      <motion.button
        whileTap={{ scale: 0.85 }}
        onClick={() => {
          if (t >= duration) setT(0);
          setPlaying((p) => !p);
        }}
        aria-label={playing ? "Pause" : "Play answer"}
        className="flex size-5 shrink-0 items-center justify-center"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={playing ? "p" : "s"} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ duration: 0.12 }} className="flex">
            {playing ? <I.Pause /> : <I.Play />}
          </motion.span>
        </AnimatePresence>
      </motion.button>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label="Seek"
        aria-valuemin={0}
        aria-valuemax={duration}
        aria-valuenow={Math.round(t)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") setT((v) => Math.min(duration, v + 5));
          if (e.key === "ArrowLeft") setT((v) => Math.max(0, v - 5));
        }}
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          seek(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && seek(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        className="group relative flex h-4 w-[100px] shrink cursor-pointer items-center xs:w-[160px]"
      >
        <div className="flex h-[3px] w-full rounded-[2px] bg-line">
          <div className="h-[3px] rounded-[2px] bg-accent" style={{ width: `${(t / duration) * 100}%` }} />
        </div>
        <span className="absolute size-2.5 -translate-x-1/2 scale-0 rounded-full bg-accent transition-transform group-hover:scale-100" style={{ left: `${(t / duration) * 100}%` }} />
      </div>
      <span className="font-mono text-[11px] leading-[14px] whitespace-nowrap text-ink-3 tabular-nums">
        {playing || t > duration * 0.3 + 0.1 ? `${fmtClock(t)} / ${fmtClock(duration)}` : fmtClock(duration)} · attempt {attempt}
      </span>
    </div>
  );
}

function Bubble({ who }: { who: "AI" | "You" }) {
  return <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-[14px] text-[10px] leading-3", who === "AI" ? "bg-on-accent text-accent" : "bg-[var(--c-line)] text-ink-2")}>{who}</span>;
}

function Attempt({ a, first }: { a: AnswerAttempt; first: boolean }) {
  return (
    <>
      {!first && <div className="h-px shrink-0 bg-line" />}
      <div className="flex flex-wrap items-center gap-x-[10px] gap-y-1">
        <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-accent">{a.label}</span>
        <span className={cn("font-mono text-[11px] leading-[14px] whitespace-pre", a.scoreTone === "success" ? "text-success" : "text-warning")}>{a.score}</span>
      </div>
      <div className="flex gap-3">
        <Bubble who="AI" />
        <p className="text-[15px] leading-[23px] text-ink">{a.prompt}</p>
      </div>
      {a.audio && (
        <div className="flex gap-3">
          <Bubble who="You" />
          <div className="flex min-w-0 grow basis-0 flex-col gap-[10px]">
            <AudioRow duration={a.audio.duration} attempt={a.audio.attempt} />
            {a.answer && <p className="text-[15px] leading-6 text-ink-2">{a.answer}</p>}
          </div>
        </div>
      )}
      <div className="flex rounded-[2px] border border-line bg-card px-[14px] py-3 sm:ml-10">
        <div className="flex flex-col gap-1">
          <span className={cn("text-[12px] leading-4 font-medium", a.note.tone === "success" ? "text-success" : "text-warning")}>{a.note.title}</span>
          <span className="text-[13px] leading-[19px] text-ink-2">{a.note.text}</span>
        </div>
      </div>
    </>
  );
}

/** I15 · Your answers + board. Full-bleed inside the app window. */
export function Answers() {
  const href = useStateHref();
  const toast = useToast();
  const askReview = () => {
    setReview(true);
    toast.success("Human review requested", { description: "A reviewer replies within 2 days." });
  };
  const [active, setActive] = useState(answerList[0].id);
  const [review, setReview] = useState(false);
  const q = answerList.find((a) => a.id === active)!;

  return (
    <div className="-mx-4 -mt-6 -mb-24 flex flex-col sm:-mx-6 md:-mx-8 md:-mt-9 lg:-mb-10 lg:h-[calc(100dvh-80px)]">
      <header className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-[14px] gap-y-2 border-b border-line px-4 py-3 sm:px-6">
        <Link href={href("passed")} aria-label="Back to result" className="flex size-6 items-center justify-center rounded-[2px] transition-colors hover:bg-raised">
          <I.Back />
        </Link>
        <h1 className="text-[15px] leading-[18px] font-medium text-ink">AI interview · your answers</h1>
        <span className="rounded-[2px] bg-[color-mix(in_srgb,_var(--c-success)_14%,_transparent)] px-2 py-[2px] font-mono text-[11px] leading-[14px] whitespace-pre text-success">78 / 100 · PASSED</span>
        <span className="hidden grow basis-0 sm:block" />
        <span className="hidden text-[12px] leading-4 text-ink-3 md:inline">15 answers · board saved</span>
        <Btn
          kind="outline"
          className="ml-auto px-3 text-[13px] sm:ml-0"
          onClick={() => void toast.promise(new Promise((r) => setTimeout(r, 900)), { loading: "Preparing transcript…", success: "Transcript downloaded", error: "Couldn't prepare the transcript" })}
        >
          Download transcript
        </Btn>
      </header>

      <div className="flex min-h-0 grow basis-0 flex-col lg:flex-row">
        {/* Sidebar (desktop) / chip row (mobile) */}
        <aside className="flex shrink-0 flex-col gap-[6px] border-line bg-terminal px-3 py-3 lg:w-[280px] lg:border-r lg:py-4">
          <div className="hidden px-2 pb-1 lg:block">
            <Kicker>{q.stage}</Kicker>
          </div>
          <div className="no-scrollbar -mx-3 flex gap-[6px] overflow-x-auto px-3 lg:mx-0 lg:flex-col lg:px-0">
            {answerList.map((a) => {
              const on = a.id === active;
              return (
                <button key={a.id} onClick={() => setActive(a.id)} className={cn("relative flex h-[30px] shrink-0 items-center gap-2 rounded-[2px] px-2 text-left transition-colors", on ? "" : "hover:bg-card")}>
                  {on && <motion.span layoutId="answer-pill" className="absolute inset-0 rounded-[2px] bg-raised" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                  <span className="relative grow basis-0 text-[13px] leading-4 whitespace-nowrap text-ink">{a.name}</span>
                  <span className="relative font-mono text-[11px] leading-[14px] text-ink-2">{a.score}</span>
                </button>
              );
            })}
          </div>
          <div className="hidden lg:contents">
            <div className="my-[10px] h-px shrink-0 bg-line" />
            <div className="px-2 pb-1">
              <Kicker>BY STAGE</Kicker>
            </div>
            {stageTotals.map((s) => (
              <div key={s.name} className="flex px-2 py-1">
                <span className="grow basis-0 text-[13px] leading-4 text-ink-2">{s.name}</span>
                <span className="font-mono text-[12px] leading-4 text-ink">{s.score}</span>
              </div>
            ))}
            <div className="grow basis-0" />
            <HumanReview done={review} onAsk={askReview} />
          </div>
        </aside>

        <main data-lenis-prevent className="flex min-w-0 grow basis-0 flex-col gap-[18px] overflow-y-auto bg-window px-4 py-6 sm:px-10">
          <AnimatePresence mode="wait">
            <motion.div key={q.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }} className="flex flex-col gap-[18px]">
              {q.attempts.map((a, i) => (
                <Attempt key={a.label} a={a} first={i === 0} />
              ))}
            </motion.div>
          </AnimatePresence>
          <div className="mt-4 lg:hidden">
            <HumanReview done={review} onAsk={askReview} />
          </div>
        </main>
      </div>
    </div>
  );
}

function HumanReview({ done, onAsk }: { done: boolean; onAsk: () => void }) {
  return (
    <div className="flex flex-col gap-2 rounded-[2px] border border-line p-3">
      <span className="text-[12px] leading-[18px] text-ink-2">{done ? "Request sent. A reviewer replies within 2 days." : "Think a note is wrong?"}</span>
      {done ? (
        <span className="flex items-center gap-1.5 text-[12px] leading-4 text-success">
          <I.Check size={12} /> Human review requested
        </span>
      ) : (
        <TextLink onClick={onAsk} className="w-fit text-[12px] leading-4">
          Ask for a human review
        </TextLink>
      )}
    </div>
  );
}
