"use client";

import Image from "next/image";
import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useEffect, useRef, useState } from "react";
import { Row, CornerDots, lineGridBg } from "@/components/marketing/primitives";
import { cn } from "@/lib/cn";
import { DitherBackdrop } from "./DitherBackdrop";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const STEPS = ["Read the guide", "Run commands", "Check my work", "Get a hint", "Finish the lab"] as const;
const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------ Terminal script ----------------------------- */

type Line = { cmd?: string; out?: string; tone?: "ok" | "muted" | "warn" };
const BASE: Line[] = [
  { cmd: "jq --version" },
  { out: "jq-1.7.1" },
  { cmd: "jq '.[0]' instances.json" },
  { out: '{\n  "id": "i-0a91f3c2",\n  "state": "running",\n  "tags": { "Name": "web-1" }\n}' },
  { cmd: `jq -r '.[] | select(.state=="running") | .tags.Name' instances.json` },
  { out: "web-1" },
  { out: "web-2" },
  { out: "worker-1" },
];
const CHECK: Line[] = [
  { cmd: "poridhi check" },
  { out: "✓ jq is installed", tone: "ok" },
  { out: "✓ names.txt has 3 running instances", tone: "ok" },
  { out: "✓ report.csv is valid CSV", tone: "ok" },
];
const FINISH: Line[] = [{ cmd: "poridhi finish" }, { out: "Lab complete · +40 coins · VM stopped", tone: "ok" }];

function scriptFor(step: number): Line[] {
  if (step === 2) return [...BASE, ...CHECK];
  if (step === 4) return [...BASE, ...CHECK, ...FINISH];
  return BASE;
}

function Prompt() {
  return (
    <>
      <span className="text-success">ubuntu@lab</span>
      <span className="text-ink-3">:~$</span>{" "}
    </>
  );
}

/** Types commands character by character, then prints their output. */
function TypingTerminal({ lines, play }: { lines: Line[]; play: boolean }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0); // fully shown lines
  const [chars, setChars] = useState(0); // chars typed of the current command
  const bodyRef = useRef<HTMLDivElement>(null);

  // When the script grows (check/finish), continue from where we are; when it shrinks, clamp.
  useEffect(() => {
    setShown((s) => Math.min(s, lines.length));
  }, [lines]);

  useEffect(() => {
    if (!play) return;
    if (reduce) {
      setShown(lines.length);
      return;
    }
    if (shown >= lines.length) return;
    const line = lines[shown];
    if (line.cmd && chars < line.cmd.length) {
      const t = setTimeout(() => setChars((c) => c + 1), 18 + Math.random() * 30);
      return () => clearTimeout(t);
    }
    const t = setTimeout(
      () => {
        setShown((s) => s + 1);
        setChars(0);
      },
      line.cmd ? 260 : 90,
    );
    return () => clearTimeout(t);
  }, [play, shown, chars, lines, reduce]);

  useEffect(() => {
    const el = bodyRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [shown, chars]);

  const current = lines[shown];
  const typing = play && current?.cmd ? current.cmd.slice(0, chars) : null;

  return (
    <div ref={bodyRef} className="no-scrollbar flex grow flex-col gap-[6px] overflow-y-auto px-4 py-[20px] font-mono text-[12px] leading-[20px] md:px-5 md:text-[14px] md:leading-[22px]" data-lenis-prevent>
      {lines.slice(0, shown).map((l, i) =>
        l.cmd ? (
          <div key={i} className="break-all text-ink">
            <Prompt />
            {l.cmd}
          </div>
        ) : (
          <div key={i} className={cn("whitespace-pre-wrap", l.tone === "ok" ? "text-success" : "text-ink-3")}>
            {l.out}
          </div>
        ),
      )}
      <div className="break-all text-ink">
        <Prompt />
        {typing}
        <span className="ml-px inline-block h-[1.05em] w-[0.55em] translate-y-[2px] animate-pulse bg-ink/80" />
      </div>
    </div>
  );
}

/* ---------------------------------- Guide ----------------------------------- */

