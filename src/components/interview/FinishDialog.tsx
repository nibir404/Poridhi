"use client";

import { motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { finishSummary } from "@/data/interview";
import { Btn, I } from "./parts";

/** I11 · Finish interview dialog. */
export function FinishDialog({ timeLeft, onClose, onFinish }: { timeLeft: string; onClose: () => void; onFinish: () => void }) {
  const primary = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    primary.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--c-overlay)] p-4 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="finish-title"
        initial={{ opacity: 0, y: 12, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 8, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 420, damping: 32 }}
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-[460px] flex-col gap-4 rounded-[2px] border border-line bg-card p-6 shadow-2xl shadow-black/60"
      >
        <div className="flex flex-col gap-[6px]">
          <h2 id="finish-title" className="text-[18px] leading-[22px] font-medium text-ink">
            Finish the interview?
          </h2>
          <p className="text-[13px] leading-[19px] text-ink-3">You still have {timeLeft}. Once you finish, you can&apos;t change any answers.</p>
        </div>
        <ul className="flex flex-col rounded-[2px] border border-line">
          {finishSummary.map((r, i) => (
            <motion.li
              key={r.label}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.08 + i * 0.06 }}
              className={`flex items-center gap-[10px] px-3 py-[10px] ${i < finishSummary.length - 1 ? "border-b border-line" : ""}`}
            >
              {r.icon === "check" ? <I.Check size={14} sw={2.4} /> : r.icon === "warn" ? <I.Alert sw={2.2} /> : <span className="size-[14px] shrink-0 rounded-[7px] border-[1.5px] border-dashed border-ink-3" />}
              <span className="grow basis-0 text-[13px] leading-4 text-ink">{r.label}</span>
              <span className="font-mono text-[12px] leading-4 text-ink-2">{r.value}</span>
            </motion.li>
          ))}
        </ul>
        <div className="flex flex-wrap justify-end gap-2">
          <Btn kind="outline" onClick={onFinish} className="px-[14px] text-[13px]">
            Finish now
          </Btn>
          <Btn ref={primary} kind="primary" onClick={onClose} className="px-[14px] text-[13px]">
            Go to question 9
          </Btn>
        </div>
      </motion.div>
    </motion.div>
  );
}
