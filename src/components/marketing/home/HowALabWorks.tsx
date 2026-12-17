"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Row } from "@/components/marketing/primitives";
import { CountUp, Reveal } from "@/components/motion";
import { useLenis } from "@/components/providers/SmoothScroll";
import { labSteps } from "@/data/marketing-home-b";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const EASE = [0.22, 1, 0.36, 1] as const;
const S = { fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/* Per-step chrome of the machine window. */
const STATUS = [
  { label: "Not started", pct: 0, color: "var(--c-ink-4)" },
  { label: "Starting…", pct: 100, color: "var(--c-success)" },
  { label: "Running 04:12", pct: 22, color: "var(--c-success)" },
  { label: "Running 17:48", pct: 88, color: "var(--c-success)" },
  { label: "Finished", pct: 100, color: "var(--c-accent)" },
];
const RAIL_ACTIVE = [0, 0, 2, 1, 0];

/* ------------------------------- Small icons ------------------------------- */

function CheckCircle({ delay = 0, size = 15 }: { delay?: number; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className="shrink-0" stroke="var(--c-success)" {...S}>
      <circle cx="12" cy="12" r="10" />
      <motion.path d="m9 12 2 2 4-4" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, ease: EASE, delay }} />
    </svg>
  );
}

function Spinner() {
  return (
    <motion.svg
      width="15"
      height="15"
      viewBox="0 0 24 24"
      aria-hidden
      className="shrink-0"
      animate={{ rotate: 360 }}
      transition={{ repeat: Infinity, duration: 1.1, ease: "linear" }}
    >
      <path d="M21 12a9 9 0 1 1-6.219-8.56" fill="none" stroke="var(--c-accent)" strokeWidth="2" strokeLinecap="round" />
    </motion.svg>
  );
}

function Idle() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden className="shrink-0">
      <circle cx="12" cy="12" r="9" fill="none" stroke="var(--c-ink-4)" strokeWidth="2" />
    </svg>
  );
}

const railIcons = [
  <svg key="panel" width="18" height="18" viewBox="0 0 24 24" aria-hidden stroke="var(--c-ink-3)" {...S}>
    <rect width="18" height="18" x="3" y="3" rx="2" />
    <path d="M12 3v18" />
  </svg>,
  <svg key="tree" width="18" height="18" viewBox="0 0 24 24" aria-hidden stroke="var(--c-ink-3)" {...S}>
    <rect width="6" height="6" x="16" y="16" rx="1" />
    <rect width="6" height="6" x="2" y="16" rx="1" />
    <rect width="6" height="6" x="9" y="2" rx="1" />
    <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8" />
  </svg>,
  <svg key="term" width="18" height="18" viewBox="0 0 24 24" aria-hidden stroke="var(--c-ink-3)" {...S}>
    <path d="m4 17 6-6-6-6M12 19h8" />
  </svg>,
  <svg key="puku" width="15" height="19" viewBox="0 0 38 48" aria-hidden>
    <defs>
      <linearGradient id="hlw-puku" x1="1.4" y1="2.2" x2="20.37" y2="53.22" gradientUnits="userSpaceOnUse">
        <stop stopColor="#0718D2" />
        <stop offset="0.48" stopColor="#D08BFF" />
        <stop offset="1" stopColor="#A4ABFF" />
      </linearGradient>
    </defs>
    <path
      d="M19 43.313C19 45.901 16.91 48 14.332 48H4.668C2.09 48 0 45.901 0 43.313V4.688C0 2.099 2.09 0 4.668 0H33.332C35.91 0 38 2.099 38 4.688V33.5C38 36.089 35.91 38.188 33.332 38.188H19V33.013C19 30.452 21.068 28.376 23.618 28.376C26.169 28.376 28.236 26.3 28.236 23.739V14.5C28.236 11.911 26.146 9.812 23.568 9.812H14.432C11.854 9.812 9.764 11.911 9.764 14.5V33.5C9.764 36.089 11.854 38.188 14.432 38.188H19V43.313Z"
      fill="url(#hlw-puku)"
    />
  </svg>,
  <svg key="cloud" width="18" height="18" viewBox="0 0 24 24" aria-hidden stroke="var(--c-ink-3)" {...S}>
    <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" />
  </svg>,
];

