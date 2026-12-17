"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { CountUp, Magnetic, Reveal, Spotlight } from "@/components/motion";
import { compareRows, freeFeatures, handsOnFeatures, pricingFaq } from "@/data/marketing";
import { Accordion } from "./Accordion";
import { PRow, gutter } from "./primitives";

function Tick({ delay = 0 }: { delay?: number }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-label="Included">
      <motion.path d="M20 6 9 17l-5-5" fill="none" stroke="currentColor" className="text-success" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.4, delay }} />
    </svg>
  );
}
const Dash = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" aria-label="Not included">
    <path d="M5 12h14" fill="none" stroke="currentColor" className="text-ink-4" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export function PricingHero() {
  return (
    <PRow innerClassName={cn("flex flex-col items-center gap-12 pt-16 pb-20 sm:pt-24 sm:pb-[120px]", gutter)}>
      <Reveal className="flex flex-col items-center gap-[18px] text-center">
        <div className="flex items-center gap-2">
          <span className="size-[6px] rounded-[3px] bg-accent" />
          <span className="font-mono text-[12px] leading-4 tracking-[0.08em] text-ink-3">PRICING</span>
        </div>
        <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.03em] text-ink sm:text-[52px] sm:leading-[56px]">One plan. Every lab.</h1>
        <p className="max-w-[520px] text-[17px] leading-[26px] text-ink-3">Read everything free, forever. Pay once when you want your hands on a real machine.</p>
      </Reveal>

      <Reveal delay={0.1} className="flex w-full max-w-[1000px] flex-col overflow-hidden rounded-[12px] border border-line-strong md:flex-row">
        <Spotlight className="flex grow basis-0 flex-col gap-[22px] bg-raised p-6 sm:p-9">
          <div className="flex flex-col gap-[6px]">
            <span className="text-[15px] leading-[18px] text-ink-3">Free</span>
            <span className="text-[44px] leading-[48px] font-medium tracking-[-0.03em] text-ink">৳0</span>
            <span className="text-[14px] leading-[18px] text-ink-3">No account needed to read</span>
          </div>
          <div className="h-px bg-line-strong" />
          <ul className="flex flex-col gap-3">
            {freeFeatures.map((f) => (
              <li key={f} className="text-[15px] leading-[18px] text-ink">
                ✓ {f}
              </li>
            ))}
          </ul>
          <Link href="/library" className="mt-auto flex h-11 items-center justify-center rounded-[6px] border border-line-strong text-[15px] leading-[18px] text-ink transition-[background-color,border-color,transform] hover:border-ink-4 hover:bg-pill active:scale-[0.98]">
            Browse labs
          </Link>
        </Spotlight>
        <Spotlight
          className="flex grow-[1.2] basis-0 flex-col gap-[22px] border-t border-line-strong bg-pill p-6 sm:p-9 md:border-t-0 md:border-l"
          style={{ backgroundImage: "radial-gradient(circle farthest-corner at 80% 0%, color-mix(in srgb, var(--c-accent) 22%, transparent) 0%, color-mix(in srgb, var(--c-accent) 0%, transparent) 60%)" }}
        >
          <div className="flex flex-col gap-[6px]">
            <div className="flex items-center gap-[10px]">
              <span className="text-[15px] leading-[18px] text-ink">Hands-on</span>
              <span className="flex h-[22px] items-center rounded-full bg-accent px-2 text-[11px] leading-[14px] font-semibold text-on-accent">12 MONTHS</span>
            </div>
            <div className="flex items-baseline gap-2">
              <CountUp value={25000} prefix="৳" className="text-[44px] leading-[48px] font-medium tracking-[-0.03em] text-ink" />
              <span className="text-[14px] leading-[18px] text-ink-3">one plan</span>
            </div>
            <span className="text-[14px] leading-[18px] text-ink-3">Everything in Free, plus</span>
          </div>
          <div className="h-px bg-line-strong" />
          <ul className="flex flex-col gap-3">
            {handsOnFeatures.map((f, i) => (
              <motion.li key={f} initial={{ opacity: 0, x: -6 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 + i * 0.05 }} className={cn("text-[15px] leading-[18px]", i === handsOnFeatures.length - 1 ? "text-accent" : "text-ink")}>
                ✓{i === handsOnFeatures.length - 1 ? "  " : " "}
                {f}
              </motion.li>
            ))}
          </ul>
          <Magnetic strength={0.12} className="mt-auto w-full">
            <Link href="/start/plan" className="flex h-11 w-full items-center justify-center rounded-[6px] bg-accent text-[15px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow,transform] hover:bg-accent-hover btn-sheen active:scale-[0.98]">
              Get Hands-on
            </Link>
          </Magnetic>
        </Spotlight>
      </Reveal>
    </PRow>
  );
}

export function CompareTable() {
  return (
    <PRow innerClassName="flex flex-col px-4 py-16 sm:px-6 lg:px-[120px] lg:py-[72px]">
      <Reveal className="pb-8">
        <h2 className="text-[28px] leading-[34px] font-medium tracking-[-0.025em] text-ink sm:text-[32px] sm:leading-[38px]">Compare what you get</h2>
      </Reveal>
      <div className="flex items-center border-b border-line-strong py-3 text-[13px] leading-4">
        <span className="grow text-ink-3">Feature</span>
        <span className="w-16 shrink-0 text-ink-3 sm:w-[160px]">Free</span>
        <span className="w-16 shrink-0 text-accent sm:w-[160px]">Hands-on</span>
      </div>
      {compareRows.map((r, i) => (
        <motion.div
          key={r.label}
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px 0px -10% 0px" }}
          transition={{ delay: i * 0.04, duration: 0.4 }}
          className="-mx-3 flex items-center rounded-[6px] border-b border-line-strong px-3 py-4 transition-colors last:border-b-0 hover:bg-raised/60"
        >
          <span className="grow pr-3 text-[15px] leading-[18px] text-ink">{r.label}</span>
          <span className="w-16 shrink-0 sm:w-[160px]">{r.free ? <Tick delay={i * 0.04} /> : <Dash />}</span>
          <span className="w-16 shrink-0 sm:w-[160px]">
            <Tick delay={0.1 + i * 0.04} />
          </span>
        </motion.div>
      ))}
    </PRow>
  );
}

export function PricingFaq() {
  return (
    <PRow innerClassName="flex flex-col lg:flex-row">
      <Reveal className="flex shrink-0 flex-col gap-[14px] border-b border-line-strong px-4 py-12 sm:px-6 lg:w-[400px] lg:border-r lg:border-b-0 lg:px-14 lg:py-24">
        <div className="flex items-center gap-2">
          <span className="size-[6px] bg-accent" />
          <span className="font-mono text-[12px] leading-4 tracking-[0.08em] text-ink-3">FAQ</span>
        </div>
        <h2 className="text-[36px] leading-[40px] font-medium tracking-[-0.03em] text-ink lg:text-[44px] lg:leading-[48px]">Questions, answered</h2>
        <p className="text-[15px] leading-[18px] text-ink-3">
          Still unsure?{" "}
          <Link href="/contact" className="text-accent underline-offset-4 hover:underline">
            Talk to us
          </Link>
        </p>
      </Reveal>
      <Accordion items={pricingFaq} className="grow" />
    </PRow>
  );
}
