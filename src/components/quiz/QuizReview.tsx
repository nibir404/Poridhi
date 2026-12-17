"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronDown, Minus, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Quiz } from "@/data/quiz";
import { cn } from "@/lib/cn";
import { isCorrect, score, type Answer } from "./engine";
import { DrawCheck, EASE, Eyebrow, Rich } from "./parts";

type Filter = "all" | "missed";

function StatusIcon({ a }: { a: Answer | undefined }) {
  if (isCorrect(a)) return <DrawCheck size={14} className="text-success" />;
  if (!a || "skipped" in a) return <Minus className="size-3.5 shrink-0 text-ink-4" strokeWidth={2.5} aria-label="Skipped" />;
  return <X className="size-3.5 shrink-0 text-danger" strokeWidth={2.5} aria-label="Wrong" />;
}

export function QuizReview({ quiz, answers }: { quiz: Quiz; answers: (Answer | undefined)[] }) {
  const total = quiz.questions.length;
  const s = score(answers);
  const missedCount = total - s;
  const [filter, setFilter] = useState<Filter>(missedCount > 0 ? "missed" : "all");
  const rows = quiz.questions.map((q, i) => ({ q, i, a: answers[i] })).filter((r) => filter === "all" || !isCorrect(r.a));
  const [open, setOpen] = useState<string[]>(() => (rows[0] ? [rows[0].q.id] : []));
  const toggle = (id: string) => setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id]));

  const options: { value: Filter; label: string }[] = [
    { value: "all", label: `All ${total}` },
    { value: "missed", label: `Missed ${missedCount}` },
  ];

  return (
    <div className="flex w-full max-w-[720px] flex-col gap-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EASE }} className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-[6px]">
          <Eyebrow>
            Review · {s} / {total}
          </Eyebrow>
          <h1 className="text-[22px] leading-6 tracking-[-0.015em] text-ink sm:text-[26px]">Your answers</h1>
        </div>
        <div role="tablist" aria-label="Filter answers" className="flex rounded-[2px] border border-line p-[2px]">
          {options.map((o) => {
            const active = o.value === filter;
            return (
              <button
                key={o.value}
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(o.value)}
                className={cn("relative rounded-[2px] px-3 py-[6px] text-[12px] leading-4 transition-colors", active ? "text-ink" : "text-ink-3 hover:text-ink-2")}
              >
                {active && <motion.span layoutId="quiz-review-filter" className="absolute inset-0 rounded-[2px] bg-raised" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                <span className="relative z-10">{o.label}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      <div className="flex flex-col overflow-hidden rounded-[2px] border border-line bg-card">
        {rows.length === 0 && <div className="px-5 py-8 text-center text-[13px] text-ink-3">Nothing missed. Every answer was right.</div>}
        <motion.ul key={filter} initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.05 } } }}>
          {rows.map(({ q, i, a }, ri) => {
            const isOpen = open.includes(q.id);
            const right = isCorrect(a);
            const picked = a && "picked" in a ? a.picked.map((p) => q.options[p].text).join(", ") : "Skipped";
            const answer = q.answer.map((p) => q.options[p].text).join(", ");
            const mono = q.options[q.answer[0]].mono;
            return (
              <motion.li
                key={q.id}
                variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: EASE } } }}
                className={cn(ri < rows.length - 1 && "border-b border-line")}
              >
                <button
                  type="button"
                  onClick={() => toggle(q.id)}
                  aria-expanded={isOpen}
                  className={cn("group flex w-full items-center gap-3 px-4 text-left transition-colors hover:bg-raised sm:px-5", isOpen ? "pt-[18px] pb-[14px]" : "py-4")}
                >
                  <StatusIcon a={a} />
                  <span className="shrink-0 font-mono text-[12px] leading-4 text-ink-4">Q{i + 1}</span>
                  <span className={cn("min-w-0 grow basis-0 text-[14px] leading-[18px] transition-colors", isOpen ? "text-ink" : "truncate text-ink-2 group-hover:text-ink")}>{q.short}</span>
                  <motion.span animate={{ rotate: isOpen ? 180 : 0 }} transition={{ duration: 0.25, ease: EASE }} className="shrink-0">
                    <ChevronDown className="size-3.5 text-ink-3" strokeWidth={2} />
                  </motion.span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: EASE }} className="overflow-hidden">
                      <div className="flex flex-col gap-2 pr-4 pb-[18px] pl-[42px] sm:pr-5 sm:pl-[46px]">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-[10px]">
                          <div className="w-[92px] shrink-0 text-[12px] leading-4 text-ink-3">You picked</div>
                          <div className={cn("text-[13px] leading-4", mono ? "font-mono" : "font-sans", right ? "text-success" : a && "picked" in a ? "text-danger" : "text-ink-4")}>{picked}</div>
                        </div>
                        {!right && (
                          <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-[10px]">
                            <div className="w-[92px] shrink-0 text-[12px] leading-4 text-ink-3">Right answer</div>
                            <div className={cn("text-[13px] leading-4 text-success", mono ? "font-mono" : "font-sans")}>{answer}</div>
                          </div>
                        )}
                        <p className="text-[13px] leading-5 text-ink-2">
                          <Rich text={right ? q.explainRight : q.explainWrong} />
                        </p>
                        <Link href={q.topic.href} className="group/link w-fit text-[12px] leading-4 text-accent hover:text-accent-hover">
                          {q.topic.ref} <span className="inline-block transition-transform group-hover/link:translate-x-0.5">→</span>
                        </Link>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.li>
            );
          })}
        </motion.ul>
      </div>
    </div>
  );
}
