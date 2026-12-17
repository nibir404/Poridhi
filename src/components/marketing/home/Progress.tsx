"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Row } from "@/components/marketing/primitives";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { cn } from "@/lib/cn";
import { progressTerminal } from "@/data/marketing-home-c";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const EASE = [0.22, 1, 0.36, 1] as const;

function Flame({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <path
        d="M12 22c4 0 7-3 7-7 0-3-2-5-3-7-1 2-2 3-3 3 0-3-1-6-4-9 0 4-4 6-4 12 0 5 3 8 7 8Z"
        fill="none"
        stroke="var(--c-danger)"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DashboardMock() {
  const reduce = useReducedMotion();
  return (
    <div className="relative flex h-[440px] w-full max-w-[700px] shrink-0 flex-col overflow-hidden rounded-[12px] border border-line-strong bg-page shadow-[0_24px_60px_#0A1E0F73] sm:h-[476px]">
      {/* Top bar */}
      <div className="flex h-[52px] shrink-0 items-center justify-between gap-[12px] border-b border-line-strong bg-[var(--c-terminal)] pl-[16px] pr-[12px] sm:pl-[20px] sm:pr-[16px]">
        <Image
          src="/assets/marketing/2Y0NCCYWQS3GHWC3E0PZX8215B.png"
          alt="Poridhi.io"
          width={104}
          height={18}
          sizes="104px"
          className="h-[18px] w-[104px] shrink-0 object-fill"
        />
        <div className="flex min-w-0 items-center gap-[8px]">
          <div className="hidden h-[32px] items-center gap-[8px] rounded-[16px] border border-[#3E5A45] bg-[var(--c-success-tint)] pl-[10px] pr-[4px] sm:flex">
            <span className="relative flex size-[7px] shrink-0">
              <span className="absolute inset-0 animate-ping rounded-[4px] bg-success opacity-60 motion-reduce:hidden" />
              <span className="relative size-[7px] rounded-[4px] bg-success" />
            </span>
            <span className="whitespace-pre text-[12px] leading-[16px] text-ink">Lab 04 running</span>
            <span className="hidden font-mono text-[11px] leading-[14px] text-ink-3 md:inline">1h 12m</span>
            <span className="flex h-[24px] items-center rounded-[12px] bg-success px-[9px] text-[11px] font-semibold leading-[14px] text-[var(--c-terminal)]">
              Back
            </span>
          </div>
          <div className="hidden h-[32px] items-center gap-[12px] rounded-[7px] px-[10px] md:flex">
            <div className="flex items-center gap-[5px]">
              <Flame size={14} />
              <span className="font-mono text-[12px] leading-[16px] text-ink">6</span>
            </div>
            <div className="flex items-center gap-[5px]">
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden className="shrink-0">
                <circle cx="12" cy="12" r="8" fill="none" stroke="var(--c-warning)" strokeWidth="2" />
                <path d="M12 8v8M9.5 10.5h5" fill="none" stroke="var(--c-warning)" strokeWidth="2" />
              </svg>
              <span className="font-mono text-[12px] leading-[16px] text-ink">1,240</span>
            </div>
          </div>
          <div className="flex size-[32px] shrink-0 items-center justify-center rounded-[7px]">
            <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
              <path
                d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0"
                fill="none"
                stroke="var(--c-ink-2)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="flex size-[30px] shrink-0 items-center justify-center rounded-[15px] bg-accent text-[12px] font-semibold leading-[16px] text-on-accent">
            IA
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex flex-col gap-[18px] px-[16px] pt-[24px] sm:px-[28px]">
        <div className="flex items-end justify-between gap-[40px]">
          <div className="flex min-w-0 flex-col gap-[8px]">
            <span className="text-[13px] leading-[16px] text-ink-3">Wednesday · 17 Dec</span>
            <span className="text-[22px] font-medium leading-[28px] tracking-[-0.02em] text-ink sm:text-[26px] sm:leading-[32px]">
              Good evening, Imtiaz
            </span>
            <span className="text-[15px] leading-[18px] text-ink-2">Two labs left before your first AI exam.</span>
          </div>
          <div className="hidden shrink-0 items-center gap-[16px] rounded-[12px] border border-line-strong bg-raised px-[16px] py-[14px] sm:flex">
            <div className="flex flex-col gap-[2px]">
              <div className="flex items-center gap-[6px]">
                <Flame size={16} />
                <span className="text-[18px] font-semibold leading-[22px] text-ink">6 days</span>
              </div>
              <span className="text-[12px] leading-[16px] text-ink-3">One lab today keeps it going</span>
            </div>
          </div>
        </div>

        <div className="flex min-h-0 overflow-hidden rounded-[14px] border border-line-strong bg-raised">
          <div className="flex grow basis-0 flex-col gap-[18px] px-[20px] pb-[26px] pt-[28px] sm:px-[28px]">
            <div className="flex items-center gap-[8px]">
              <span className="size-[7px] shrink-0 rounded-[4px] bg-success" />
              <span className="text-[12px] leading-[16px] text-success">Your machine is still running</span>
            </div>
            <div className="flex flex-col gap-[6px]">
              <span className="text-[13px] leading-[16px] text-ink-3">Linux For DevOps · Module 1 · Lab 04</span>
              <span className="text-[22px] font-medium leading-[28px] tracking-[-0.01em] text-ink sm:text-[26px] sm:leading-[32px]">
                File permissions and umask
              </span>
            </div>
            <div className="flex w-full max-w-[220px] flex-col gap-[8px]">
              <div className="h-[6px] shrink-0 overflow-hidden rounded-[3px] bg-[var(--c-line)]">
                <motion.div
                  className="h-[6px] rounded-[3px] bg-accent"
                  initial={{ width: reduce ? "60%" : "0%" }}
                  whileInView={{ width: "60%" }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, ease: EASE, delay: 0.3 }}
                />
              </div>
              <span className="text-[12px] leading-[16px] text-ink-2">3 of 5 checks passing · about 12 min left</span>
            </div>
            <div className="mt-[4px] flex items-center gap-[12px]">
              <Link
                href="/lab/introduction-to-jq?state=terminal"
                className="group/resume flex h-[42px] items-center gap-[8px] rounded-[9px] bg-accent px-[18px] transition-[filter,transform] hover:-translate-y-px hover:brightness-105"
              >
                <span className="text-[14px] font-medium leading-[18px] text-on-accent">Resume lab</span>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  aria-hidden
                  className="transition-transform group-hover/resume:translate-x-[2px]"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="var(--c-on-accent)" strokeWidth="2.2" strokeLinecap="round" />
                </svg>
              </Link>
            </div>
          </div>

          <div className="hidden w-[300px] shrink-0 flex-col border-l border-line-strong bg-[var(--c-terminal)] md:flex">
            <div className="flex h-[36px] shrink-0 items-center gap-[8px] border-b border-line-strong px-[14px]">
              <span className="size-[7px] shrink-0 rounded-[4px] bg-success" />
              <span className="text-[12px] leading-[16px] text-ink-2">Terminal</span>
              <span className="grow basis-0" />
              <span className="font-mono text-[11px] leading-[14px] text-ink-3">10.0.4.12</span>
            </div>
            <Stagger gap={0.12} className="flex grow basis-0 flex-col gap-[5px] px-[16px] py-[14px]">
              {progressTerminal.map((line, i) => (
                <StaggerItem
                  key={i}
                  className={cn(
                    "font-mono text-[12px] leading-[18px]",
                    line.tone === "ink-2" && "text-ink-2",
                    line.tone === "success" && "text-success",
                    line.tone === "warning" && "text-warning",
                    !line.tone && "text-ink-3",
                  )}
                >
                  {line.prompt}
                  {line.prompt ? <span className="text-ink">{line.text}</span> : line.text}
                </StaggerItem>
              ))}
              <StaggerItem className="font-mono text-[12px] leading-[18px] text-ink-3">
                ubuntu@lab:~$ <span className="animate-pulse text-ink motion-reduce:animate-none">▍</span>
              </StaggerItem>
            </Stagger>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Progress() {
  const stageRef = useRef<HTMLDivElement>(null);
  const mockRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ target: stageRef, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], [-30, 30]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          mockRef.current,
          { scale: 0.94, rotateX: 8, transformOrigin: "50% 100%" },
          {
            scale: 1,
            rotateX: 0,
            ease: "none",
            scrollTrigger: { trigger: stageRef.current, start: "top bottom", end: "center 55%", scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: stageRef },
  );

  return (
    <Row innerClassName="flex flex-col items-center gap-[40px] px-[20px] py-[64px] md:px-[32px] lg:flex-row lg:py-[96px] xl:px-[56px]">
      <Reveal className="flex w-full shrink-0 flex-col gap-[16px] lg:w-[300px]">
        <div className="flex items-center gap-[8px]">
          <span className="size-[6px] shrink-0 rounded-[3px] bg-accent" />
          <span className="font-mono text-[12px] leading-[16px] tracking-[0.08em] text-ink-3">MY PROGRESS</span>
        </div>
        <h2 className="text-[clamp(34px,6vw,44px)] font-medium leading-[1.09] tracking-[-0.03em] text-ink">
          Always know your next lab.
        </h2>
        <p className="text-[16px] leading-[24px] text-ink-3">
          Pick up where you left off, see every milestone and module, and track lab time and coins.
        </p>
      </Reveal>

      <div
        ref={stageRef}
        className="relative flex w-full min-w-0 items-center justify-center overflow-hidden rounded-[20px] bg-[#7FB98C] p-[16px] [perspective:1200px] sm:p-[40px] lg:h-[590px] lg:grow lg:px-[32px] lg:py-0 xl:w-[800px] xl:shrink-0 xl:grow-0 xl:px-[50px]"
      >
        <motion.div
          aria-hidden
          style={{ y: bgY, backgroundImage: "url(/assets/marketing/47KSMS1AZJBPTFYDH1N21WMNDC.png)" }}
          className="absolute inset-x-0 -inset-y-[30px] bg-cover bg-center"
        />
        <div ref={mockRef} className="relative flex w-full justify-center will-change-transform">
          <DashboardMock />
        </div>
      </div>
    </Row>
  );
}
