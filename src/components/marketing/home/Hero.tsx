"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Magnetic } from "@/components/motion";
import { Row, dotGridBg } from "@/components/marketing/primitives";
import { cn } from "@/lib/cn";

const EASE = [0.22, 1, 0.36, 1] as const;

const word = {
  hidden: { opacity: 0, y: "0.45em", filter: "blur(6px)" },
  show: (i: number) => ({ opacity: 1, y: 0, filter: "blur(0px)", transition: { delay: 0.08 + i * 0.07, duration: 0.7, ease: EASE } }),
};

function Words({ text, offset = 0 }: { text: string; offset?: number }) {
  return (
    <>
      {text.split(" ").map((w, i) => (
        <motion.span key={i} custom={i + offset} variants={word} initial="hidden" animate="show" className="inline-block whitespace-pre">
          {w}
          {i < text.split(" ").length - 1 ? " " : ""}
        </motion.span>
      ))}
    </>
  );
}

/** M01 · Row · Hero — dot-grid column, 68/72 headline, two CTAs. */
export default function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const spot = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const gridY = useTransform(scrollYProgress, [0, 1], [0, 60]);
  const fade = useTransform(scrollYProgress, [0, 0.9], [1, 0.25]);

  return (
    <Row id="hero" innerClassName="overflow-hidden">
      <div
        ref={ref}
        className="relative flex justify-center px-5 pt-[clamp(64px,9vw,104px)] pb-[clamp(56px,7vw,80px)] md:px-8"
        onPointerMove={(e) => {
          const el = spot.current;
          if (!el) return;
          const r = e.currentTarget.getBoundingClientRect();
          el.style.setProperty("--x", `${e.clientX - r.left}px`);
          el.style.setProperty("--y", `${e.clientY - r.top}px`);
          el.style.opacity = "1";
        }}
        onPointerLeave={() => {
          if (spot.current) spot.current.style.opacity = "0";
        }}
      >
        {/* Dot grid with slow parallax + cursor spotlight that lifts the dots. */}
        <motion.div aria-hidden style={{ y: gridY }} className={cn("pointer-events-none absolute -inset-y-16 inset-x-0", dotGridBg)} />
        <div
          ref={spot}
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 [background:radial-gradient(circle,rgba(176,179,252,0.55)_1px,transparent_1.5px)_0%_0%/24px_24px] [mask-image:radial-gradient(220px_circle_at_var(--x)_var(--y),#000,transparent)]"
        />

        <motion.div style={{ opacity: fade }} className="relative flex flex-col items-center gap-[20px]">
          <h1 className="w-full max-w-[820px] text-center text-[clamp(38px,7.2vw,68px)] leading-[1.06] font-medium tracking-[-0.035em] text-balance text-ink">
            <Words text="Break it. Fix it." />
            <br />
            <Words text="Then you own it." offset={4} />
          </h1>
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.6, ease: EASE }}
            className="w-full max-w-[600px] text-center text-[clamp(16px,2vw,19px)] leading-[1.47] text-ink-3"
          >
            Every lab guide is free to read.
            <br className="hidden sm:block" /> Pay when you want a real machine to run it on.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.6, ease: EASE }}
            className="flex flex-wrap justify-center gap-3 pt-[6px]"
          >
            <Magnetic>
              <Link
                href="/lab/introduction-to-jq?state=ready"
                className="group flex h-10 items-center gap-2 rounded-[6px] bg-accent px-[20px] text-[15px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow] duration-200 hover:bg-accent-hover btn-sheen"
              >
                Try a lab
              </Link>
            </Magnetic>
            <Link
              href="/library"
              className="flex h-10 items-center rounded-[6px] border border-line-strong bg-raised px-[20px] text-[15px] leading-[18px] text-ink transition-[border-color,background-color] duration-200 hover:border-[var(--c-ink-4)] hover:bg-[#21221E]"
            >
              Browse 700+ labs
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </Row>
  );
}
