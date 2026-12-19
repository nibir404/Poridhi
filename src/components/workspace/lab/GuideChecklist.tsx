"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";

type Item = { id: string; label: string; part: string };

/** "Check my work" for README labs: the README's own step headings, ticked by the learner. */
export function GuideChecklist({ items, ticked, onToggle, onComplete }: { items: Item[]; ticked: boolean[]; onToggle: (i: number) => void; onComplete: () => void }) {
  const done = ticked.filter(Boolean).length;
  const all = items.length > 0 && done === items.length;
  const parts = [...new Set(items.map((i) => i.part))];
  const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  return (
    <section aria-label="Check my work" className="mt-2 flex flex-col rounded-[2px] border border-line bg-card">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex flex-col gap-1">
          <span className="text-[14px] leading-[18px] font-medium text-ink">Check my work</span>
          <span className="text-[13px] leading-[18px] text-ink-3">Tick each step from the guide when you have done it.</span>
        </div>
        <span className={cn("shrink-0 font-mono text-[12px] leading-4 transition-colors", all ? "text-success" : "text-ink-3")}>
          {done}/{items.length}
        </span>
      </div>
      <div className="h-1 bg-line">
        <motion.div className="h-1 bg-accent" initial={false} animate={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} />
      </div>
      <div className="flex flex-col gap-3 px-4 py-3">
        {parts.map((part) => (
          <div key={part || "steps"} className="flex flex-col gap-1">
            {part && <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-3">{part.toUpperCase()}</span>}
            <ul className="flex flex-col">
              {items.map((it, i) =>
                it.part !== part ? null : (
                  <li key={`${it.id}-${i}`} className="flex min-h-8 items-center gap-2.5">
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={ticked[i]}
                      aria-label={`${it.part ? `${it.part}, ` : ""}${it.label}`}
                      onClick={() => onToggle(i)}
                      className={cn("flex size-4 shrink-0 items-center justify-center rounded-[3px] border transition-colors", ticked[i] ? "border-accent bg-accent" : "border-line-strong bg-window")}
                    >
                      {ticked[i] && (
                        <svg viewBox="0 0 24 24" className="size-3 text-on-accent" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden>
                          <motion.path d="M5 12l5 5L20 7" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.2 }} />
                        </svg>
                      )}
                    </button>
                    <button type="button" onClick={() => go(it.id)} className={cn("text-left text-[13px] leading-[18px] transition-colors hover:text-ink", ticked[i] ? "text-ink-3 line-through decoration-ink-4" : "text-ink-2")}>
                      {it.label}
                    </button>
                  </li>
                ),
              )}
            </ul>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2 border-t border-line px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-[12px] leading-4 text-ink-3">{all ? "All steps done." : `${items.length - done} step${items.length - done === 1 ? "" : "s"} left.`}</span>
        <Button variant="primary" disabled={!all} onClick={onComplete}>
          Complete lab
        </Button>
      </div>
    </section>
  );
}