/* --------------------------------- Screens -------------------------------- */

const card =
  "w-full max-w-[480px] rounded-[14px] border border-line-strong bg-raised bg-origin-border shadow-[0_24px_64px_#00000080]";
const glow = { backgroundImage: "radial-gradient(ellipse 60% 45% at 50% 20%, color-mix(in srgb, var(--c-accent) 12%, transparent) 0%, color-mix(in srgb, var(--c-accent) 0%, transparent) 100%)" };

function PickScreen() {
  const labs = [
    { n: "01", name: "Shell basics", meta: "Passed", state: "done" },
    { n: "02", name: "Users and groups", meta: "Passed", state: "done" },
    { n: "03", name: "Introduction To jq", meta: "25 min", state: "next" },
    { n: "04", name: "Processes and signals", meta: "30 min", state: "todo" },
    { n: "05", name: "systemd services", meta: "35 min", state: "todo" },
  ];
  return (
    <div className={cn(card, "flex flex-col gap-4 p-[20px] sm:p-[24px]")} style={glow}>
      <div className="flex items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-3">MODULE 01</div>
          <div className="text-[18px] leading-[22px] font-medium text-ink">Linux For DevOps</div>
        </div>
        <div className="font-mono text-[11px] leading-[14px] text-ink-3">2 of 9 passed</div>
      </div>
      <div className="flex flex-col gap-2">
        {labs.map((l, i) => (
          <motion.div
            key={l.n}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35, ease: EASE, delay: 0.05 * i }}
            className={cn(
              "flex h-[42px] items-center gap-3 rounded-[8px] border bg-page pr-2 pl-[14px]",
              l.state === "next" ? "border-accent shadow-[0_0_0_4px_#B0B3FC1F]" : "border-line-strong",
            )}
          >
            <span className={cn("w-4 shrink-0 font-mono text-[11px] leading-[14px]", l.state === "next" ? "text-accent" : "text-ink-3")}>{l.n}</span>
            <span className={cn("min-w-0 grow truncate text-[13px] leading-4", l.state === "todo" ? "text-ink-3" : "text-ink")}>{l.name}</span>
            {l.state === "done" && <span className="rounded-[4px] bg-[color-mix(in_srgb,_var(--c-success)_12%,_transparent)] px-2 py-[3px] font-mono text-[11px] leading-[14px] text-success">{l.meta}</span>}
            {l.state === "next" && <span className="rounded-[4px] bg-accent px-2 py-[3px] font-mono text-[11px] leading-[14px] text-on-accent">Start · {l.meta}</span>}
            {l.state === "todo" && <span className="px-2 font-mono text-[11px] leading-[14px] text-ink-3">{l.meta}</span>}
          </motion.div>
        ))}
      </div>
    </div>
  );
}

