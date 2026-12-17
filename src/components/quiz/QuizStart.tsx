"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import type { Quiz } from "@/data/quiz";
import { EASE, Eyebrow, ListChecksIcon } from "./parts";

const item = { hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE } } };

export function QuizStart({ quiz, onStart }: { quiz: Quiz; onStart: () => void }) {
  const facts = [
    { big: `${quiz.passMark} / ${quiz.questions.length}`, small: "to pass" },
    { big: "No timer", small: "take your time" },
    { big: "Retake", small: "best score counts" },
    { big: `+${quiz.coins}`, small: "coins on pass" },
  ];
  return (
    <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.07 } } }} className="flex w-full max-w-[560px] flex-col gap-8">
      <div className="flex flex-col gap-[18px]">
        <motion.div
          variants={{ hidden: { opacity: 0, scale: 0.8, rotate: -8 }, show: { opacity: 1, scale: 1, rotate: 0, transition: { type: "spring", stiffness: 260, damping: 18 } } }}
          className="flex size-12 shrink-0 items-center justify-center rounded-[2px] border border-line text-ink-2"
        >
          <ListChecksIcon size={22} />
        </motion.div>
        <motion.div variants={item} className="flex flex-col gap-2">
          <Eyebrow>{quiz.eyebrow}</Eyebrow>
          <h1 className="text-[28px] leading-[34px] tracking-[-0.02em] text-ink sm:text-[34px] sm:leading-[40px]">{quiz.title}</h1>
          <p className="text-[15px] leading-5 text-ink-3">{quiz.blurb}</p>
        </motion.div>
      </div>

      <motion.dl variants={item} className="grid grid-cols-2 gap-px overflow-hidden rounded-[2px] border border-line bg-line sm:grid-cols-4">
        {facts.map((f) => (
          <div key={f.small} className="flex flex-col gap-1 bg-card px-[18px] py-4 transition-colors duration-200 hover:bg-raised">
            <dt className="order-2 text-[12px] leading-4 text-ink-3">{f.small}</dt>
            <dd className="order-1 text-[18px] leading-[22px] text-ink">{f.big}</dd>
          </div>
        ))}
      </motion.dl>

      <motion.div variants={item} className="flex flex-wrap items-center gap-3">
        <motion.button
          type="button"
          onClick={onStart}
          whileTap={{ scale: 0.97 }}
          className="group flex h-8 items-center gap-2 rounded-[4px] bg-accent px-[14px] text-[14px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow] hover:bg-accent-hover btn-sheen"
        >
          Start quiz
          <span className="font-mono text-[11px] leading-[14px] opacity-60 transition-transform group-hover:translate-x-0.5" aria-hidden>
            ↵
          </span>
        </motion.button>
        <motion.span whileTap={{ scale: 0.97 }} className="inline-flex">
          <Link href={quiz.moduleHref} className="flex h-8 items-center rounded-[4px] border border-line px-[14px] text-[14px] leading-[18px] text-ink transition-colors hover:border-line-strong hover:bg-raised">
            Back to module
          </Link>
        </motion.span>
      </motion.div>

      <motion.p variants={item} className="text-[12px] leading-4 text-ink-4">
        You get feedback after every question. Missed ones come back at the end.
      </motion.p>
    </motion.div>
  );
}
