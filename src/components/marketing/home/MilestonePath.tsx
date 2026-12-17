"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Row } from "@/components/marketing/primitives";
import { Magnetic, Reveal } from "@/components/motion";
import { milestoneModules, type MilestoneModule } from "@/data/marketing-home-b";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const EASE = [0.22, 1, 0.36, 1] as const;
const ZOOMS = [80, 90, 100, 110, 120];

const strokeProps = { fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function GridIcon({ color }: { color: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden className="shrink-0" stroke={color} {...strokeProps}>
      <rect width="7" height="7" x="3" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="3" rx="1" />
      <rect width="7" height="7" x="14" y="14" rx="1" />
      <rect width="7" height="7" x="3" y="14" rx="1" />
    </svg>
  );
}

function CanvasIcon({ color }: { color: string }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden className="shrink-0" stroke={color} {...strokeProps}>
      <rect width="8" height="8" x="3" y="3" rx="2" />
      <path d="M7 11v4a2 2 0 0 0 2 2h4" />
      <rect width="8" height="8" x="13" y="13" rx="2" />
    </svg>
  );
}

function MilestoneCard({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3 rounded-[12px] border border-accent bg-raised px-[20px] py-[18px]", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex h-[24px] items-center rounded-[6px] border border-accent px-2 text-[12px] leading-4 text-accent">Milestone 1 of 4</div>
        <div className="font-mono text-[11px] leading-[14px] text-accent">IN PROGRESS</div>
      </div>
      <div className="text-[18px] leading-[22px] font-medium text-ink">Containers and Kubernetes</div>
      <div className="text-[13px] leading-4 text-ink-3">4 modules · 89 labs · AI interview</div>
      <div className="flex flex-col gap-[6px]">
        <div className="flex h-1 shrink-0 rounded-[2px] bg-[var(--c-line)]">
          <motion.div
            className="h-1 rounded-[2px] bg-accent"
            initial={{ width: 0 }}
            whileInView={{ width: "38%" }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: EASE, delay: 0.3 }}
          />
        </div>
        <div className="text-[12px] leading-4 text-ink-3">1 of 4 modules done · 38%</div>
      </div>
    </div>
  );
}

function StatusPill({ m }: { m: MilestoneModule }) {
  if (m.status === "passed")
    return <div className="shrink-0 rounded-[4px] bg-[color-mix(in_srgb,_var(--c-success)_12%,_transparent)] px-2 py-[3px] font-mono text-[11px] leading-[14px] text-success">{m.meta}</div>;
  if (m.status === "next")
    return <div className="shrink-0 rounded-[4px] bg-accent px-2 py-[3px] font-mono text-[11px] leading-[14px] text-on-accent">{m.meta}</div>;
  return <div className="shrink-0 px-2 py-[3px] font-mono text-[11px] leading-[14px] text-ink-3">{m.meta}</div>;
}

function InterviewRow({ className }: { className?: string }) {
  return (
    <div
      data-mp-row
      className={cn("flex h-[44px] w-full items-center gap-3 rounded-[8px] border border-[#3A3B6B] bg-accent-tint pr-2 pl-[14px]", className)}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden className="shrink-0" stroke="var(--c-accent)" {...strokeProps}>
        <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
        <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
      </svg>
      <div className="min-w-0 grow basis-0 truncate text-[13px] leading-4 text-ink">Milestone AI interview</div>
      <div className="hidden shrink-0 px-2 py-[3px] font-mono text-[11px] leading-[14px] text-ink-3 sm:block">Opens after module 04</div>
    </div>
  );
}

