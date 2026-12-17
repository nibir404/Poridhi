"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Row } from "@/components/marketing/primitives";
import { Magnetic, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const EASE = [0.22, 1, 0.36, 1] as const;

const SHOTS = {
  editor: { src: "/assets/marketing/2DDSHT9PEABZ87ANNBDJGQ49VR.jpg", alt: "Puku Editor with an agent fixing a route handler" },
  cli: { src: "/assets/marketing/2V7S6X1NRT37Y77XH5937K4MEM.jpg", alt: "Puku CLI running in a terminal" },
  chat: { src: "/assets/marketing/1TBNYAFNN9Q2HZ4N8MQW763C2V.jpg", alt: "Puku Chat comparing model baselines with sources" },
} as const;

type TabId = "editor" | "cli" | "chat" | "cowork" | "feluda";
const TABS: { id: TabId; label: string; blurb?: string }[] = [
  { id: "editor", label: "Puku Editor" },
  { id: "cli", label: "CLI" },
  { id: "chat", label: "Chat" },
  { id: "cowork", label: "Co-work", blurb: "Share a live session with a teammate or mentor. Same files, same terminal, one cursor each." },
  { id: "feluda", label: "Feluda", blurb: "An investigator agent that reads logs, traces and docs, then tells you why something broke." },
];

const POINTS = ["Editor, CLI, Chat and Desktop on one account", "Agents ask before they run anything", "Keep using it after the lab ends"];

function Check({ delay }: { delay: number }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden className="shrink-0" fill="none" stroke="var(--c-accent)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="9" />
      <motion.path
        d="M8 12.5l2.5 2.5L16 9.5"
        initial={{ pathLength: 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45, ease: EASE, delay }}
      />
    </svg>
  );
}