function Code({ children }: { children: React.ReactNode }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="flex flex-col overflow-hidden rounded-[8px] border border-line-strong">
      <div className="flex justify-between border-b border-line-strong bg-raised px-3 py-[6px] font-mono text-[11px] leading-[14px] text-ink-3">
        <span>bash</span>
        <button
          type="button"
          onClick={() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 1400);
          }}
          className="transition-colors hover:text-ink"
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <div className="no-scrollbar overflow-x-auto bg-[var(--c-terminal)] p-3">
        <div className="font-mono text-[13px] leading-[20px] whitespace-pre text-ink">{children}</div>
      </div>
    </div>
  );
}

function H({ children, active }: { children: React.ReactNode; active?: boolean }) {
  return (
    <div className={cn("mt-2 border-b pb-2 transition-colors duration-300", active ? "border-accent" : "border-line-strong")}>
      <div className="text-[19px] leading-[24px] font-semibold text-ink">{children}</div>
    </div>
  );
}

const ac = "font-mono text-[13px] text-accent";

function Guide({ step }: { step: number }) {
  return (
    <div className="flex flex-col gap-4 px-5 pt-[28px] pb-[40px] md:px-[32px]">
      <div className="text-[clamp(22px,3vw,28px)] leading-[1.2] font-semibold tracking-[-0.02em] text-ink">Introduction To jq</div>
      <p className="text-[14px] leading-[23px] text-ink-2">
        This lab shows how to read, filter and reshape JSON on the command line with <span className={ac}>jq</span>, using instance data the way a cloud CLI returns it.
      </p>
      <div className="flex flex-col gap-2">
        <div className="relative h-[170px] overflow-hidden rounded-[8px] border border-line-strong bg-[var(--c-terminal)]">
          <svg viewBox="0 0 434 170" className="absolute inset-0 h-full w-full" aria-hidden>
            <rect x="14" y="14" width="406" height="142" rx="6" fill="none" stroke="var(--c-ink-4)" strokeDasharray="4 4" />
            <text x="26" y="32" fontFamily="TX-02, monospace" fontSize="10" fill="var(--c-ink-3)">ubuntu@lab VM</text>
            <rect x="30" y="64" width="96" height="44" rx="6" fill="var(--c-raised)" stroke="var(--c-ink-4)" />
            <text x="78" y="84" fontFamily="TX-02, monospace" fontSize="10" textAnchor="middle" fill="var(--c-ink)">instances</text>
            <text x="78" y="98" fontFamily="TX-02, monospace" fontSize="10" textAnchor="middle" fill="var(--c-ink-3)">.json</text>
            <motion.path d="M126 86h38M160 82l5 4-5 4" fill="none" stroke="var(--c-ink-3)" strokeWidth="1.2" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.6 }} />
            <rect x="168" y="58" width="100" height="56" rx="6" fill="var(--c-on-accent)" stroke="var(--c-accent)" />
            <text x="218" y="82" fontFamily="TX-02, monospace" fontSize="12" textAnchor="middle" fill="var(--c-accent)">jq</text>
            <text x="218" y="98" fontFamily="TX-02, monospace" fontSize="9" textAnchor="middle" fill="var(--c-ink-3)">select · map</text>
            <motion.path d="M268 86h38M302 82l5 4-5 4" fill="none" stroke="var(--c-ink-3)" strokeWidth="1.2" initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }} transition={{ duration: 0.6, delay: 0.4 }} />
            <rect x="310" y="44" width="96" height="34" rx="6" fill="var(--c-raised)" stroke="var(--c-ink-4)" />
            <text x="358" y="65" fontFamily="TX-02, monospace" fontSize="10" textAnchor="middle" fill="var(--c-ink)">names.txt</text>
            <rect x="310" y="94" width="96" height="34" rx="6" fill="var(--c-raised)" stroke="var(--c-ink-4)" />
            <text x="358" y="115" fontFamily="TX-02, monospace" fontSize="10" textAnchor="middle" fill="var(--c-ink)">report.csv</text>
          </svg>
        </div>
        <div className="text-center text-[12px] leading-4 text-ink-3">Figure 1 · JSON in, filtered text and CSV out</div>
      </div>

      <AnimatePresence>
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="overflow-hidden"
          >
            <div className="flex gap-3 rounded-[8px] border border-accent/60 bg-accent-tint px-[14px] py-[10px]">
              <span className="text-[13px] leading-[20px] font-semibold text-accent">Hint</span>
              <span className="text-[13px] leading-[20px] text-ink-2">
                Pipe into <span className={ac}>@csv</span> after building an array: <span className={ac}>[.id, .state]</span>.
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <H>Prerequisites</H>
      <ul className="flex flex-col gap-[6px] text-[14px] leading-[22px] text-ink-2">
        <li className="flex gap-[10px]">
          <span className="text-ink-3">•</span>Basic shell commands (cd, ls, cat)
        </li>
        <li className="flex flex-wrap gap-x-[10px]">
          <span className="text-ink-3">•</span>A file called <span className={ac}>instances.json</span> in your home folder
        </li>
      </ul>

      <H active={step === 1}>1. Install jq</H>
      <p className="text-[14px] leading-[23px] text-ink-2">Install it from the package manager and confirm the version.</p>
      <Code>
        sudo apt-get install -y jq
        <br />
        jq --version
      </Code>

      <H active={step === 1}>2. Pick the running instances</H>
      <p className="text-[14px] leading-[23px] text-ink-2">
        <span className={ac}>select()</span> keeps only items that match. Save the names to a file so they can be checked.
      </p>
      <Code>
        {`jq -r '.[] | select(.state=="running")`}
        <br />
        {`  | .tags.Name' instances.json > names.txt`}
      </Code>
      <div className="flex gap-3 rounded-[8px] border border-line-strong bg-raised px-[14px] py-[10px]">
        <span className="text-[13px] leading-[20px] font-semibold text-warning">Note</span>
        <span className="text-[13px] leading-[20px] text-ink-2">The -r flag prints raw strings, without quotes.</span>
      </div>

      <H>3. Useful filters</H>
      <div className="flex flex-col overflow-hidden rounded-[8px] border border-line-strong text-[13px] leading-4">
        {[
          ["Filter", "What it does"],
          [".[]", "Loop over an array"],
          ["select(f)", "Keep items where f is true"],
          ["@csv", "Format a row as CSV"],
        ].map(([a, b], i) => (
          <div key={a} className={cn("flex", i === 0 ? "bg-raised" : "", i < 3 && "border-b border-line-strong")}>
            <div className={cn("w-[120px] shrink-0 px-3 py-2 sm:w-[150px]", i === 0 ? "text-ink-3" : "font-mono text-accent")}>{a}</div>
            <div className={cn("grow basis-0 px-3 py-2", i === 0 ? "text-ink-3" : "text-ink-2")}>{b}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------------- Mock ----------------------------------- */

const RAIL = [
  <svg key="0" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" /><path d="M12 3v18" /></svg>,
  <svg key="1" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="6" height="6" x="16" y="16" rx="1" /><rect width="6" height="6" x="2" y="16" rx="1" /><rect width="6" height="6" x="9" y="2" rx="1" /><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3M12 12V8" /></svg>,
  <svg key="2" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m4 17 6-6-6-6M12 19h8" /></svg>,
  <svg key="3" viewBox="0 0 38 48" aria-hidden style={{ width: 15, height: 19 }}><defs><linearGradient id="puku-rail-g" x1="1.4" y1="2.2" x2="20.37" y2="53.22" gradientUnits="userSpaceOnUse"><stop stopColor="#0718D2" /><stop offset="0.48" stopColor="#D08BFF" /><stop offset="1" stopColor="#A4ABFF" /></linearGradient></defs><path d="M19 43.313C19 45.901 16.91 48 14.332 48H4.668C2.09 48 0 45.901 0 43.313V4.688C0 2.099 2.09 0 4.668 0H33.332C35.91 0 38 2.099 38 4.688V33.5C38 36.089 35.91 38.188 33.332 38.188H19V33.013C19 30.452 21.068 28.376 23.618 28.376C26.169 28.376 28.236 26.3 28.236 23.739V14.5C28.236 11.911 26.146 9.812 23.568 9.812H14.432C11.854 9.812 9.764 11.911 9.764 14.5V33.5C9.764 36.089 11.854 38.188 14.432 38.188H19V43.313Z" fill="url(#puku-rail-g)" /></svg>,
  <svg key="4" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" /></svg>,
];

function LabMock({ step, play }: { step: number; play: boolean }) {
  const [tab, setTab] = useState(0);
  const [pane, setPane] = useState<"guide" | "terminal">("terminal");
  useEffect(() => {
    setPane(step === 0 || step === 3 ? "guide" : "terminal");
  }, [step]);

  return (
    <div className="relative flex h-[560px] w-full max-w-[1040px] flex-col overflow-hidden rounded-[12px] border border-line-strong bg-page shadow-[0_30px_80px_#14143C73] md:h-[600px] lg:h-[660px]">
      {/* Top bar */}
      <div className="flex h-[44px] shrink-0 items-center justify-between gap-3 border-b border-line-strong bg-[var(--c-terminal)] pr-2 pl-4">
        <div className="flex min-w-0 items-center gap-[20px]">
          <Image src="/assets/logo.png" alt="Poridhi" width={96} height={16} className="hidden h-4 w-[96px] sm:block" />
          <div className="hidden h-[20px] w-px shrink-0 bg-line-strong sm:block" />
          <div className="flex min-w-0 items-center gap-2 text-[13px] leading-4">
            <span className="hidden text-ink-3 md:inline">Linux For DevOps</span>
            <span className="hidden text-ink-3 md:inline">/</span>
            <span className="truncate text-ink">Introduction To jq</span>
          </div>
        </div>
        <div className="flex items-center gap-[10px]">
          <div className="flex h-8 items-center gap-[10px] rounded-[6px] border border-line-strong bg-raised px-3">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--c-success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="12" cy="13" r="8" />
              <path d="M12 9v4l2 2M5 3 2 6M22 6l-3-3" />
            </svg>
            <div className="flex flex-col gap-[3px]">
              <div className="font-mono text-[12px] leading-[14px] text-ink">1h 24m left</div>
              <div className="h-[3px] w-[70px] rounded-[2px] bg-line-strong sm:w-[90px]">
                <motion.div className="h-[3px] rounded-[2px] bg-success" initial={{ width: 0 }} whileInView={{ width: "70%" }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE, delay: 0.3 }} />
              </div>
            </div>
          </div>
          <div className="hidden h-8 items-center gap-[2px] rounded-[6px] border border-line-strong bg-raised p-[2px] sm:flex">
            <span className="flex size-[26px] items-center justify-center rounded-[4px] text-ink-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            </span>
            <span className="flex size-[26px] items-center justify-center rounded-[4px] bg-[var(--c-line)] text-ink">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
              </svg>
            </span>
          </div>
        </div>
      </div>

      {/* Mobile pane switch (guide / terminal) */}
      <div className="flex shrink-0 border-b border-line-strong bg-[var(--c-terminal)] p-1 md:hidden" role="tablist" aria-label="Lab panes">
        {(["guide", "terminal"] as const).map((p) => (
          <button
            key={p}
            role="tab"
            aria-selected={pane === p}
            onClick={() => setPane(p)}
            className={cn("relative h-8 grow rounded-[4px] text-[13px] capitalize transition-colors", pane === p ? "text-ink" : "text-ink-3")}
          >
            {pane === p && <motion.span layoutId="livelab-pane" className="absolute inset-0 rounded-[4px] bg-raised" />}
            <span className="relative">{p === "guide" ? "Lab guide" : "Terminal"}</span>
          </button>
        ))}
      </div>

      <div className="flex min-h-0 grow">
        {/* Rail */}
        <div className="hidden w-[52px] shrink-0 flex-col items-center justify-between border-r border-line-strong bg-[var(--c-terminal)] py-[10px] md:flex">
          <div className="flex flex-col gap-1">
            {RAIL.map((icon, i) => (
              <span key={i} className={cn("flex size-10 items-center justify-center rounded-[8px] transition-colors", i === 2 ? "bg-on-accent text-accent" : "text-ink-3 hover:bg-raised hover:text-ink")}>
                {icon}
              </span>
            ))}
          </div>
          <span className="flex size-10 items-center justify-center rounded-[8px] border border-[#FF919640] text-danger">
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M12 2v10M18.4 6.6a9 9 0 1 1-12.77.04" />
            </svg>
          </span>
        </div>

        {/* Guide */}
        <div className={cn("min-w-0 shrink-0 flex-col overflow-hidden border-r border-line-strong bg-page md:flex md:w-[340px] lg:w-[500px]", pane === "guide" ? "flex w-full" : "hidden")}>
          <div className="flex h-[44px] shrink-0 items-center justify-between border-b border-line-strong px-[20px]">
            <div className="flex items-center gap-2 text-[13px] leading-4 text-ink">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--c-ink-3)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
                <path d="M14 2v4a2 2 0 0 0 2 2h4M10 9H8M16 13H8M16 17H8" />
              </svg>
              Lab guide
            </div>
            <div className="flex items-center gap-[6px] text-[12px] leading-4 text-ink-3">
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
              </svg>
              Expand
            </div>
          </div>
          <div className="no-scrollbar min-h-0 grow overflow-y-auto" data-lenis-prevent>
            <Guide step={step} />
          </div>
        </div>

        {/* Terminal */}
        <div className={cn("min-w-0 grow flex-col bg-[var(--c-terminal)] md:flex", pane === "terminal" ? "flex" : "hidden")}>
          <div className="flex h-[44px] shrink-0 items-center justify-between gap-2 border-b border-line-strong px-3">
            <div className="no-scrollbar flex min-w-0 items-center gap-1 overflow-x-auto">
              {["Terminal", "Puku editor", "Load balancer"].map((t, i) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(i)}
                  className={cn("relative flex h-8 shrink-0 items-center gap-2 rounded-[6px] px-3 text-[13px] leading-4 whitespace-pre transition-colors", tab === i ? "text-ink" : "text-ink-3 hover:text-ink-2")}
                >
                  {tab === i && <motion.span layoutId="livelab-tab" className="absolute inset-0 rounded-[6px] border border-line-strong bg-raised" transition={{ type: "spring", stiffness: 420, damping: 36 }} />}
                  {i === 0 && <span className="relative size-[6px] rounded-full bg-success" />}
                  <span className="relative">{t}</span>
                </button>
              ))}
              <span className="hidden size-8 shrink-0 items-center justify-center text-ink-3 lg:flex">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <path d="M12 5v14M5 12h14" />
                </svg>
              </span>
            </div>
            <div className="hidden shrink-0 items-center gap-2 font-mono text-[12px] leading-4 text-ink-3 sm:flex">
              <span className="size-[6px] animate-pulse-dot rounded-full bg-success" />
              VM running
            </div>
          </div>
          {tab === 0 ? (
            <TypingTerminal lines={scriptFor(step)} play={play} />
          ) : (
            <div className="flex grow flex-col items-center justify-center gap-2 p-6 text-center">
              <div className="font-mono text-[12px] text-ink-3">{tab === 1 ? "~/lab/report.sh" : "lb.lab.internal:80"}</div>
              <div className="text-[14px] text-ink-2">{tab === 1 ? "Puku editor opens your lab files with AI help." : "3 backends healthy · round robin"}</div>
            </div>
          )}
          <div className="flex h-[28px] shrink-0 items-center justify-between gap-3 border-t border-line-strong px-4 font-mono text-[11px] leading-[14px] text-ink-3">
            <span className="truncate">ubuntu 22.04 · 2 vCPU · 4 GB</span>
            <span className="hidden truncate lg:inline">Lab time counts only while the VM runs</span>
          </div>
        </div>
      </div>

      {/* Finish celebration */}
      <AnimatePresence>
        {step === 4 && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ delay: 0.4, duration: 0.45, ease: EASE }}
            className="absolute right-4 bottom-12 left-4 flex items-center gap-3 rounded-[10px] border border-success-line bg-success-tint px-4 py-3 shadow-[0_16px_40px_#00000080] sm:left-auto"
            role="status"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--c-success)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="12" cy="12" r="10" />
              <motion.path d="m8 12 3 3 5-6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ delay: 0.7, duration: 0.4 }} />
            </svg>
            <div className="flex flex-col">
              <span className="text-[14px] leading-[18px] font-medium text-ink">Lab finished</span>
              <span className="font-mono text-[12px] leading-4 text-success">+40 coins · streak 6 days</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* --------------------------------- Section ---------------------------------- */

