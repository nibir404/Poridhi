"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, SearchX, SquareTerminal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Button, Segmented } from "@/components/ui";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { historyCounts, labHistory, type HistoryStatus } from "@/data/profile";
import { CourseMark } from "./logos";
import { Float } from "@/components/motion/micro";
import { StatusPill } from "./primitives";

type Filter = "all" | "passed" | "progress";
const statusLabel: Record<HistoryStatus, string> = { passed: "Passed", progress: "In progress", failed: "Not passed" };

export function LabHistory() {
  const state = useScreenState<"default" | "empty">("default");
  const [filter, setFilter] = useState<Filter>("all");
  const rows = useMemo(() => {
    const source = state === "empty" ? [] : labHistory;
    return filter === "all" ? source : source.filter((r) => r.status === filter);
  }, [filter, state]);
  const counts = state === "empty" ? { all: 0, passed: 0, progress: 0 } : historyCounts;

  return (
    <div className="flex flex-col gap-4 pt-8">
      <div className="no-scrollbar -mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <Segmented<Filter>
          value={filter}
          onChange={setFilter}
          className="border-line-soft! bg-[var(--c-card)]!"
          options={[
            { value: "all", label: "All", count: counts.all },
            { value: "passed", label: "Passed", count: counts.passed },
            { value: "progress", label: "In progress", count: counts.progress },
          ]}
        />
      </div>

      <div className="overflow-hidden rounded-[2px] border border-line bg-card">
        <AnimatePresence mode="popLayout" initial={false}>
          {rows.length === 0 ? (
            <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-3 px-6 py-14 text-center">
              <Float>
                <span className="flex size-12 items-center justify-center rounded-[2px] border border-line bg-raised text-ink-3">
                  <SearchX className="size-5" strokeWidth={1.6} />
                </span>
              </Float>
              <p className="text-[14px] font-medium text-ink">{state === "empty" ? "No labs yet" : "Nothing here yet"}</p>
              <p className="max-w-[300px] text-[13px] leading-[18px] text-ink-3">Labs you start show up here with their result, so you can pick up where you left off.</p>
              <Button href="/app/lab-groups" variant="primary" className="mt-1">
                Browse labs
              </Button>
            </motion.div>
          ) : (
            rows.map((r, i) => (
              <motion.div
                key={r.title}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0, transition: { delay: i * 0.04, duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                className="border-b border-line last:border-b-0"
              >
                <Link href={`/app/labs/${r.slug}`} className="group grid grid-cols-[32px_1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-3 transition-colors hover:bg-raised/60 active:bg-raised focus-visible:bg-raised/60 focus-visible:outline-none sm:flex sm:h-16 sm:gap-4 sm:px-5 sm:py-0">
                  <span className="row-span-2 flex size-8 shrink-0 items-center justify-center rounded-[2px] bg-raised text-ink-2 sm:row-span-1">
                    <SquareTerminal className="size-4 transition-transform duration-200 group-hover:-rotate-6 group-hover:scale-110" strokeWidth={2} />
                  </span>
                  <div className="flex min-w-0 flex-col gap-[3px] sm:flex-1">
                    <span className="truncate text-[13px] leading-[18px] font-medium text-ink">{r.title}</span>
                    <span className="flex items-center gap-1.5 text-[12px] leading-4 text-ink-3">
                      <CourseMark course={r.course} size={16} />
                      {r.courseName}
                    </span>
                  </div>
                  <ChevronRight className="size-4 shrink-0 text-ink-3 transition-transform group-hover:translate-x-0.5 sm:order-last" strokeWidth={1.8} />
                  <div className="col-start-2 col-end-4 flex items-center justify-between gap-3 sm:contents">
                    <span className="shrink-0 font-mono text-[12px] leading-4 text-ink-3 sm:w-[72px]">{r.date}</span>
                    <span className="flex shrink-0 sm:w-24">
                      <StatusPill tone={r.status} dot={false} className="rounded-[4px] text-[12px] leading-4 font-normal">
                        {statusLabel[r.status]}
                      </StatusPill>
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