/** Paper: "Row · Puku AI credits" (aKXS). */
export default function PukuCredits() {
  const [tab, setTab] = useState<TabId>("editor");
  const frameRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], [-30, 30]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: frameRef.current, start: "top 90%", end: "center 60%", scrub: 0.6 },
        });
        tl.from("[data-puku-main]", { rotateX: 10, scale: 0.94, y: 36, transformOrigin: "50% 0%", ease: "none", duration: 1 });
        tl.from("[data-puku-tile]", { y: 40, opacity: 0, ease: "none", duration: 0.7, stagger: 0.15 }, 0.2);
      });
      return () => mm.revert();
    },
    { scope: frameRef },
  );

  const current = TABS.find((t) => t.id === tab)!;
  const shot = tab in SHOTS ? SHOTS[tab as keyof typeof SHOTS] : null;

  return (
    <Row innerClassName="flex flex-col lg:flex-row">
      {/* Copy column (h-fit, its right hairline stops with the content as in the design) */}
      <div className="flex flex-col gap-[24px] px-[20px] pt-[64px] pb-[40px] md:px-[32px] lg:w-[480px] lg:shrink-0 lg:self-start lg:border-r lg:border-line-strong lg:py-[96px] xl:px-[56px]">
        <Reveal className="flex items-center gap-[10px]">
          <div className="flex h-[28px] items-center gap-2 rounded-full border border-accent bg-[var(--c-raised)] px-[10px]">
            <div className="size-[6px] shrink-0 bg-accent" />
            <div className="font-mono text-[12px] leading-4 tracking-[0.06em] text-accent">INCLUDED WITH HANDS-ON</div>
          </div>
        </Reveal>
        <Reveal delay={0.05}>
          <h2 className="text-[clamp(32px,4.2vw+12px,44px)] leading-[1.09] font-medium tracking-[-0.03em] text-ink">Puku, included with Hands-on.</h2>
        </Reveal>
        <Reveal delay={0.1} className="max-w-[520px] text-[16px] leading-[25px] text-ink-3">
          Every Hands-on plan comes with Puku Pro. Write code in Puku Editor, run infra from Puku CLI, research in Puku Chat — the same tools you&apos;ll use at work.
        </Reveal>
        <Stagger className="flex flex-col gap-3" gap={0.08}>
          {POINTS.map((p, i) => (
            <StaggerItem key={p} className="flex items-center gap-[10px]">
              <Check delay={0.25 + i * 0.12} />
              <span className="text-[15px] leading-[18px] text-ink">{p}</span>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal delay={0.15} className="flex flex-wrap gap-2 pt-2">
          <Magnetic>
            <Link
              href="/pricing"
              className="flex h-[40px] items-center rounded-[6px] bg-accent px-4 text-[14px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow] duration-200 hover:bg-accent-hover btn-sheen"
            >
              Get Hands-on
            </Link>
          </Magnetic>
          <a
            href="https://puku.sh"
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-[40px] items-center rounded-[6px] border border-line-strong bg-raised px-4 text-[14px] leading-[18px] text-ink transition-colors duration-200 hover:border-[var(--c-ink-4)] hover:bg-pill"
          >
            What is Puku?
          </a>
        </Reveal>
      </div>

      {/* Product frame */}
      <div
        ref={frameRef}
        className="relative mx-[12px] mb-[12px] flex min-w-0 grow basis-0 items-center justify-center overflow-hidden rounded-[20px] p-[16px] [background:radial-gradient(at_70%_20%,rgba(176,179,252,0.16)_0%,rgba(176,179,252,0)_55%)_0%_0%/auto,linear-gradient(rgba(238,238,229,0.04)_1px,transparent_1px)_0%_0%/16px_16px,linear-gradient(90deg,rgba(238,238,229,0.04)_1px,transparent_1px)_0%_0%/16px_16px_rgb(18,19,17)] sm:mx-[20px] sm:mb-[20px] sm:p-[32px] lg:m-[24px] xl:p-[64px]"
      >
        <motion.div
          aria-hidden
          style={{ y: bgY }}
          className="absolute inset-x-0 -top-[30px] -bottom-[30px] bg-[url(/assets/puku.png)] bg-cover bg-center"
        />
        <div className="relative flex w-full min-w-0 flex-col gap-[14px] [perspective:1200px]">
          {/* Tabs */}
          <div className="flex w-full items-center gap-[6px]">
            <div role="tablist" aria-label="Puku products" className="no-scrollbar -my-1 flex min-w-0 items-center gap-[6px] overflow-x-auto py-1">
              {TABS.map((t) => {
                const on = t.id === tab;
                return (
                  <button
                    key={t.id}
                    type="button"
                    role="tab"
                    aria-selected={on}
                    onClick={() => setTab(t.id)}
                    className={cn(
                      "relative flex h-[32px] shrink-0 items-center rounded-[6px] border px-3 text-[13px] leading-4 whitespace-nowrap outline-none transition-colors duration-200 focus-visible:ring-1 focus-visible:ring-accent",
                      on ? "border-transparent text-ink" : "border-line-strong text-ink-3 hover:border-[var(--c-ink-4)] hover:text-ink-2",
                    )}
                  >
                    {on && (
                      <motion.span
                        layoutId="puku-tab"
                        className="absolute -inset-px rounded-[6px] border border-accent bg-[var(--c-raised)]"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )}
                    <span className="relative">{t.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="grow basis-0" />
            <a
              href="https://puku.sh"
              target="_blank"
              rel="noopener noreferrer"
              className="group hidden shrink-0 text-[13px] leading-4 text-accent sm:inline-flex"
            >
              puku.sh <span className="ml-1 inline-block transition-transform duration-200 group-hover:translate-x-0.5">→</span>
            </a>
          </div>

          {/* Main shot */}
          <div
            data-puku-main
            role="tabpanel"
            className="relative aspect-[544/350] w-full shrink-0 overflow-hidden rounded-[12px] border border-line-strong bg-terminal shadow-[0_24px_60px_#00000080,0_-10px_90px_6px_#B0B3FC2E]"
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={tab}
                initial={{ opacity: 0, scale: 1.015 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: EASE }}
                className="absolute inset-0"
              >
                {shot ? (
                  <Image src={shot.src} alt={shot.alt} fill sizes="(min-width: 1280px) 544px, (min-width: 1024px) 45vw, 92vw" className="object-cover object-top" />
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center [background:radial-gradient(ellipse_60%_50%_at_50%_30%,rgba(176,179,252,0.12),transparent_70%)]">
                    <div className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-accent">PUKU {current.label.toUpperCase()}</div>
                    <div className="max-w-[360px] text-[15px] leading-[22px] text-ink-2">{current.blurb}</div>
                    <a href="https://puku.sh" target="_blank" rel="noopener noreferrer" className="text-[13px] leading-4 text-accent hover:underline">
                      Read more on puku.sh →
                    </a>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Secondary shots */}
          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
            {(
              [
                ["cli", "Puku CLI", "run infra from the terminal"],
                ["chat", "Puku Chat", "research with sources"],
              ] as const
            ).map(([id, name, rest]) => (
              <button key={id} type="button" data-puku-tile onClick={() => setTab(id)} className="group flex min-w-0 flex-col gap-2 text-left outline-none">
                <div
                  className={cn(
                    "relative aspect-[266/176] w-full overflow-hidden rounded-[10px] border transition-[border-color,transform] duration-300 ease-out group-hover:-translate-y-px group-focus-visible:border-accent",
                    tab === id ? "border-accent" : "border-line-strong group-hover:border-[var(--c-ink-4)]",
                  )}
                >
                  <Image src={SHOTS[id].src} alt={SHOTS[id].alt} fill sizes="(min-width: 1280px) 266px, (min-width: 640px) 45vw, 92vw" className="object-cover object-top" />
                </div>
                <div className="text-[13px] leading-4 text-ink-2">
                  {name} <span className="text-ink-3">· {rest}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Row>
  );
}
