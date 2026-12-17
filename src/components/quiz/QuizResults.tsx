"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { CountUp } from "@/components/motion";
import { quizRewards, type Quiz } from "@/data/quiz";
import { cn } from "@/lib/cn";
import { isCorrect, resultCopy, score, weakTopics, type Answer } from "./engine";
import { DrawCheck, EASE, Eyebrow, TerminalIcon, VideoIcon } from "./parts";

const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };

function ResultBars({ answers }: { answers: (Answer | undefined)[] }) {
  return (
    <div className="flex gap-[6px]" aria-hidden>
      {answers.map((a, i) => (
        <div key={i} className="h-[6px] grow basis-0 overflow-hidden rounded-[3px] bg-line">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 0.5, ease: EASE, delay: 0.35 + i * 0.06 }}
            className={cn("h-full origin-left rounded-[inherit]", isCorrect(a) ? "bg-success" : a ? "bg-danger" : "bg-line-strong")}
          />
        </div>
      ))}
    </div>
  );
}

function Stat({ big, small }: { big: React.ReactNode; small: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 bg-card px-[18px] py-4 transition-colors duration-200 hover:bg-raised">
      <div className="text-[18px] leading-[22px] text-ink">{big}</div>
      <div className="text-[12px] leading-4 text-ink-3">{small}</div>
    </div>
  );
}

const btnPrimary =
  "group flex h-8 items-center gap-2 rounded-[4px] bg-accent px-[14px] text-[14px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow] hover:bg-accent-hover btn-sheen";
const btnSecondary = "flex h-8 items-center rounded-[4px] border border-line px-[14px] text-[14px] leading-[18px] text-ink transition-colors hover:border-line-strong hover:bg-raised";

export function QuizResults({ quiz, answers, onReview, onRetake }: { quiz: Quiz; answers: (Answer | undefined)[]; onReview: () => void; onRetake: () => void }) {
  const s = score(answers);
  const total = quiz.questions.length;
  const passed = s >= quiz.passMark;
  const weak = weakTopics(quiz, answers).slice(0, 3);

  return (
    <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08 } } }} className="flex w-full max-w-[560px] flex-col gap-8">
      <div className="flex flex-col gap-3">
        <motion.div variants={item}>
          {passed ? (
            <div className="flex items-center gap-2 text-success">
              <DrawCheck size={14} delay={0.2} />
              <Eyebrow className="text-success">Quiz passed</Eyebrow>
            </div>
          ) : (
            <Eyebrow className="text-warning">Not passed yet · Need {quiz.passMark}</Eyebrow>
          )}
        </motion.div>
        <motion.div variants={item} className="flex items-baseline gap-3">
          <div className="text-[64px] leading-[64px] tracking-[-0.04em] text-ink sm:text-[72px] sm:leading-[72px]">
            <CountUp value={s} duration={0.9} />
          </div>
          <div className="text-[28px] leading-[34px] text-ink-4">/ {total}</div>
        </motion.div>
        <motion.p variants={item} className="text-[15px] leading-5 text-ink-3">
          {resultCopy(quiz, answers)}
        </motion.p>
      </div>

      <motion.div variants={item} className="flex flex-col gap-[10px]">
        <ResultBars answers={answers} />
        {passed && (
          <div className="flex justify-between font-mono text-[11px] leading-[14px] text-ink-4">
            <span>Q1</span>
            <span>Q{total}</span>
          </div>
        )}
      </motion.div>

      {passed ? (
        <motion.div variants={item} className="grid grid-cols-1 gap-px overflow-hidden rounded-[2px] border border-line bg-line min-[420px]:grid-cols-3">
          <Stat big={<CountUp value={quiz.coins} prefix="+" suffix=" coins" />} small={<CountUp value={quizRewards.coinsBefore + quiz.coins} suffix=" total" duration={1.6} />} />
          <Stat big={<CountUp value={quizRewards.streakDays} suffix=" day streak" />} small="kept for today" />
          <Stat big={`${quiz.moduleProgress.done} of ${quiz.moduleProgress.total}`} small="module items done" />
        </motion.div>
      ) : (
        weak.length > 0 && (
          <motion.div variants={item} className="flex flex-col overflow-hidden rounded-[2px] border border-line bg-card">
            <div className="border-b border-line px-[18px] py-[14px]">
              <Eyebrow>Worth a second look</Eyebrow>
            </div>
            <motion.ul initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.08, delayChildren: 0.6 } } }}>
              {weak.map((t, i) => (
                <motion.li key={t.label} variants={{ hidden: { opacity: 0, x: -8 }, show: { opacity: 1, x: 0, transition: { duration: 0.4, ease: EASE } } }}>
                  <Link
                    href={t.href}
                    className={cn("group flex items-center gap-3 px-[18px] py-[14px] transition-colors duration-200 hover:bg-raised", i < weak.length - 1 && "border-b border-line")}
                  >
                    {t.kind === "lab" ? <TerminalIcon size={15} className="text-ink-2" /> : <VideoIcon size={15} className="text-ink-2" />}
                    <span className="flex min-w-0 grow basis-0 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-3">
                      <span className="grow text-[14px] leading-[18px] text-ink">{t.label}</span>
                      <span className="text-[12px] leading-4 text-ink-3">{t.ref}</span>
                    </span>
                    <span className="shrink-0 text-[12px] leading-4 text-accent group-hover:text-accent-hover">
                      {t.kind === "lab" ? "Open" : "Watch"} <span className="inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
                    </span>
                  </Link>
                </motion.li>
              ))}
            </motion.ul>
          </motion.div>
        )
      )}

      <motion.div variants={item} className="flex flex-wrap items-center gap-3">
        {passed ? (
          <motion.span whileTap={{ scale: 0.97 }} className="inline-flex">
            <Link href={quiz.next.href} className={btnPrimary}>
              Next: {quiz.next.label}
              <span className="transition-transform group-hover:translate-x-0.5" aria-hidden>
                →
              </span>
            </Link>
          </motion.span>
        ) : (
          <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={onRetake} className={btnPrimary}>
            Retake quiz
          </motion.button>
        )}
        <motion.button type="button" whileTap={{ scale: 0.97 }} onClick={onReview} className={btnSecondary}>
          Review answers
        </motion.button>
        {!passed && <span className="text-[12px] leading-4 text-ink-4">New questions each time. Best score counts.</span>}
      </motion.div>
    </motion.div>
  );
}
