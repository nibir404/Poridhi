"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import type { QuizQuestion } from "@/data/quiz";
import { DrawCheck, DrawX, EASE, Rich, TerminalIcon } from "./parts";

/** Explanation card under the options after "Check answer". Expands in. */
export function QuizFeedback({ question, correct, meta }: { question: QuizQuestion; correct: boolean; meta: string }) {
  return (
    <motion.div
      initial={{ height: 0, opacity: 0 }}
      animate={{ height: "auto", opacity: 1 }}
      exit={{ height: 0, opacity: 0 }}
      transition={{ duration: 0.45, ease: EASE }}
      className="overflow-hidden"
      role="status"
      aria-live="polite"
    >
      <motion.div
        initial={{ y: 10 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.45, ease: EASE }}
        className="flex flex-col gap-3 rounded-[2px] border border-line bg-card px-4 py-4 sm:px-[22px] sm:py-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
          <div className="flex items-center gap-[10px]">
            <motion.div
              initial={{ scale: 0.5 }}
              animate={{ scale: [0.5, 1.15, 1] }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className={correct ? "flex size-5 shrink-0 items-center justify-center rounded-full bg-success-tint text-success" : "flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--c-danger-tint)] text-danger"}
            >
              {correct ? <DrawCheck size={12} strokeWidth={3} delay={0.1} /> : <DrawX size={12} strokeWidth={3} delay={0.1} />}
            </motion.div>
            <div className="text-[15px] leading-[18px] font-medium text-ink">{correct ? "Correct" : "Not quite"}</div>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: correct && /in a row/.test(meta) ? [0.9, 1.12, 1] : 1 }}
            transition={{ duration: 0.4, delay: 0.2, ease: "easeOut" }}
            className="origin-right font-mono text-[11px] leading-[14px] text-ink-3"
          >
            {meta}
          </motion.div>
        </div>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.3 }}
          className="text-[14px] leading-[22px] text-ink-2"
        >
          <Rich text={correct ? question.explainRight : question.explainWrong} />
        </motion.p>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.25, duration: 0.3 }}
          className="flex flex-wrap items-center gap-x-4 gap-y-2"
        >
          <div className="flex min-w-0 items-center gap-2">
            <TerminalIcon size={13} className="text-success" />
            <div className="text-[12px] leading-4 text-ink-3">
              From {question.source.lab} · {question.source.title}
            </div>
          </div>
          {!correct && (
            <Link href={question.topic.href} className="group text-[12px] leading-4 text-accent hover:text-accent-hover">
              Open lab step <span className="inline-block transition-transform group-hover:translate-x-0.5">→</span>
            </Link>
          )}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
