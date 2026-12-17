"use client";

import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";

/** Sticky bottom bar: secondary action on the left, keyboard hint + primary on the right. */
export function QuizActionBar({
  left,
  hint,
  primary,
}: {
  left?: { label: string; onClick: () => void };
  hint?: string;
  primary: { label: React.ReactNode; onClick: () => void; disabled?: boolean; id: string };
}) {
  return (
    <div className="sticky bottom-0 z-30 flex shrink-0 justify-center border-t border-line bg-terminal px-4 pt-3 pb-[max(12px,env(safe-area-inset-bottom))] sm:h-[76px] sm:px-6 sm:pt-0 sm:pb-0">
      <div className="flex w-full max-w-[720px] items-center justify-between gap-3">
        <div className="min-w-0">
          {left && (
            <button onClick={left.onClick} className="h-8 rounded-[4px] text-[13px] leading-4 text-ink-3 transition-colors hover:text-ink">
              {left.label}
            </button>
          )}
        </div>
        <div className="flex items-center gap-4">
          <AnimatePresence mode="wait" initial={false}>
            {hint && (
              <motion.div
                key={hint}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                className="hidden font-mono text-[11px] leading-[14px] text-[var(--c-ink-4)] sm:block"
                aria-hidden
              >
                {hint}
              </motion.div>
            )}
          </AnimatePresence>
          <motion.button
            type="button"
            onClick={primary.onClick}
            disabled={primary.disabled}
            whileTap={primary.disabled ? undefined : { scale: 0.97 }}
            className={cn(
              "flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] px-[14px] text-[14px] leading-[18px] font-medium whitespace-nowrap transition-[background-color,color,box-shadow] duration-200",
              primary.disabled ? "cursor-not-allowed bg-[var(--c-line)] text-ink-4" : "bg-accent text-on-accent hover:bg-accent-hover btn-sheen",
            )}
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span key={primary.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.16 }} className="flex items-center gap-1.5">
                {primary.label}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </div>
  );
}
