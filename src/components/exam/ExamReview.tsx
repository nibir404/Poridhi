"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { exam, reviewFiles, reviewSteps, singleChecks, type ReviewBlock } from "@/data/exam";
import { CheckMark, EASE, Rich, useGoState } from "./parts";

type Entry = { key: string; name: string; count: string; tone: "warning" | "success" | "dim"; blocks: ReviewBlock[] };

export function ExamReview({ multi = false }: { multi?: boolean }) {
  const go = useGoState();
  const entries: Entry[] = multi
    ? reviewSteps.map((s) => ({ key: s.key, name: s.name, count: s.count, tone: "warning", blocks: s.blocks }))
    : reviewFiles;
  const [active, setActive] = useState(entries[0].key);
  const [hover, setHover] = useState<string | null>(null);
  const entry = entries.find((e) => e.key === active) ?? entries[0];
  const title = multi ? `${exam.title} · ${reviewSteps.find((s) => s.key === active)?.short}` : `${exam.title} · your submission`;
  const score = multi
    ? [
        { l: "Accounts", v: "33/35" },
        { l: "Sudo rules", v: "26/30" },
        { l: "Clean-up", v: "9/20", warn: true },
      ]
    : [
        { l: "Machine checks", v: "57/60" },
        { l: "Code quality", v: "18/25" },
        { l: "Reflection", v: "11/15" },
      ];

  // Map line number -> comment id for hover linking
  const lineComment: Record<number, string> = {};
  entry.blocks.forEach((b) => b.type === "comment" && b.lines.forEach((n) => (lineComment[n] = b.id)));
  const comments = entry.blocks.filter((b) => b.type === "comment").length;

  return (
    <div className="-mx-4 -mt-6 -mb-24 flex flex-col sm:-mx-6 md:-mx-8 md:-mt-9 lg:-mb-10 lg:h-[calc(100dvh-80px)]">
      {/* Header */}
      <div className="flex min-h-14 shrink-0 flex-wrap items-center gap-x-[14px] gap-y-2 border-b border-line px-4 py-3 sm:px-6">
        <button onClick={() => go(multi ? "result" : "passed")} aria-label="Back to result" className="flex size-7 items-center justify-center rounded-[4px] text-accent transition-colors hover:bg-raised">
          <ArrowLeft className="size-3.5" strokeWidth={2} />
        </button>
        <AnimatePresence mode="wait">
          <motion.h1 key={title} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }} className="text-[15px] leading-[18px] font-medium text-ink">
            {title}
          </motion.h1>
        </AnimatePresence>
        <span className="rounded-[2px] bg-success/15 px-2 py-[2px] font-mono text-[11px] leading-[14px] text-success">{multi ? "79" : "86"} / 100 · PASSED</span>
        <div className="flex-1" />
        <span className="text-[12px] leading-4 text-ink-3 max-md:hidden">Read-only · 3 comments from the AI reviewer</span>
        <Button variant="secondary" href={multi ? "/exam/users-and-groups/multi?state=step-1" : "/exam/users-and-groups?state=build"} className="text-ink max-sm:hidden">
          Open in Puku editor
        </Button>
      </div>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="flex shrink-0 flex-col gap-[6px] border-line bg-terminal px-3 py-3 max-lg:border-b lg:w-[280px] lg:border-r lg:py-4">
          <span className="px-2 pb-1 text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-3 max-lg:hidden">{multi ? "STEPS" : "FILES"}</span>
          <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col lg:gap-[6px]">
            {entries.map((e) => {
              const on = e.key === active;
              return (
                <button key={e.key} onClick={() => setActive(e.key)} className={cn("relative flex h-[30px] shrink-0 items-center gap-2 rounded-[2px] px-2 text-left transition-colors", on ? "text-ink" : "text-ink hover:bg-raised/60")}>
                  {on && <motion.span layoutId="review-file" className="absolute inset-0 rounded-[2px] bg-raised" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                  <span className="relative flex-1 text-[13px] leading-4 whitespace-nowrap">{e.name}</span>
                  <span className={cn("relative font-mono text-[11px] leading-[14px]", e.tone === "warning" ? "text-warning" : e.tone === "success" ? "text-success" : "text-ink-3")}>{e.count}</span>
                </button>
              );
            })}
          </nav>
          <div className="my-[10px] h-px bg-line max-lg:hidden" />
          <span className="px-2 pb-1 text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-3 max-lg:hidden">SCORE</span>
          {score.map((s) => (
            <div key={s.l} className="flex px-2 py-1 max-lg:hidden">
              <span className="flex-1 text-[13px] leading-4 text-ink-2">{s.l}</span>
              <span className={cn("font-mono text-[12px] leading-4", s.warn ? "text-warning" : "text-ink")}>{s.v}</span>
            </div>
          ))}
          <div className="flex-1" />
          <div className="flex flex-col gap-2 rounded-[2px] border border-line p-3 max-lg:hidden">
            <span className="text-[12px] leading-[18px] text-ink-2">Think a comment is wrong?</span>
            <Link href="/app/help" className="w-fit text-[12px] leading-4 text-accent underline-offset-4 hover:underline">
              Ask for a human review
            </Link>
          </div>
        </aside>

        {/* Code with pinned comments */}
        <div data-lenis-prevent className="min-w-0 flex-1 overflow-auto bg-window py-4">
          <AnimatePresence mode="wait">
            <motion.div key={entry.key} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.22, ease: EASE }}>
              {entry.key === "checks" ? (
                <div className="flex flex-col gap-1 px-4 sm:px-6">
                  {[...singleChecks.map((c) => c.name), "Hidden · sudo scope", "Hidden · bob has a shell", "Hidden · skel not clobbered", "Hidden · runs without TTY"].map((n, i) => (
                    <div key={n} className="flex items-center gap-3 rounded-[2px] px-2 py-2 hover:bg-raised/50">
                      <CheckMark className="size-3.5" delay={i * 0.05} />
                      <span className="text-[13px] text-ink-2">{n}</span>
                    </div>
                  ))}
                </div>
              ) : (
                entry.blocks.map((b, i) =>
                  b.type === "code" ? (
                    <div key={i} className="font-mono text-[12.5px] leading-[22px] whitespace-pre text-ink-2">
                      {b.lines.map((l) => {
                        const cid = lineComment[l.n];
                        const lit = cid && hover === cid;
                        return (
                          <div
                            key={l.n}
                            onMouseEnter={() => cid && setHover(cid)}
                            onMouseLeave={() => cid && setHover(null)}
                            className={cn("flex px-4 sm:px-6 transition-colors duration-200", cid && "cursor-default", lit ? "bg-accent/10" : cid && "hover:bg-raised/60")}
                          >
                            <span className={cn("w-7 shrink-0 select-none transition-colors", lit ? "text-accent" : "text-ink-4")}>{l.n}</span>
                            <span>{l.text}</span>
                            {cid && <span className={cn("ml-3 self-center rounded-full transition-all", lit ? "size-1.5 bg-accent" : "size-1 bg-warning/70")} />}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <motion.div
                      key={b.id}
                      initial={{ opacity: 0, x: -6 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.1 + i * 0.04, duration: 0.3 }}
                      onMouseEnter={() => setHover(b.id)}
                      onMouseLeave={() => setHover(null)}
                      className={cn(
                        "my-[6px] mr-4 ml-4 flex gap-[10px] rounded-[2px] border bg-card px-[14px] py-3 transition-colors duration-200 sm:mr-5 sm:ml-[56px]",
                        hover === b.id ? "border-accent/60" : "border-line",
                      )}
                    >
                      <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-on-accent text-[10px] leading-3 text-accent">AI</span>
                      <div className="flex min-w-0 flex-col gap-[6px]">
                        <span className={cn("text-[12px] leading-4 font-medium", b.tone === "success" ? "text-success" : "text-warning")}>{b.label}</span>
                        <span className="text-[13px] leading-[19px] text-ink-2">
                          <Rich text={b.text} />
                        </span>
                        {b.snippet && (
                          <div className="overflow-x-auto rounded-[2px] bg-window px-[10px] py-2 font-mono text-[12px] leading-[18px] whitespace-pre text-success no-scrollbar">{b.snippet}</div>
                        )}
                        <span className="font-mono text-[10px] text-ink-4">line {b.lines.join("–")}</span>
                      </div>
                    </motion.div>
                  ),
                )
              )}
              {entry.key !== "checks" && comments === 0 && <p className="px-6 text-[13px] text-ink-3">No comments on this file.</p>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
