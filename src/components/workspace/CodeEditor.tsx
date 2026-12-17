"use client";

import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/cn";

export type Tok = { t: string; c?: "k" | "s" | "c" | "o" | "g" | "n" };

const tone: Record<NonNullable<Tok["c"]>, string> = {
  k: "text-accent",
  s: "text-success",
  c: "text-ink-3",
  o: "text-warning",
  g: "text-[var(--c-ink-4)]",
  n: "text-ink",
};

/**
 * Read-only code view: gutter with line numbers, design syntax colours, clickable
 * lines that move the cursor (reported through onCursor). Ghost tokens (c: "g")
 * render as an inline AI suggestion.
 */
export function CodeEditor({
  lines,
  cursorLine,
  onCursor,
  className,
  showCursor = true,
}: {
  lines: Tok[][];
  cursorLine?: number;
  onCursor?: (line: number, col: number) => void;
  className?: string;
  showCursor?: boolean;
}) {
  return (
    <div data-lenis-prevent className={cn("min-h-0 flex-1 overflow-auto px-4 py-[14px]", className)}>
      <div className="flex min-w-max gap-4 font-mono text-[13px] leading-[22px]">
        <div aria-hidden className="text-right whitespace-pre text-[var(--c-ink-4)] select-none">
          {lines.map((_, i) => (
            <div key={i} className={cn("transition-colors", cursorLine === i && "text-ink-3")}>
              {i + 1}
            </div>
          ))}
        </div>
        <div role="textbox" aria-readonly aria-multiline aria-label="Code" className="relative whitespace-pre text-ink">
          {lines.map((line, i) => (
            <div
              key={i}
              onClick={() => onCursor?.(i, line.reduce((n, tk) => n + (tk.c === "g" ? 0 : tk.t.length), 0) + 1)}
              className={cn("relative -mx-2 cursor-text px-2", cursorLine === i && showCursor && "bg-[var(--c-terminal)]")}
            >
              {line
                .filter((tk) => tk.c !== "g")
                .map((tk, j) => (
                  <motion.span key={`r${j}-${tk.t}`} initial={false} animate={{ opacity: 1 }} className={tk.c ? tone[tk.c] : undefined}>
                    {tk.t}
                  </motion.span>
                ))}
              {line.length === 0 && " "}
              {cursorLine === i && showCursor && <span aria-hidden className="absolute ml-px inline-block h-[16px] w-[2px] translate-y-[3px] animate-[blink_1.1s_steps(1)_infinite] bg-accent" />}
              <AnimatePresence initial={false}>
                {line
                  .filter((tk) => tk.c === "g")
                  .map((tk, j) => (
                    <motion.span key={`g${j}-${tk.t}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.12 } }} transition={{ duration: 0.4 }} className={tone.g}>
                      {tk.t}
                    </motion.span>
                  ))}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
      <style>{`@keyframes blink{0%,100%{opacity:1}50%{opacity:0}}`}</style>
    </div>
  );
}
