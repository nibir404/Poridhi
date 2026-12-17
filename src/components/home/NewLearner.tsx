"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { starterPaths, starterSteps } from "@/data/progress";
import { cn } from "@/lib/cn";

const icons = {
  terminal: (
    <>
      <rect width="18" height="16" x="3" y="4" rx="2" />
      <path d="m7 10 3 2-3 2M12 15h5" />
    </>
  ),
  box: (
    <>
      <path d="m21 8-9-5-9 5v8l9 5 9-5Z" />
      <path d="m3 8 9 5 9-5M12 13v8" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </>
  ),
};

/** L00.3 · first visit, nothing done yet. */
export function NewLearner() {
  return (
    <div className="flex flex-col gap-5">
      <Reveal className="-mt-[10px] text-[15px] leading-[18px] text-ink-3">
        Pick where to start. Reading is free; launch a machine when you&apos;re ready.
      </Reveal>

      <Stagger className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {starterPaths.map((p) => (
          <StaggerItem key={p.key}>
            <Link
              href={p.href}
              className={cn(
                "group relative flex h-full flex-col gap-4 overflow-hidden rounded-[2px] border bg-card p-[22px] transition-[border-color,transform,box-shadow] duration-200 hover:shadow-[0_16px_40px_-20px_rgb(0_0_0/0.8)] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
                p.recommended ? "border-accent" : "border-line hover:border-line-strong",
              )}
            >
              {p.recommended && (
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(400px_circle_at_0%_0%,rgb(176_179_252/0.08),transparent_60%)]"
                  animate={{ opacity: [0.6, 1, 0.6] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              <div className="relative flex items-center justify-between">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-[2px] border border-line transition-colors group-hover:border-line-strong group-hover:bg-raised">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--c-ink-2)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-110">
                    {icons[p.icon]}
                  </svg>
                </span>
                {p.recommended && <span className="flex h-[22px] items-center rounded-[2px] bg-[#1D1E33] px-2 font-mono text-[11px] leading-[14px] tracking-[0.04em] text-accent">RECOMMENDED</span>}
              </div>
              <div className="relative flex flex-col gap-[6px]">
                <span className="text-[16px] leading-[22px] text-ink">{p.title}</span>
                <span className="text-[13px] leading-4 text-ink-3">{p.sub}</span>
              </div>
              {p.recommended ? (
                <span className="relative inline-flex h-8 items-center self-start rounded-[4px] bg-accent px-3 text-[13px] leading-4 font-medium text-on-accent transition-shadow group- btn-sheen">{p.cta}</span>
              ) : (
                <span className="relative mt-auto text-[13px] leading-4 text-accent">
                  {p.cta.replace(" →", "")} <span className="inline-block transition-transform group-hover:translate-x-1">→</span>
                </span>
              )}
            </Link>
          </StaggerItem>
        ))}
      </Stagger>

      <Reveal className="flex flex-col rounded-[2px] border border-line bg-card md:flex-row">
        {starterSteps.map((s, i) => (
          <div key={s.n} className={cn("flex grow basis-0 gap-[14px] px-[22px] py-5", i < starterSteps.length - 1 && "border-b border-line-soft md:border-r md:border-b-0")}>
            <span className="font-mono text-[12px] leading-4 text-ink-4">{s.n}</span>
            <div className="flex flex-col gap-1">
              <span className="text-[14px] leading-[18px] text-ink">{s.title}</span>
              <span className="text-[12px] leading-4 text-ink-3">{s.sub}</span>
            </div>
          </div>
        ))}
      </Reveal>

      <Stagger className="grid grid-cols-1 gap-3 lg:grid-cols-3">
        <StaggerItem className="flex h-[200px] flex-col items-center justify-center gap-2 rounded-[2px] border border-dashed border-line lg:col-span-2">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--c-ink-4)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M3 3v18h18" />
            <motion.path d="m7 15 4-4 3 3 5-6" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.3 }} />
          </svg>
          <span className="text-[13px] leading-4 text-ink-3">Your hands-on hours show up here</span>
          <span className="text-[12px] leading-4 text-ink-4">after your first lab</span>
        </StaggerItem>
        <StaggerItem className="flex h-[200px] flex-col items-center justify-center gap-2 rounded-[2px] border border-dashed border-line">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--c-ink-4)" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <motion.path d="M20 6 9 17l-5-5" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: 0.4 }} />
          </svg>
          <span className="text-[13px] leading-4 text-ink-3">Skills you prove</span>
          <span className="text-[12px] leading-4 text-ink-4">checked by real machines</span>
        </StaggerItem>
      </Stagger>
    </div>
  );
}