function LaunchScreen() {
  const grid = [1, 0.6, 0.25, 0.25, 1, 0.6, 0.6, 0.25, 1];
  return (
    <div className={cn(card, "flex flex-col items-center gap-4 px-[20px] pt-[24px] pb-[20px] sm:gap-5 sm:px-[32px] sm:pt-[36px] sm:pb-[28px]")} style={glow}>
      <div className="relative flex size-[96px] shrink-0 items-center justify-center sm:size-[112px]">
        <motion.div
          className="absolute inset-0 rounded-full"
          style={{ backgroundImage: "conic-gradient(from 0deg at 50% 50%, color-mix(in srgb, var(--c-accent) 0%, transparent) 0%, var(--c-accent) 50%, color-mix(in srgb, var(--c-accent) 0%, transparent) 100%)" }}
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 3.2, ease: "linear" }}
        />
        <div className="absolute inset-[3px] rounded-full bg-raised" />
        <div className="absolute inset-[10px] rounded-full border border-dashed border-line-strong" />
        <div className="relative grid grid-cols-3 gap-1">
          {grid.map((o, i) => (
            <motion.div
              key={i}
              className="size-[10px] bg-accent"
              initial={{ opacity: o }}
              animate={{ opacity: [o, Math.max(0.2, 1.2 - o), o] }}
              transition={{ repeat: Infinity, duration: 2.4, delay: (i % 3) * 0.2 + Math.floor(i / 3) * 0.15, ease: "easeInOut" }}
            />
          ))}
        </div>
      </div>
      <div className="flex flex-col items-center gap-[6px] text-center">
        <div className="text-[18px] leading-6 font-medium text-ink sm:text-[20px]">Activating your machine</div>
        <div className="text-[14px] leading-[18px] text-ink-3">Installing Puku editor and jq…</div>
      </div>
      <div className="flex w-full flex-col gap-[10px]">
        <div className="flex items-center gap-[10px]">
          <CheckCircle delay={0.15} />
          <span className="grow text-[13px] leading-4 text-ink">Machine reserved</span>
          <span className="font-mono text-[11px] leading-[14px] text-ink-3">4s</span>
        </div>
        <div className="flex items-center gap-[10px]">
          <CheckCircle delay={0.35} />
          <span className="grow text-[13px] leading-4 text-ink">Ubuntu booted</span>
          <span className="font-mono text-[11px] leading-[14px] text-ink-3">9s</span>
        </div>
        <div className="flex items-center gap-[10px]">
          <Spinner />
          <span className="grow text-[13px] leading-4 text-ink">Installing Puku editor and jq</span>
        </div>
        <div className="flex items-center gap-[10px]">
          <Idle />
          <span className="grow text-[13px] leading-4 text-ink-3">Connecting terminal and cloud access</span>
        </div>
      </div>
      <div className="flex w-full flex-col gap-2">
        <div className="flex h-1 shrink-0 rounded-[2px] bg-line-strong">
          <motion.div
            className="h-1 rounded-[2px]"
            style={{ backgroundImage: "linear-gradient(90deg, color-mix(in srgb, var(--c-accent) 50%, transparent) 0%, var(--c-accent) 100%)" }}
            initial={{ width: 0 }}
            animate={{ width: "62%" }}
            transition={{ duration: 1.2, ease: EASE, delay: 0.1 }}
          />
        </div>
        <div className="flex justify-between font-mono text-[11px] leading-[14px] text-ink-3">
          <span>About 12 seconds left</span>
          <CountUp value={62} suffix="%" />
        </div>
      </div>
      <div className="text-center text-[12px] leading-4 text-ink-3">Lab time starts when the terminal connects.</div>
    </div>
  );
}

const TERM_LINES = [
  { t: "$ jq '.' users.json | head -4", c: "text-ink" },
  { t: "[", c: "text-ink-3" },
  { t: '  { "name": "Ayesha", "role": "admin" },', c: "text-ink-3" },
  { t: "$ jq -r '.[].name' users.json", c: "text-ink" },
  { t: "Ayesha", c: "text-success" },
  { t: "Tanvir", c: "text-success" },
  { t: "$ jq 'map(select(.role==\"admin\"))' users.json > admins.json", c: "text-ink" },
];

function TypingTerminal() {
  const reduce = useReducedMotion();
  const total = TERM_LINES.reduce((n, l) => n + l.t.length, 0);
  const [chars, setChars] = useState(reduce ? total : 0);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setChars((c) => (c >= total ? c : c + 2)), 22);
    return () => window.clearInterval(id);
  }, [reduce, total]);
  let left = chars;
  return (
    <div className="flex min-h-0 grow flex-col gap-[3px] overflow-hidden bg-terminal p-[14px] font-mono text-[11px] leading-[16px]" aria-label="Terminal">
      {TERM_LINES.map((l, i) => {
        if (left <= 0) return null;
        const shown = l.t.slice(0, left);
        const typing = left < l.t.length;
        left -= l.t.length;
        return (
          <div key={i} className={cn("break-all whitespace-pre-wrap", l.c)}>
            {shown}
            {typing && <span className="ml-px inline-block h-[12px] w-[6px] translate-y-[2px] animate-pulse bg-ink-2" />}
          </div>
        );
      })}
      {chars >= total && (
        <div className="text-ink">
          $ <span className="inline-block h-[12px] w-[6px] translate-y-[2px] animate-pulse bg-ink-2" />
        </div>
      )}
    </div>
  );
}

