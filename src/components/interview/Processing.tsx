"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { processingSteps } from "@/data/interview";
import { I, MonoTag, TextLink, useStateHref } from "./parts";

/** I12 · Putting results together. Steps tick through to the designed snapshot (2 done, 1 working). */
export function Processing() {
  const [done, setDone] = useState(0);
  const router = useRouter();
  const href = useStateHref();
  const resultHref = href("passed");
  useEffect(() => {
    // Ticks to the designed snapshot, then opens the result.
    const ids = [window.setTimeout(() => setDone(1), 500), window.setTimeout(() => setDone(2), 1100), window.setTimeout(() => router.replace(resultHref, { scroll: false }), 3200)];
    return () => ids.forEach(window.clearTimeout);
  }, [router, resultHref]);
  const pct = done === 0 ? 20 : done === 1 ? 42 : 64;

  return (
    <div className="flex min-h-[calc(100dvh-180px)] items-center justify-center">
      <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="flex w-full max-w-[520px] flex-col gap-[22px]">
        <div className="flex flex-col gap-2">
          <div className="flex">
            <MonoTag>INTERVIEW DONE · 38:12</MonoTag>
          </div>
          <h1 className="text-[22px] leading-7 font-medium text-ink sm:text-[26px] sm:leading-8">Putting your results together</h1>
          <p className="text-[14px] leading-[21px] text-ink-3">Under a minute. You already saw feedback on each question; this adds it up.</p>
        </div>

        <ol className="flex flex-col rounded-[2px] border border-line bg-card" aria-live="polite">
          {processingSteps.map((s, i) => {
            const state = i < done ? "done" : i === done ? "active" : "todo";
            return (
              <li key={s.label} className={cn("flex items-center gap-3 px-4 py-[14px] transition-colors duration-300", i < processingSteps.length - 1 && "border-b border-line", state === "active" && "bg-pill")}>
                <span className="flex size-4 shrink-0 items-center justify-center">
                  <AnimatePresence mode="wait" initial={false}>
                    {state === "done" ? (
                      <motion.svg key="d" width="16" height="16" viewBox="0 0 24 24" fill="none" initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                        <motion.path d="M20 6 9 17l-5-5" stroke="var(--c-success)" strokeWidth="2.4" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3 }} />
                      </motion.svg>
                    ) : state === "active" ? (
                      <motion.span key="a" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex">
                        <I.Spinner />
                      </motion.span>
                    ) : (
                      <span key="t" className="size-4 rounded-[8px] border-[1.5px] border-[var(--c-ink-4)]" />
                    )}
                  </AnimatePresence>
                </span>
                <span className={cn("grow basis-0 text-[14px] leading-[18px]", state === "active" ? "text-ink" : state === "done" ? "text-ink-2" : "text-ink-3")}>{s.label}</span>
                {s.meta && state !== "todo" && (
                  <span className={cn("font-mono text-[12px] leading-4", state === "done" ? "text-success" : "text-accent")}>
                    {state === "done" ? s.meta : <span className="inline-block animate-pulse">…</span>}
                  </span>
                )}
              </li>
            );
          })}
        </ol>

        <div className="flex items-center gap-3">
          <div className="flex h-1 grow basis-0 overflow-hidden rounded-[2px] bg-[var(--c-line)]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <motion.div className="relative h-1 overflow-hidden rounded-[2px] bg-accent" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
              <span className="skeleton absolute inset-0 opacity-30 mix-blend-overlay" />
            </motion.div>
          </div>
          <TextLink href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" className="text-[13px] leading-4">
            Back to roadmap
          </TextLink>
        </div>
      </motion.div>
    </div>
  );
}