/** M01 · Row · Live lab — dithered card with a working lab mock and step chips. */
export default function LiveLab() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const mockRef = useRef<HTMLDivElement>(null);
  const inView = useInView(sectionRef, { margin: "-20% 0px -20% 0px" });
  const [step, setStep] = useState(1);
  const [auto, setAuto] = useState(true);

  // Autoplay through the steps while the band is on screen.
  useEffect(() => {
    if (!auto || !inView) return;
    const t = setTimeout(() => setStep((s) => (s + 1) % STEPS.length), step === 1 ? 9000 : 6000);
    return () => clearTimeout(t);
  }, [auto, inView, step]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          cardRef.current,
          { scale: 0.94, borderRadius: 40 },
          { scale: 1, borderRadius: 24, ease: "none", scrollTrigger: { trigger: sectionRef.current, start: "top 95%", end: "top 25%", scrub: 0.6 } },
        );
        gsap.fromTo(
          mockRef.current,
          { y: 60, rotateX: 8, transformPerspective: 1400 },
          { y: 0, rotateX: 0, ease: "none", scrollTrigger: { trigger: sectionRef.current, start: "top 90%", end: "top 20%", scrub: 0.6 } },
        );
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <Row id="live-lab" innerClassName={cn("flex flex-col items-center gap-[32px] px-3 pt-[40px] pb-[32px] sm:px-6 md:pt-[56px] md:pb-[40px] xl:px-[40px]", lineGridBg)}>
      <div ref={sectionRef} className="flex w-full flex-col items-center gap-[32px]">
        <div
          ref={cardRef}
          className="relative flex w-full items-center justify-center overflow-hidden rounded-[24px] bg-accent p-3 will-change-transform sm:p-6 lg:min-h-[800px] lg:px-[40px] lg:py-[70px]"
        >
          <DitherBackdrop />
          <div ref={mockRef} className="relative flex w-full justify-center">
            <LabMock step={step} play={inView || step > 0} />
          </div>
        </div>

        <div className="no-scrollbar -mx-3 flex max-w-[calc(100%+24px)] items-center gap-2 overflow-x-auto px-3 sm:mx-0 sm:max-w-full sm:flex-wrap sm:justify-center sm:px-0" role="tablist" aria-label="Lab steps">
          {STEPS.map((s, i) => (
            <button
              key={s}
              type="button"
              role="tab"
              aria-selected={step === i}
              onClick={() => {
                setStep(i);
                setAuto(false);
              }}
              className={cn(
                "relative flex h-10 shrink-0 items-center overflow-hidden rounded-full border px-[14px] text-[14px] leading-[18px] transition-[border-color,background-color,color] duration-200",
                step === i ? "border-accent bg-[var(--c-raised)] text-ink" : "border-line-strong bg-raised text-ink-3 hover:border-[var(--c-ink-4)] hover:text-ink-2",
              )}
            >
              {step === i && auto && (
                <motion.span
                  key={`p${i}`}
                  aria-hidden
                  className="absolute inset-y-0 left-0 bg-accent/10"
                  initial={{ width: "0%" }}
                  animate={{ width: inView ? "100%" : "0%" }}
                  transition={{ duration: (i === 1 ? 9 : 6) - 0.1, ease: "linear" }}
                />
              )}
              <span className="relative">{s}</span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setAuto((a) => !a)}
            aria-label={auto ? "Pause the walkthrough" : "Play the walkthrough"}
            className="flex size-10 shrink-0 items-center justify-center rounded-full border border-line-strong text-ink-3 transition-colors hover:border-[var(--c-ink-4)] hover:text-ink"
          >
            {auto ? (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <rect x="6" y="5" width="4" height="14" rx="1" />
                <rect x="14" y="5" width="4" height="14" rx="1" />
              </svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M7 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 7 5.5Z" />
              </svg>
            )}
          </button>
        </div>
      </div>
      <CornerDots side="left" colors={["bg-accent", "bg-success"]} />
      <CornerDots side="right" colors={["bg-warning", "bg-[#2496ED]"]} />
    </Row>
  );
}