function GuideScreen() {
  return (
    <div className={cn(card, "flex max-w-[520px] flex-col overflow-hidden sm:h-[380px] sm:flex-row")}>
      <div className="flex shrink-0 flex-col gap-3 border-b border-line-strong p-[16px] sm:w-[44%] sm:border-r sm:border-b-0">
        <div className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-3">STEP 3 OF 6</div>
        <div className="text-[15px] leading-5 font-medium text-ink">Filter with select</div>
        <p className="text-[12px] leading-[18px] text-ink-3">Keep only the admins and save them to a new file. jq reads the array, filters it and prints JSON.</p>
        <div className="rounded-[6px] border border-line-strong bg-terminal px-[10px] py-2 font-mono text-[11px] leading-4 break-all text-accent">
          jq &apos;map(select(.role==&quot;admin&quot;))&apos;
        </div>
        <div className="hidden items-center gap-2 text-[12px] leading-4 text-ink-3 sm:mt-auto sm:flex">
          <div className="h-1 grow rounded-[2px] bg-line-strong">
            <motion.div className="h-1 rounded-[2px] bg-accent" initial={{ width: 0 }} animate={{ width: "50%" }} transition={{ duration: 0.9, ease: EASE }} />
          </div>
          3/6
        </div>
      </div>
      <TypingTerminal />
    </div>
  );
}

function CheckScreen() {
  const checks = ["users.json was downloaded", "jq is installed", "admins.json holds 1 user", "Output is valid JSON"];
  return (
    <div className={cn(card, "flex flex-col gap-5 p-[20px] sm:p-[28px]")} style={glow}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="text-[18px] leading-6 font-medium text-ink sm:text-[20px]">Checking your work</div>
          <div className="text-[13px] leading-4 text-ink-3">The grader inspects the machine itself.</div>
        </div>
        <div className="rounded-[4px] bg-[color-mix(in_srgb,_var(--c-success)_12%,_transparent)] px-2 py-[3px] font-mono text-[11px] leading-[14px] text-success">4 / 4</div>
      </div>
      <div className="flex flex-col gap-2">
        {checks.map((c, i) => (
          <motion.div
            key={c}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: EASE, delay: 0.25 * i }}
            className="flex h-[42px] items-center gap-[10px] rounded-[8px] border border-line-strong bg-page px-[14px]"
          >
            <CheckCircle delay={0.25 * i + 0.15} />
            <span className="grow truncate text-[13px] leading-4 text-ink">{c}</span>
            <span className="font-mono text-[11px] leading-[14px] text-ink-3">pass</span>
          </motion.div>
        ))}
      </div>
      <div className="flex justify-end">
        <span className="flex h-[36px] items-center rounded-[6px] bg-accent px-[14px] text-[13px] leading-4 font-medium text-on-accent">Check again</span>
      </div>
    </div>
  );
}

