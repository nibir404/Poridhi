"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId, useState } from "react";
import { cn } from "@/lib/cn";

export type QA = { q: string; a: React.ReactNode };

/** FAQ accordion with height animation and a plus→minus morph. One item open at a time. */
export function Accordion({
  items,
  defaultOpen = 0,
  multiple,
  className,
  itemClassName,
}: {
  items: QA[];
  defaultOpen?: number | number[] | null;
  multiple?: boolean;
  className?: string;
  itemClassName?: string;
}) {
  const [open, setOpenState] = useState<number[]>(defaultOpen === null ? [] : Array.isArray(defaultOpen) ? defaultOpen : [defaultOpen]);
  const toggle = (i: number) => setOpenState((o) => (o.includes(i) ? o.filter((x) => x !== i) : multiple ? [...o, i] : [i]));
  const base = useId();
  return (
    <div className={cn("flex flex-col", className)}>
      {items.map((it, i) => {
        const isOpen = open.includes(i);
        const id = `${base}-${i}`;
        return (
          <div key={it.q} className={cn("border-b border-line-strong last:border-b-0", itemClassName)}>
            <h3>
              <button
                aria-expanded={isOpen}
                aria-controls={id}
                onClick={() => toggle(i)}
                className="group flex w-full items-center justify-between gap-6 px-4 py-6 text-left sm:px-10 sm:py-7"
              >
                <span className={cn("text-[17px] leading-[22px] text-ink transition-colors group-hover:text-white", isOpen && "font-medium")}>{it.q}</span>
                <span className="relative flex size-6 shrink-0 items-center justify-center rounded-[6px] transition-colors group-hover:bg-raised">
                  <span className="absolute h-[2px] w-[14px] rounded-full bg-ink-3" />
                  <motion.span animate={{ rotate: isOpen ? 90 : 0, opacity: isOpen ? 0 : 1 }} transition={{ duration: 0.25 }} className="absolute h-[14px] w-[2px] rounded-full bg-ink-3" />
                </span>
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={id}
                  role="region"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ height: { duration: 0.35, ease: [0.22, 1, 0.36, 1] }, opacity: { duration: 0.25 } }}
                  className="overflow-hidden"
                >
                  <motion.div initial={{ y: -6 }} animate={{ y: 0 }} exit={{ y: -6 }} className="max-w-[620px] px-4 pb-7 text-[15px] leading-[23px] text-ink-3 sm:-mt-[18px] sm:px-10">
                    {it.a}
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
