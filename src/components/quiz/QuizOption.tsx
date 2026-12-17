"use client";

import { AnimatePresence, motion, useAnimationControls } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { Burst } from "@/components/motion/micro";
import { cn } from "@/lib/cn";
import type { QuizOption as Opt } from "@/data/quiz";
import { DrawCheck, DrawX, EASE } from "./parts";

export type OptionStatus = "idle" | "selected" | "correct-picked" | "correct-missed" | "wrong-picked" | "dimmed";

const box: Record<OptionStatus, string> = {
  idle: "border-line bg-card hover:border-line-strong hover:bg-raised",
  selected: "border-accent bg-accent-tint",
  "correct-picked": "border-success bg-success-tint",
  "correct-missed": "border-success bg-success-tint",
  "wrong-picked": "border-danger bg-[var(--c-danger-tint)]",
  dimmed: "border-line bg-card opacity-50",
};

const badge: Record<OptionStatus, string> = {
  idle: "border-line text-ink-3 group-hover:border-line-strong group-hover:text-ink-2",
  selected: "border-accent bg-accent text-on-accent",
  "correct-picked": "border-success bg-success text-success-tint",
  "correct-missed": "border-success bg-success text-success-tint",
  "wrong-picked": "border-danger bg-danger text-[var(--c-danger-tint)]",
  dimmed: "border-line text-ink-3",
};

export function QuizOptionRow({
  index,
  option,
  multi,
  status,
  locked,
  onPick,
}: {
  index: number;
  option: Opt;
  multi: boolean;
  status: OptionStatus;
  locked: boolean;
  onPick: () => void;
}) {
  const ticked = multi && status === "selected";
  const isRight = status === "correct-picked" || status === "correct-missed";

  /* Ripple from the pointer (or centre for keyboard picks). */
  const btn = useRef<HTMLButtonElement>(null);
  const [ripples, setRipples] = useState<{ id: number; x: number; y: number }[]>([]);
  const ripple = (x?: number, y?: number) => {
    const el = btn.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const id = Date.now() + Math.random();
    setRipples((rs) => [...rs.slice(-2), { id, x: x === undefined ? 30 : x - r.left, y: y === undefined ? r.height / 2 : y - r.top }]);
    window.setTimeout(() => setRipples((rs) => rs.filter((p) => p.id !== id)), 650);
  };

  /* Keyboard number hint presses in when its key is used. */
  const badgeCtl = useAnimationControls();
  useEffect(() => {
    if (locked || index > 8) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== String(index + 1) || e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      void badgeCtl.start({ scale: [1, 0.82, 1], transition: { duration: 0.22, ease: "easeOut" } });
      ripple();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [locked, index, badgeCtl]);

  /* Tiny confetti when this pick turns out right. */
  const [fire, setFire] = useState(0);
  const prev = useRef(status);
  useEffect(() => {
    if (status === "correct-picked" && prev.current !== "correct-picked") setFire((n) => n + 1);
    prev.current = status;
  }, [status]);

  return (
    <motion.button
      type="button"
      data-option
      role={multi ? "checkbox" : "radio"}
      aria-checked={status === "selected" || status === "correct-picked" || status === "wrong-picked"}
      aria-disabled={locked}
      ref={btn}
      onClick={(e) => {
        if (locked) return;
        ripple(e.detail ? e.clientX : undefined, e.detail ? e.clientY : undefined);
        onPick();
      }}
      whileTap={locked ? undefined : { scale: 0.992 }}
      animate={
        status === "wrong-picked"
          ? { x: [0, -7, 6, -4, 3, 0] }
          : status === "correct-picked"
            ? { x: 0, boxShadow: ["0 0 0 0 rgba(148,199,160,0.45)", "0 0 0 8px rgba(148,199,160,0)", "0 0 0 0 rgba(148,199,160,0)"] }
            : { x: 0 }
      }
      transition={{ duration: status === "correct-picked" ? 1.1 : 0.42, ease: "easeOut" }}
      className={cn(
        "group relative isolate flex min-h-[60px] w-full shrink-0 items-center gap-3 overflow-hidden rounded-[2px] border px-4 py-3 text-left transition-[background-color,border-color,opacity] duration-200 sm:gap-4 sm:px-[18px]",
        box[status],
        locked ? "cursor-default" : "cursor-pointer",
      )}
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <AnimatePresence>
          {ripples.map((r) => (
            <motion.span
              key={r.id}
              className="absolute size-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent/20"
              style={{ left: r.x, top: r.y }}
              initial={{ scale: 0, opacity: 0.9 }}
              animate={{ scale: 18, opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          ))}
        </AnimatePresence>
      </span>
      <motion.span
        animate={badgeCtl}
        className={cn(
          "relative flex size-[26px] shrink-0 items-center justify-center border font-mono text-[12px] leading-4 transition-colors duration-200",
          multi ? "rounded-[5px]" : "rounded-[2px]",
          badge[status],
        )}
      >
        <AnimatePresence mode="popLayout" initial={false}>
          {ticked ? (
            <motion.span key="tick" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.4, opacity: 0 }} transition={{ type: "spring", stiffness: 600, damping: 26 }}>
              <DrawCheck size={13} strokeWidth={3} />
            </motion.span>
          ) : (
            <motion.span key="num" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.6, opacity: 0 }} transition={{ duration: 0.15 }}>
              {index + 1}
            </motion.span>
          )}
        </AnimatePresence>
        <Burst fire={fire} radius={34} count={12} />
      </motion.span>
      <span className={cn("min-w-0 grow basis-0 text-[15px] leading-[18px] text-ink break-words", option.mono ? "font-mono" : "font-sans")}>{option.text}</span>
      <AnimatePresence>
        {(isRight || status === "wrong-picked") && (
          <motion.span
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: EASE, delay: 0.1 }}
            className={cn("flex shrink-0 items-center gap-[6px] text-[12px] leading-4", isRight ? "text-success" : "text-danger")}
          >
            {isRight ? <DrawCheck size={14} delay={0.15} /> : <DrawX size={14} delay={0.15} />}
            <span className="hidden sm:inline">{status === "correct-missed" ? "Right answer" : "Your answer"}</span>
          </motion.span>
        )}
      </AnimatePresence>
    </motion.button>
  );
}