function FinishScreen() {
  return (
    <div className={cn(card, "flex flex-col items-center gap-5 px-[20px] py-[28px] text-center sm:px-[32px] sm:py-[36px]")} style={glow}>
      <motion.div
        initial={{ scale: 0.6, rotate: -20, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 16 }}
        className="flex size-[72px] items-center justify-center rounded-full border border-[color-mix(in_srgb,_var(--c-warning)_40%,_transparent)] bg-[color-mix(in_srgb,_var(--c-warning)_12%,_transparent)]"
      >
        <svg width="32" height="32" viewBox="0 0 24 24" aria-hidden stroke="var(--c-warning)" {...S}>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v8M9.5 10.5h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4" />
        </svg>
      </motion.div>
      <div className="flex flex-col items-center gap-[6px]">
        <div className="font-display text-[40px] leading-[44px] font-medium tracking-[-0.03em] text-warning">
          +<CountUp value={40} duration={1} />
        </div>
        <div className="text-[18px] leading-6 font-medium text-ink">Lab complete</div>
        <div className="text-[13px] leading-4 text-ink-3">Introduction To jq · 17 min · 4 of 4 checks</div>
      </div>
      <div className="flex gap-2">
        <span className="flex h-[36px] items-center rounded-[6px] border border-line-strong px-[14px] text-[13px] leading-4 text-ink">Back to module</span>
        <span className="flex h-[36px] items-center rounded-[6px] bg-accent px-[14px] text-[13px] leading-4 font-medium text-on-accent">Next lab →</span>
      </div>
    </div>
  );
}

const SCREENS = [PickScreen, LaunchScreen, GuideScreen, CheckScreen, FinishScreen];

/* --------------------------------- Section -------------------------------- */