/** Paper: "Row · Milestone path" (aUM0). Interactive milestone canvas; tree line draws on scroll. */
export default function MilestonePath() {
  const [view, setView] = useState<"canvas" | "grid">("canvas");
  const [zoomIdx, setZoomIdx] = useState(2);
  const [selected, setSelected] = useState("02");
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], [-30, 30]);

  const active = milestoneModules.find((m) => m.n === selected) ?? milestoneModules[1];
  const zoom = ZOOMS[zoomIdx];

  useGSAP(
    () => {
      if (view !== "canvas") return;
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const tl = gsap.timeline({
          scrollTrigger: { trigger: canvasRef.current, start: "top 85%", end: "center 55%", scrub: 0.6 },
        });
        tl.fromTo("[data-mp-path]", { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: "none", duration: 1 });
        tl.from("[data-mp-row]", { x: -14, opacity: 0, ease: "power2.out", duration: 0.4, stagger: 0.12 }, 0.25);
      });
      return () => mm.revert();
    },
    { scope: canvasRef, dependencies: [view], revertOnUpdate: true },
  );

  const rows = milestoneModules.map((m) => {
    const isSel = m.n === selected;
    const muted = m.status === "locked";
    return (
      <button
        key={m.n}
        type="button"
        data-mp-row
        onClick={() => setSelected(m.n)}
        aria-pressed={isSel}
        className={cn(
          "flex h-[44px] w-full items-center gap-3 rounded-[8px] border bg-raised pr-2 pl-[14px] text-left outline-none transition-[border-color,box-shadow,transform] duration-200 ease-out hover:-translate-y-px focus-visible:border-accent",
          isSel ? "border-accent shadow-[0_0_0_4px_#B0B3FC1F]" : "border-line-strong hover:border-[var(--c-ink-4)]",
        )}
      >
        <div className={cn("w-4 shrink-0 font-mono text-[11px] leading-[14px]", isSel ? "text-accent" : "text-ink-3")}>{m.n}</div>
        <div className={cn("min-w-0 grow basis-0 truncate text-[13px] leading-4", muted && !isSel ? "text-ink-3" : "text-ink")}>{m.name}</div>
        <StatusPill m={m} />
      </button>
    );
  });

  return (
    <Row innerClassName="flex flex-col">
      {/* Head */}
      <div className="flex flex-col gap-[20px] px-[20px] pt-[36px] pb-[24px] md:flex-row md:items-end md:justify-between md:px-[32px] xl:px-[40px]">
        <Reveal className="flex flex-col gap-[10px]">
          <div className="flex items-center gap-2">
            <div className="size-[6px] shrink-0 bg-accent" />
            <div className="font-mono text-[12px] leading-4 tracking-[0.08em] text-ink-3">INSIDE A LAB GROUP</div>
          </div>
          <h2 className="text-[clamp(20px,1.2vw+15px,24px)] leading-[1.25] font-medium tracking-[-0.015em] text-ink">
            See the whole milestone. Start the next module.
          </h2>
        </Reveal>
        <Reveal delay={0.08} className="flex shrink-0 gap-2">
          <Magnetic>
            <Link
              href="/app/lab-groups/kubernetes-aws-devops"
              className="flex h-[36px] items-center rounded-[6px] bg-accent px-[14px] text-[13px] leading-4 font-medium text-on-accent transition-[background-color,box-shadow] duration-200 hover:bg-accent-hover btn-sheen"
            >
              Open a lab group
            </Link>
          </Magnetic>
          <Link
            href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress"
            className="flex h-[36px] items-center rounded-[6px] border border-line-strong px-[14px] text-[13px] leading-4 text-ink transition-colors duration-200 hover:border-[var(--c-ink-4)] hover:bg-raised"
          >
            See the canvas
          </Link>
        </Reveal>
      </div>

      {/* Preview frame */}
      <div
        ref={wrapRef}
        className="relative mx-[12px] flex justify-center overflow-hidden rounded-[20px] p-[12px] sm:mx-[20px] sm:p-[24px] lg:mx-[24px] lg:px-[40px] lg:py-[56px]"
      >
        <motion.div
          aria-hidden
          style={{ y: bgY }}
          className="absolute inset-x-0 -top-[30px] -bottom-[30px] bg-[url(/assets/milestone.png)] bg-cover bg-center"
        />
        <Reveal y={24} className="relative flex w-full flex-col overflow-hidden rounded-[12px] border border-line-strong bg-page shadow-[0_24px_60px_#0A0A1473] lg:h-[640px]">
          {/* Window bar */}
          <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line-strong px-[16px] py-[14px] lg:h-[80px] lg:py-0 lg:pr-[24px] lg:pl-[28px]">
            <div className="flex min-w-0 items-center gap-[14px] lg:gap-[20px]">
              <Link href="/library" aria-label="Back to lab groups" className="shrink-0 rounded-[4px] transition-transform duration-200 hover:-translate-x-0.5">
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden stroke="var(--c-accent)" {...strokeProps}>
                  <path d="m12 19-7-7 7-7M19 12H5" />
                </svg>
              </Link>
              <div className="flex min-w-0 flex-col gap-[6px]">
                <div className="truncate text-[17px] leading-6 font-medium text-ink sm:text-[20px]">Containers and Kubernetes</div>
                <div className="flex min-w-0 items-center gap-2 text-[13px] leading-4 whitespace-nowrap text-ink-3">
                  <span className="hidden sm:inline">Lab groups</span>
                  <span className="hidden sm:inline">/</span>
                  <span className="truncate">Kubernetes and AWS for DevOps Engineers</span>
                  <span>/</span>
                  <span className="text-accent">Milestone 1</span>
                </div>
              </div>
            </div>
            <div className="hidden shrink-0 gap-3 md:flex">
              <div role="tablist" aria-label="View" className="flex h-[40px] items-center gap-[2px] rounded-[6px] border border-line-strong bg-raised p-[3px]">
                {(["grid", "canvas"] as const).map((v) => {
                  const on = view === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      role="tab"
                      aria-selected={on}
                      onClick={() => setView(v)}
                      className="relative flex h-[32px] items-center gap-2 rounded-[4px] px-3 text-[13px] leading-4 outline-none focus-visible:ring-1 focus-visible:ring-accent"
                    >
                      {on && <motion.span layoutId="mp-view-pill" className="absolute inset-0 rounded-[4px] bg-[var(--c-line)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
                      <span className="relative flex items-center gap-2">
                        {v === "grid" ? <GridIcon color={on ? "var(--c-ink)" : "var(--c-ink-3)"} /> : <CanvasIcon color={on ? "var(--c-ink)" : "var(--c-ink-3)"} />}
                        <span className={on ? "text-ink" : "text-ink-3"}>{v === "grid" ? "Grid" : "Canvas"}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="hidden h-[40px] items-center rounded-[6px] border border-line-strong bg-raised lg:flex">
                <button
                  type="button"
                  aria-label="Zoom out"
                  disabled={zoomIdx === 0}
                  onClick={() => setZoomIdx((z) => Math.max(0, z - 1))}
                  className="flex h-full w-[40px] shrink-0 items-center justify-center rounded-l-[6px] transition-colors hover:bg-pill disabled:opacity-40"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden stroke="var(--c-ink-3)" {...strokeProps}>
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3M8 11h6" />
                  </svg>
                </button>
                <div className="w-[64px] shrink-0 text-center font-mono text-[13px] leading-4 text-ink tabular-nums" aria-live="polite">
                  {zoom}%
                </div>
                <button
                  type="button"
                  aria-label="Zoom in"
                  disabled={zoomIdx === ZOOMS.length - 1}
                  onClick={() => setZoomIdx((z) => Math.min(ZOOMS.length - 1, z + 1))}
                  className="flex h-full w-[40px] shrink-0 items-center justify-center rounded-r-[6px] transition-colors hover:bg-pill disabled:opacity-40"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden stroke="var(--c-ink-3)" {...strokeProps}>
                    <circle cx="11" cy="11" r="8" />
                    <path d="m21 21-4.3-4.3M11 8v6M8 11h6" />
                  </svg>
                </button>
              </div>
              <Link
                href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress"
                aria-label="Open full screen"
                className="hidden size-[40px] shrink-0 items-center justify-center rounded-[6px] border border-line-strong bg-raised transition-colors hover:border-[var(--c-ink-4)] lg:flex"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden stroke="var(--c-ink-3)" {...strokeProps}>
                  <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Canvas */}
          <div
            ref={canvasRef}
            className="relative min-h-0 grow overflow-hidden [background:radial-gradient(circle,rgba(238,238,229,0.09)_1px,transparent_1.5px)_0px_0px/24px_24px]"
          >
            <div
              className="h-full origin-top transition-transform duration-300 ease-out"
              style={{ transform: zoom === 100 ? undefined : `scale(${zoom / 100})` }}
            >
              <AnimatePresence mode="wait" initial={false}>
                {view === "canvas" ? (
                  <motion.div
                    key="canvas"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex flex-col gap-[20px] p-[16px] sm:p-[24px] lg:gap-[62px] lg:px-0 lg:pt-[86px] lg:pb-0 lg:pl-[32px] xl:pl-[56px]"
                  >
                    <div className="flex flex-col gap-[16px] lg:flex-row lg:items-center lg:gap-0">
                      <MilestoneCard className="w-full lg:w-[300px] lg:shrink-0" />
                      <svg width="114" height="324" viewBox="0 0 114 324" aria-hidden className="hidden shrink-0 lg:block">
                        <path
                          data-mp-path
                          pathLength={1}
                          strokeDasharray="1"
                          d="M0 162H64M64 22V302M64 22H114M64 92H114M64 162H114M64 232H114M64 302H114"
                          fill="none"
                          stroke="var(--c-ink-4)"
                          strokeWidth="1.5"
                        />
                      </svg>
                      <div className="flex flex-col gap-[10px] border-l border-[var(--c-ink-4)] pl-[14px] lg:w-[420px] lg:shrink-0 lg:gap-[26px] lg:border-l-0 lg:pl-0">
                        {rows}
                        <InterviewRow />
                      </div>
                    </div>
                    <NextUp text={active.nextUp} className="lg:ml-[96px] lg:w-[640px] xl:ml-[184px]" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="grid"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex h-full flex-col gap-[20px] p-[16px] sm:p-[24px] lg:p-[40px]"
                  >
                    <div className="grid grid-cols-1 gap-[12px] sm:grid-cols-2 lg:grid-cols-3">
                      <MilestoneCard className="sm:col-span-2 lg:col-span-1 lg:row-span-2" />
                      {milestoneModules.map((m) => (
                        <button
                          key={m.n}
                          type="button"
                          onClick={() => setSelected(m.n)}
                          aria-pressed={m.n === selected}
                          className={cn(
                            "flex flex-col gap-3 rounded-[12px] border bg-raised p-[16px] text-left transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-px",
                            m.n === selected ? "border-accent shadow-[0_0_0_4px_#B0B3FC1F]" : "border-line-strong hover:border-[var(--c-ink-4)]",
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className={cn("font-mono text-[11px] leading-[14px]", m.n === selected ? "text-accent" : "text-ink-3")}>Module {m.n}</span>
                            <StatusPill m={m} />
                          </div>
                          <span className="text-[15px] leading-5 font-medium text-ink">{m.name}</span>
                        </button>
                      ))}
                      <InterviewRow className="h-auto py-[16px] sm:col-span-2 lg:col-span-2" />
                    </div>
                    <NextUp text={active.nextUp} className="lg:mt-auto" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </Reveal>
      </div>
    </Row>
  );
}

function NextUp({ text, className }: { text: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-[14px] gap-y-[10px] rounded-[12px] border border-line-strong bg-raised p-[12px] shadow-[0_16px_32px_#00000066] sm:flex-nowrap lg:h-[56px] lg:py-0 lg:pr-2 lg:pl-[18px]",
        className,
      )}
    >
      <div className="shrink-0 font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-3">NEXT UP</div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={text}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
          className="min-w-0 basis-full truncate text-[14px] leading-[18px] text-ink sm:basis-0 sm:grow"
        >
          {text}
        </motion.div>
      </AnimatePresence>
      <div className="flex shrink-0 gap-[14px]">
        <Link
          href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops"
          className="flex h-[40px] items-center rounded-[6px] border border-line-strong px-[14px] text-[13px] leading-4 text-ink transition-colors hover:border-[var(--c-ink-4)] hover:bg-pill"
        >
          Open module
        </Link>
        <Link
          href="/lab/introduction-to-jq?state=ready"
          className="group flex h-[40px] items-center gap-1 rounded-[6px] bg-accent px-4 text-[13px] leading-4 font-medium text-on-accent transition-colors hover:bg-accent-hover"
        >
          Continue
        </Link>
      </div>
    </div>
  );
}
