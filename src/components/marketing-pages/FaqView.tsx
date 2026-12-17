"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { faqCategories, type FaqItem } from "@/data/marketing";
import { Reveal } from "@/components/motion";
import { Accordion } from "./Accordion";
import { PRow } from "./primitives";

function Hierarchy() {
  return (
    <div className="no-scrollbar mt-4 overflow-x-auto">
      <div className="flex w-max items-center gap-[10px] rounded-[10px] border border-line-strong bg-page p-[18px]">
        <div className="flex flex-col gap-1 rounded-[8px] border border-line-strong bg-raised px-[14px] py-3">
          <span className="font-mono text-[10px] leading-3 tracking-[0.08em] text-ink-3">LAB GROUP</span>
          <span className="text-[13px] leading-4 text-ink">Kubernetes and AWS</span>
        </div>
        <span className="text-[14px] text-accent/50">→</span>
        <div className="flex flex-col gap-1 rounded-[8px] border border-accent bg-accent-tint px-[14px] py-3">
          <span className="font-mono text-[10px] leading-3 tracking-[0.08em] text-accent">4 MILESTONES</span>
          <span className="text-[13px] leading-4 text-ink">Containers and K8s</span>
        </div>
        <span className="text-[14px] text-accent/50">→</span>
        <div className="flex flex-col gap-1 rounded-[8px] border border-line-strong bg-raised px-[14px] py-3">
          <span className="font-mono text-[10px] leading-3 tracking-[0.08em] text-ink-3">25 MODULES</span>
          <span className="text-[13px] leading-4 text-ink">Docker</span>
        </div>
        <span className="text-[14px] text-accent/50">→</span>
        <div className="flex flex-col gap-[6px]">
          <span className="flex h-7 items-center rounded-[6px] border border-line-strong bg-raised px-[10px] text-[12px] leading-4 text-ink-2">30 labs</span>
          <span className="flex h-7 items-center rounded-[6px] border border-accent/30 bg-accent-tint px-[10px] text-[12px] leading-4 text-ink-2">AI exam</span>
          <span className="flex h-7 items-center rounded-[6px] border border-dashed border-accent/30 bg-accent-tint px-[10px] text-[12px] leading-4 text-ink-2">AI interview</span>
        </div>
      </div>
    </div>
  );
}

const toQA = (items: FaqItem[]) =>
  items.map((it) => ({
    q: it.q,
    a: (
      <>
        {it.a}
        {it.diagram && <Hierarchy />}
      </>
    ),
  }));

export function FaqView() {
  const [active, setActive] = useState(faqCategories[0].id);

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-20% 0px -60% 0px" },
    );
    faqCategories.forEach((c) => {
      const el = document.getElementById(c.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  const go = (id: string) => {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <PRow innerClassName="flex flex-col lg:flex-row">
      {/* Topics */}
      <aside className="border-line-strong lg:w-[280px] lg:shrink-0 lg:border-r">
        <div className="sticky top-16 z-20 flex flex-col gap-1 border-b border-line-strong bg-page/90 px-4 py-3 backdrop-blur sm:px-6 lg:top-20 lg:border-b-0 lg:bg-transparent lg:px-6 lg:py-10 lg:backdrop-blur-none">
          <span className="hidden px-3 pb-[10px] font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3 lg:block">TOPICS</span>
          <nav className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0" aria-label="FAQ topics">
            {faqCategories.map((c) => {
              const on = active === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => go(c.id)}
                  aria-current={on ? "true" : undefined}
                  className={cn("relative flex h-9 shrink-0 items-center justify-between gap-3 rounded-[6px] px-3 text-left text-[14px] leading-[18px] transition-colors", on ? "text-ink" : "text-ink-3 hover:text-ink-2")}
                >
                  {on && <motion.span layoutId="faq-topic" className="absolute inset-0 rounded-[6px] bg-pill" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                  <span className="relative whitespace-nowrap">{c.label}</span>
                  <span className="relative font-mono text-[12px] leading-4 text-ink-3">{c.items.length}</span>
                </button>
              );
            })}
          </nav>
          <div className="mt-5 hidden flex-col gap-[10px] rounded-[10px] border border-accent/30 bg-accent-tint p-[18px] lg:flex">
            <span className="text-[14px] leading-[18px] font-medium text-ink">Can&apos;t find it?</span>
            <span className="text-[13px] leading-[19px] text-ink-3">We answer in under 4 hours on working days.</span>
            <Link href="/contact" className="flex h-8 items-center justify-center rounded-[6px] bg-accent text-[13px] leading-4 font-medium text-on-accent transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.97]">
              Contact support
            </Link>
          </div>
        </div>
      </aside>

      {/* Questions */}
      <div className="min-w-0 grow">
        {faqCategories.map((c, ci) => (
          <section key={c.id} id={c.id} className={cn("scroll-mt-32 lg:scroll-mt-24", ci > 0 && "border-t border-line-strong")}>
            <Reveal className="px-4 pt-10 pb-2 sm:px-10 lg:pt-10">
              <h2 className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3 uppercase">{c.label}</h2>
            </Reveal>
            <Accordion items={toQA(c.items)} multiple defaultOpen={ci === 0 ? [0, 1] : null} />
          </section>
        ))}
        <div className="flex flex-col gap-3 border-t border-line-strong px-4 py-8 sm:px-10 lg:hidden">
          <span className="text-[14px] leading-[18px] font-medium text-ink">Can&apos;t find it?</span>
          <span className="text-[13px] leading-[19px] text-ink-3">We answer in under 4 hours on working days.</span>
          <Link href="/contact" className="flex h-10 items-center justify-center rounded-[6px] bg-accent text-[14px] font-medium text-on-accent">
            Contact support
          </Link>
        </div>
      </div>
    </PRow>
  );
}
