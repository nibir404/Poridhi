"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Row } from "@/components/marketing/primitives";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { cn } from "@/lib/cn";
import { homeFaqs } from "@/data/marketing-home-c";

const EASE = [0.22, 1, 0.36, 1] as const;

function PlusMinus({ open }: { open: boolean }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <path d="M5 12h14" fill="none" stroke="var(--c-ink-3)" strokeWidth="2" strokeLinecap="round" />
      <motion.path
        d="M12 5v14"
        fill="none"
        stroke="var(--c-ink-3)"
        strokeWidth="2"
        strokeLinecap="round"
        initial={false}
        animate={{ scaleY: open ? 0 : 1, opacity: open ? 0 : 1 }}
        style={{ transformOrigin: "12px 12px" }}
        transition={{ duration: 0.25, ease: EASE }}
      />
    </svg>
  );
}

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const baseId = useId();

  return (
    <Row innerClassName="flex flex-col lg:flex-row">
      <Reveal className="flex w-full shrink-0 flex-col gap-[14px] border-b border-line-strong px-[20px] py-[56px] md:px-[32px] lg:w-[400px] lg:border-b-0 lg:border-r lg:px-[56px] lg:py-[96px]">
        <div className="flex items-center gap-[8px]">
          <span className="size-[6px] shrink-0 bg-accent" />
          <span className="font-mono text-[12px] leading-[16px] tracking-[0.08em] text-ink-3">FAQ</span>
        </div>
        <h2 className="text-[clamp(34px,6vw,44px)] font-medium leading-[1.09] tracking-[-0.03em] text-ink">
          Questions, answered
        </h2>
        <p className="text-[15px] leading-[18px] text-ink-3">
          Still unsure?{" "}
          <Link href="/faq" className="text-accent underline-offset-4 transition-colors hover:underline">
            Talk to us
          </Link>
        </p>
      </Reveal>

      <Stagger className="flex min-w-0 grow basis-0 flex-col">
        {homeFaqs.map((item, i) => {
          const isOpen = open === i;
          const btnId = `${baseId}-q${i}`;
          const panelId = `${baseId}-a${i}`;
          return (
            <StaggerItem key={item.q} className={cn(i < homeFaqs.length - 1 && "border-b border-line-strong")}>
              <h3>
                <button
                  id={btnId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="group/faq flex w-full items-center justify-between gap-[16px] px-[20px] py-[28px] text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent md:px-[32px] lg:px-[40px]"
                >
                  <span
                    className={cn(
                      "text-[17px] leading-[22px] text-ink transition-transform duration-200 group-hover/faq:translate-x-px",
                      isOpen && "font-medium",
                    )}
                  >
                    {item.q}
                  </span>
                  <PlusMinus open={isOpen} />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    id={panelId}
                    role="region"
                    aria-labelledby={btnId}
                    key="panel"
                    initial={{ height: 0, opacity: 0, marginTop: 0 }}
                    animate={{ height: "auto", opacity: 1, marginTop: -18 }}
                    exit={{ height: 0, opacity: 0, marginTop: 0 }}
                    transition={{ duration: 0.35, ease: EASE }}
                    className="overflow-hidden"
                  >
                    <p className="max-w-[700px] px-[20px] pb-[28px] text-[15px] leading-[23px] text-ink-3 md:px-[32px] lg:px-[40px]">
                      {item.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </StaggerItem>
          );
        })}
      </Stagger>
    </Row>
  );
}
