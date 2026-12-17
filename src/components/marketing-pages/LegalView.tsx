"use client";

import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { LegalDoc } from "@/data/marketing";
import { Reveal } from "@/components/motion";
import { PRow, dotGrid } from "./primitives";

const slug = (i: number) => `section-${i + 1}`;

export function LegalView({ doc }: { doc: LegalDoc }) {
  const [active, setActive] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: body, offset: ["start 80px", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 30 });

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(Number(e.target.getAttribute("data-index")));
        });
      },
      { rootMargin: "-25% 0px -65% 0px" },
    );
    body.current?.querySelectorAll("[data-index]").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const go = (i: number) => {
    setActive(i);
    setTocOpen(false);
    document.getElementById(slug(i))?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <PRow innerClassName={cn("flex flex-col gap-5 px-4 pt-16 pb-14 sm:px-6 lg:px-14 lg:pt-24 lg:pb-[72px]", dotGrid)}>
        <Reveal className="flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <span className="size-[6px] bg-accent" />
            <span className="font-mono text-[12px] leading-4 tracking-[0.08em] text-ink-3 uppercase">Legal · Last updated {doc.updated}</span>
          </div>
          <h1 className="text-[40px] leading-[46px] font-medium tracking-[-0.03em] text-ink sm:text-[56px] sm:leading-[62px]">{doc.title}</h1>
          <p className="max-w-[640px] text-[17px] leading-[26px] text-ink-3">{doc.lead}</p>
        </Reveal>
      </PRow>

      <PRow innerClassName="flex flex-col lg:flex-row">
        {/* reading progress */}
        <motion.div aria-hidden style={{ scaleX: progress }} className="fixed top-0 right-0 left-0 z-[70] h-[2px] origin-left bg-accent" />

        {/* Desktop TOC */}
        <aside className="hidden w-[280px] shrink-0 border-r border-line-strong lg:block">
          <nav aria-label="On this page" className="sticky top-20 flex flex-col gap-[2px] px-6 py-10">
            <span className="px-3 pb-3 font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3">ON THIS PAGE</span>
            {doc.sections.map((s, i) => (
              <button key={s.title} onClick={() => go(i)} aria-current={active === i ? "location" : undefined} className="group relative px-3 py-2 text-left">
                <span aria-hidden className="absolute inset-y-0 left-0 w-[2px] bg-line-soft" />
                {active === i && <motion.span layoutId="legal-toc" className="absolute inset-y-0 left-0 w-[2px] bg-accent" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
                <span className={cn("text-[14px] leading-[18px] transition-colors", active === i ? "text-ink" : "text-ink-3 group-hover:text-ink-2")}>
                  {i + 1}. {s.title}
                </span>
              </button>
            ))}
          </nav>
        </aside>

        {/* Mobile TOC */}
        <div className="sticky top-16 z-20 border-b border-line-strong bg-page/90 backdrop-blur lg:hidden">
          <button onClick={() => setTocOpen((o) => !o)} aria-expanded={tocOpen} className="flex h-12 w-full items-center justify-between px-4 text-left sm:px-6">
            <span className="flex min-w-0 items-center gap-2 text-[14px] leading-[18px]">
              <span className="font-mono text-[11px] tracking-[0.08em] text-ink-3">ON THIS PAGE</span>
              <span className="truncate text-ink">
                {active + 1}. {doc.sections[active].title}
              </span>
            </span>
            <ChevronDown className={cn("size-4 shrink-0 text-ink-3 transition-transform", tocOpen && "rotate-180")} />
          </button>
          <AnimatePresence>
            {tocOpen && (
              <motion.nav initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                <div className="flex flex-col px-2 pb-3 sm:px-4">
                  {doc.sections.map((s, i) => (
                    <button key={s.title} onClick={() => go(i)} className={cn("h-10 rounded-[6px] px-2 text-left text-[14px]", active === i ? "bg-raised text-ink" : "text-ink-3")}>
                      {i + 1}. {s.title}
                    </button>
                  ))}
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </div>

        <div ref={body} className="flex min-w-0 grow flex-col gap-9 px-4 pt-10 pb-16 sm:px-6 lg:px-14">
          {doc.sections.map((s, i) => (
            <Reveal key={s.title} as="section" id={slug(i)} data-index={i} className="flex max-w-[640px] scroll-mt-32 flex-col gap-3 lg:scroll-mt-24">
              <h2 className="text-[21px] leading-7 font-medium text-ink">
                {i + 1}. {s.title}
              </h2>
              <p className="text-[15px] leading-[25px] text-ink-3">
                {s.body}
                {s.email && (
                  <a href={`mailto:${s.email}`} className="text-accent underline-offset-4 hover:underline">
                    {s.email}
                  </a>
                )}
                {s.emailSuffix}
              </p>
            </Reveal>
          ))}
        </div>
      </PRow>
    </>
  );
}