/** Paper: "Row · How a lab works" (aKOG). Pinned on lg+ and scrubbed through the steps; clickable steps elsewhere. */
export default function HowALabWorks() {
  const [active, setActive] = useState(1);
  const [dark, setDark] = useState(true);
  const pinRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const stRef = useRef<ScrollTrigger | null>(null);
  const lenis = useLenis();

  const { scrollYProgress } = useScroll({ target: frameRef, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], [-30, 30]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = pinRef.current;
        if (!el) return;
        const n = labSteps.length;
        const toStep = (p: number) => Math.min(n - 1, Math.floor(p * n));
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top 64px", // pin directly under the 64px site nav; the section is sized to the viewport
          end: () => `+=${Math.round(window.innerHeight * 0.55 * n)}`,
          pin: true,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => setActive(toStep(self.progress)),
        });
        stRef.current = st;
        setActive(toStep(st.progress));
        return () => {
          stRef.current = null;
        };
      });
      return () => mm.revert();
    },
    { scope: pinRef },
  );

  const goTo = (i: number) => {
    const st = stRef.current;
    if (!st) {
      setActive(i);
      return;
    }
    const y = st.start + ((i + 0.5) / labSteps.length) * (st.end - st.start);
    if (lenis) lenis.scrollTo(y, { duration: 0.9 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  const Screen = SCREENS[active];
  const status = STATUS[active];

  return (
    <div ref={pinRef} className="bg-page lg:flex lg:h-[calc(100dvh-64px)] lg:flex-col lg:justify-center lg:pb-[var(--bar-reserve)] [--bar-reserve:80px]">
      <Row innerClassName="flex flex-col">
        <div className="flex flex-col lg:flex-row lg:gap-[40px] lg:pl-[32px] xl:gap-[56px] xl:pl-[56px]">
          {/* Left: copy + steps */}
          <div className="flex flex-col justify-center gap-[32px] px-[20px] pt-[64px] pb-[32px] md:px-[32px] lg:w-[360px] lg:shrink-0 lg:gap-[clamp(14px,3.5vh,40px)] lg:px-0 lg:py-[clamp(12px,3vh,32px)] xl:w-[400px]">
            <Reveal className="flex flex-col gap-[14px]">
              <h2 className="text-[clamp(32px,4.2vw+12px,44px)] lg:text-[clamp(26px,min(4.2vw,5.4vh),44px)] [@media(min-width:1024px)_and_(max-height:720px)]:text-[24px] leading-[1.09] font-medium tracking-[-0.03em] text-ink">
                Guide on the left.
                <br />
                Machine on the right.
              </h2>
              <p className="text-[17px] leading-[26px] text-ink-3 lg:text-[clamp(14px,2vh,17px)] lg:leading-[1.5] [@media(min-width:1024px)_and_(max-height:720px)]:hidden">One screen for everything a lab needs.</p>
            </Reveal>
            <ol className="flex flex-col lg:min-h-[min(345px,40vh)] [@media(min-width:1024px)_and_(max-height:720px)]:min-h-0" aria-label="How a lab works">
              {labSteps.map((s, i) => {
                const on = i === active;
                return (
                  <li key={s.title} className="flex gap-4 py-[14px] lg:py-[clamp(5px,1.3vh,14px)] [@media(min-width:1024px)_and_(max-height:720px)]:py-[4px]">
                    <div className="relative w-[2px] shrink-0 overflow-hidden rounded-[1px] bg-line-strong" aria-hidden>
                      <motion.div
                        className="absolute inset-x-0 top-0 bg-accent"
                        initial={false}
                        animate={{ height: on ? "100%" : "0%" }}
                        transition={{ duration: 0.45, ease: EASE }}
                      />
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <button
                        type="button"
                        onClick={() => goTo(i)}
                        aria-current={on ? "step" : undefined}
                        className={cn(
                          "text-left text-[16px] leading-[20px] [@media(min-width:1024px)_and_(max-height:720px)]:text-[14px] [@media(min-width:1024px)_and_(max-height:720px)]:leading-[18px] outline-none transition-colors duration-200 focus-visible:text-ink",
                          on ? "font-medium text-ink" : "text-ink-3 hover:text-ink-2",
                        )}
                      >
                        {s.title}
                      </button>
                      <AnimatePresence initial={false}>
                        {on && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: "auto", opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.35, ease: EASE }}
                            className="overflow-hidden"
                          >
                            <div className="flex flex-col gap-2 pt-2">
                              <p className="text-[15px] leading-[23px] text-ink-3 [@media(min-width:1024px)_and_(max-height:720px)]:text-[13px] [@media(min-width:1024px)_and_(max-height:720px)]:leading-[19px]">{s.body}</p>
                              {s.link && (
                                <div className="pt-1">
                                  <Link href={s.link.href} className="group inline-flex text-[14px] leading-[18px] text-accent hover:underline">
                                    {s.link.label}
                                  </Link>
                                </div>
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Right: machine mock */}
          <div
            ref={frameRef}
            className="relative mx-[12px] mb-[12px] flex min-w-0 grow basis-0 items-center justify-center self-center overflow-hidden rounded-[20px] p-[12px] sm:mx-[20px] sm:mb-[20px] sm:p-[24px] lg:mx-[24px] lg:my-[clamp(8px,2vh,24px)] lg:w-auto lg:p-[clamp(14px,3.5vh,40px)]"
            style={{
              backgroundImage:
                "radial-gradient(circle farthest-corner at 15% 10%, #2B3C40 0%, #2B3C4000 55%), radial-gradient(circle farthest-corner at 95% 95%, #3D3C63 0%, #3D3C6300 55%), linear-gradient(160deg, #1B2325 0%, var(--c-page) 70%)",
            }}
          >
            <motion.div aria-hidden style={{ y: bgY }} className="absolute inset-x-0 -top-[30px] -bottom-[30px] bg-[url(/assets/lab-stage.png)] bg-cover bg-center" />
            <Reveal
              y={24}
              className="relative flex h-[540px] w-full flex-col overflow-hidden rounded-[12px] border border-line-strong bg-page shadow-[0_24px_64px_#00000080] sm:h-[560px] lg:h-[min(580px,calc(100dvh-64px-var(--bar-reserve)-2*clamp(8px,2vh,24px)-2*clamp(14px,3.5vh,40px)))]"
            >
              {/* Top bar */}
              <div className="flex h-[44px] shrink-0 items-center justify-between gap-3 border-b border-line-strong bg-[var(--c-terminal)] pr-2 pl-4">
                <div className="flex min-w-0 items-center gap-[14px] sm:gap-[20px]">
                  <Image src="/assets/marketing/2Y0NCCYWQS3GHWC3E0PZX8215B.png" alt="Poridhi.io" width={96} height={16} className="h-4 w-[96px] shrink-0" />
                  <div className="hidden h-[20px] w-px shrink-0 bg-line-strong sm:block" />
                  <div className="hidden min-w-0 items-center gap-2 text-[13px] leading-4 sm:flex">
                    <span className="hidden text-ink-3 md:inline">Linux For DevOps</span>
                    <span className="hidden text-ink-3 md:inline">/</span>
                    <span className="truncate text-ink md:whitespace-normal">Introduction To jq</span>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-[10px]">
                  <div className="flex h-[32px] items-center gap-[10px] rounded-[6px] border border-line-strong bg-raised px-3">
                    <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden className="shrink-0" stroke={status.color} {...S}>
                      <circle cx="12" cy="13" r="8" />
                      <path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3" />
                    </svg>
                    <div className="flex flex-col gap-[3px]">
                      <div className="font-mono text-[12px] leading-[14px] whitespace-nowrap text-ink">{status.label}</div>
                      <div className="flex h-[3px] w-[90px] shrink-0 rounded-[2px] bg-line-strong">
                        <motion.div
                          className="h-[3px] rounded-[2px]"
                          animate={{ width: `${status.pct}%`, backgroundColor: status.color }}
                          transition={{ duration: 0.6, ease: EASE }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="hidden h-[32px] shrink-0 items-center gap-[2px] rounded-[6px] border border-line-strong bg-raised p-[2px] sm:flex">
                    <button
                      type="button"
                      aria-label="Light theme"
                      aria-pressed={!dark}
                      onClick={() => setDark(false)}
                      className={cn("flex size-[26px] items-center justify-center rounded-[4px] transition-colors", !dark && "bg-[var(--c-line)]")}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden stroke={dark ? "var(--c-ink-3)" : "var(--c-ink)"} {...S}>
                        <circle cx="12" cy="12" r="4" />
                        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
                      </svg>
                    </button>
                    <button
                      type="button"
                      aria-label="Dark theme"
                      aria-pressed={dark}
                      onClick={() => setDark(true)}
                      className={cn("flex size-[26px] items-center justify-center rounded-[4px] transition-colors", dark && "bg-[var(--c-line)]")}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden stroke={dark ? "var(--c-ink)" : "var(--c-ink-3)"} {...S}>
                        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex min-h-0 grow">
                {/* Rail */}
                <div className="hidden w-[52px] shrink-0 flex-col items-center justify-between border-r border-line-strong bg-[var(--c-terminal)] py-[10px] sm:flex">
                  <div className="flex flex-col gap-1">
                    {railIcons.map((icon, i) => (
                      <div
                        key={i}
                        className={cn(
                          "flex size-[40px] shrink-0 items-center justify-center rounded-[8px] transition-[background-color,opacity] duration-300",
                          RAIL_ACTIVE[active] === i ? "bg-on-accent opacity-100" : "opacity-30",
                        )}
                      >
                        {icon}
                      </div>
                    ))}
                  </div>
                  <div className="flex size-[40px] shrink-0 items-center justify-center rounded-[8px] border border-[#FF919640] opacity-30">
                    <svg width="17" height="17" viewBox="0 0 24 24" aria-hidden stroke="var(--c-danger)" {...S}>
                      <path d="M12 2v10M18.4 6.6a9 9 0 1 1-12.77.04" />
                    </svg>
                  </div>
                </div>

                {/* Stage */}
                <div className="flex min-w-0 grow items-center justify-center overflow-hidden p-[12px] [background:radial-gradient(circle,rgba(238,238,229,0.07)_1px,transparent_1.5px)_0px_0px/20px_20px_rgb(16,17,15)] sm:p-[20px]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={active}
                      initial={{ opacity: 0, y: 12, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.98 }}
                      transition={{ duration: 0.3, ease: EASE }}
                      className="flex w-full origin-center justify-center [@media(min-width:1024px)_and_(max-height:800px)]:scale-[0.86] [@media(min-width:1024px)_and_(max-height:640px)]:scale-[0.72]"
                    >
                      <Screen />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </Row>
    </div>
  );
}
