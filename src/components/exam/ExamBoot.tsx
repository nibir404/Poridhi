"use client";

import { AnimatePresence, motion } from "framer-motion";
import { FileCheck2, FileText, Lightbulb, MessageSquare, Server } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { cn } from "@/lib/cn";
import { exam } from "@/data/exam";
import { EASE, Penguin, PukuMark, TimerIcon, useGoState } from "./parts";

const tips = [
  { t: "Checks read the machine, not your file", d: (
    <>
      Run your script, then press Run checks <span className="font-mono text-ink-3">⌘↵</span>. A script you never ran still fails.
    </>
  ) },
  { t: "Ask AI Chat to explain, not to write", d: <>Your prompts are part of the review. Explaining an error scores better than pasting a fix.</> },
  { t: "Make it safe to run twice", d: <>Hidden checks run your script a second time. Check before you create.</> },
];

/** Shared slim top bar for full-screen exam screens. */
export function ExamContext() {
  return (
    <div className="flex min-w-0 items-center gap-[14px]">
      <Link href="/app" aria-label="Poridhi home" className="shrink-0">
        <Image src="/assets/logo.png" alt="Poridhi" width={86} height={14} className="h-[14px] w-auto" priority />
      </Link>
      <span className="h-5 w-px shrink-0 bg-line max-sm:hidden" />
      <div className="flex min-w-0 items-center gap-2 text-[13px] leading-4">
        <span className="whitespace-nowrap text-ink-3 max-md:hidden">{exam.course}</span>
        <span className="text-ink-4 max-md:hidden">/</span>
        <span className="truncate text-ink max-sm:hidden">{exam.title}</span>
        <span className="shrink-0 rounded-[2px] bg-on-accent px-[6px] py-[2px] font-mono text-[10px] leading-3 tracking-[0.06em] text-accent">AI EXAM</span>
      </div>
    </div>
  );
}

export function ExamBoot({ next = "build" }: { next?: string }) {
  const go = useGoState();
  const [shown, setShown] = useState(0);
  const [phase, setPhase] = useState<"booting" | "ready">("booting");
  const [tip, setTip] = useState(0);

  useEffect(() => {
    if (shown < 6) {
      const t = window.setTimeout(() => setShown((s) => s + 1), shown === 0 ? 250 : 380);
      return () => window.clearTimeout(t);
    }
    const t = window.setTimeout(() => setPhase("ready"), 2600);
    return () => window.clearTimeout(t);
  }, [shown]);
  useEffect(() => {
    const t = window.setInterval(() => setTip((i) => (i + 1) % tips.length), 4200);
    return () => window.clearInterval(t);
  }, []);

  const ready = phase === "ready";
  const lines: { time: string; text: string; cls: string }[] = [
    { time: "0.84s", text: "ubuntu 22.04 · 2 vCPU · 4 GB · 10.0.4.12", cls: "text-ink-2" },
    { time: "5.91s", text: "✓ machine up", cls: "text-success" },
    { time: "7.02s", text: "copied TASK.md, setup_team.sh, REFLECTION.md", cls: "text-ink-2" },
    { time: "8.40s", text: "✓ 6 visible checks · 4 hidden checks loaded", cls: "text-success" },
    ready ? { time: "11.3s", text: "✓ Puku editor ready", cls: "text-success" } : { time: "9.15s", text: "◐ starting Puku editor…", cls: "text-accent" },
    ready ? { time: "12.0s", text: "✓ AI Chat connected", cls: "text-success" } : { time: " --- ", text: "connect AI Chat", cls: "text-ink-4" },
  ];

  const stages = [
    { label: "Machine", sub: "6s", Icon: Server, state: "done" },
    { label: "Task + checks", sub: "3s", Icon: FileCheck2, state: "done" },
    { label: "Puku editor", sub: ready ? "2s" : "starting", Icon: null, state: ready ? "done" : "active" },
    { label: "AI Chat", sub: ready ? "1s" : "next", Icon: MessageSquare, state: ready ? "done" : "next" },
  ] as const;

  return (
    <div className="flex min-h-dvh flex-col bg-window">
      <header className="flex h-11 shrink-0 items-center gap-3 border-b border-line bg-terminal px-4">
        <ExamContext />
        <div className="ml-auto flex h-8 items-center gap-2 rounded-[2px] border border-line px-3">
          <TimerIcon className={cn("size-3.5", ready ? "text-success" : "text-ink-3")} />
          <span className="font-mono text-[12px] text-ink-2">
            30:00<span className="max-sm:hidden"> · {ready ? "starts when you enter" : "starts when ready"}</span>
          </span>
        </div>
      </header>

      <main
        className="flex flex-1 flex-col items-center justify-center gap-7 px-4 py-10 sm:p-8"
        style={{ backgroundImage: "radial-gradient(ellipse 60% 45% at 50% 42%, color-mix(in srgb, var(--c-accent) 10%, transparent) 0%, #00000000 70%)" }}
      >
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="flex flex-col items-center gap-[10px] text-center">
          <div className="flex items-center gap-2 rounded-[14px] border border-line bg-card py-1 pr-[10px] pl-[6px]">
            <span className="flex size-[18px] items-center justify-center rounded-[5px] bg-[#E9E5D3]">
              <Penguin full={false} className="h-[13px] w-[11px]" />
            </span>
            <span className="text-[12px] leading-4 text-ink-2">{exam.title} · AI exam</span>
          </div>
          <AnimatePresence mode="wait">
            <motion.h1 key={phase} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} className="text-[24px] leading-[30px] font-medium tracking-[-0.02em] text-ink sm:text-[30px] sm:leading-9">
              {ready ? "Your machine is ready" : "Getting your machine ready"}
            </motion.h1>
          </AnimatePresence>
          <p className="text-[14px] leading-[18px] text-ink-3">{ready ? "Your 30 minutes start when you enter the exam." : "About 15 seconds. Your 30 minutes start when it's ready."}</p>
        </motion.div>

        {/* Machine window */}
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: EASE, delay: 0.1 }}
          className="w-full max-w-[760px] overflow-hidden rounded-[2px] border border-line bg-terminal shadow-[0_24px_60px_#00000073,0_0_0_1px_#B0B3FC0F]"
        >
          <div className="flex h-10 items-center gap-[10px] border-b border-line px-[14px]">
            <div className="flex gap-[6px]">
              {[0, 1, 2].map((i) => (
                <span key={i} className="size-[9px] rounded-full bg-line" />
              ))}
            </div>
            <span className="flex-1 font-mono text-[11px] leading-[14px] text-ink-3">{exam.host}</span>
            <span className="flex items-center gap-[6px]">
              <span className={cn("size-[7px] rounded-full", ready ? "bg-success animate-pulse-dot" : "animate-pulse bg-warning")} />
              <span className="font-mono text-[11px] leading-[14px] text-ink-2">{ready ? "ready" : "booting"}</span>
            </span>
          </div>
          <div className="flex min-h-[188px] flex-col gap-[6px] px-4 pt-4 pb-[18px] font-mono text-[11px] leading-[18px] sm:px-[18px] sm:text-[12px]">
            {lines.slice(0, shown).map((l, i) => (
              <motion.div key={l.text} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.25 }} className="truncate text-ink-3">
                [{l.time.padStart(6, " ")}] <span className={l.cls}>{l.text}</span>
                {i === shown - 1 && !ready && <span className="ml-1 inline-block h-3 w-[7px] translate-y-0.5 animate-pulse bg-ink-3" />}
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Pipeline */}
        <div className="grid w-full max-w-[760px] grid-cols-2 gap-4 sm:flex sm:items-center sm:gap-0">
          {stages.map((s, i) => (
            <div key={s.label} className="flex items-center sm:contents">
              <div className="flex items-center gap-2">
                <motion.span
                  animate={s.state === "active" ? { scale: [1, 1.08, 1] } : { scale: 1 }}
                  transition={s.state === "active" ? { repeat: Infinity, duration: 1.6 } : undefined}
                  className={cn(
                    "flex size-[30px] shrink-0 items-center justify-center rounded-full border transition-colors duration-500",
                    s.state === "done" && "border-success-line bg-success-tint text-success",
                    s.state === "active" && "border-accent bg-on-accent text-accent",
                    s.state === "next" && "border-dashed border-line-strong text-ink-3",
                  )}
                >
                  {s.Icon ? <s.Icon className="size-3.5" strokeWidth={2} /> : <PukuMark className="h-[15px] w-3" />}
                </motion.span>
                <div className="flex flex-col">
                  <span className={cn("text-[12px] leading-4", s.state === "next" ? "text-ink-3" : "text-ink")}>{s.label}</span>
                  <span className={cn("font-mono text-[10px] leading-3", s.state === "done" ? "text-success" : s.state === "active" ? "text-accent" : "text-ink-4")}>{s.sub}</span>
                </div>
              </div>
              {i < stages.length - 1 && (
                <div className="relative mx-3 hidden h-[2px] flex-1 overflow-hidden rounded-[1px] bg-line-strong sm:block">
                  <motion.div
                    className={cn("absolute inset-y-0 left-0", i < 1 || ready ? "bg-success" : "bg-accent")}
                    initial={{ width: 0 }}
                    animate={{ width: i < 1 || ready ? "100%" : i === 1 ? "55%" : "0%" }}
                    transition={{ duration: 0.9, ease: EASE, delay: 0.3 + i * 0.2 }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Smart tip */}
        <div className="flex w-full max-w-[760px] items-center gap-[14px] rounded-[2px] border border-line bg-card px-4 py-[14px]">
          <span className="flex size-[34px] shrink-0 items-center justify-center rounded-[2px] bg-warning-tint text-warning">
            <Lightbulb className="size-4" strokeWidth={2} />
          </span>
          <div className="relative min-h-[34px] flex-1 overflow-hidden">
            <AnimatePresence mode="wait">
              <motion.div key={tip} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }} className="flex flex-col gap-0.5">
                <span className="text-[13px] leading-4 font-medium text-ink">{tips[tip].t}</span>
                <span className="text-[12px] leading-4 text-ink-2">{tips[tip].d}</span>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex items-center gap-[6px] max-xs:hidden">
            {tips.map((_, i) => (
              <button key={i} aria-label={`Tip ${i + 1}`} onClick={() => setTip(i)} className={cn("h-[6px] rounded-[3px] transition-all duration-300", i === tip ? "w-4 bg-accent" : "w-[6px] bg-line-strong hover:bg-ink-4")} />
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          {ready ? (
            <motion.div key="go" initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="flex flex-col items-center gap-2">
              <Button variant="primary" className="px-5 text-[14px]" onClick={() => go(next)}>
                Enter exam · start timer
              </Button>
              <span className="text-[12px] text-ink-3">Machine held for 5 minutes</span>
            </motion.div>
          ) : (
            <motion.button key="read" onClick={() => go(next)} exit={{ opacity: 0 }} className="group flex flex-wrap items-center justify-center gap-2">
              <FileText className="size-3.5 text-accent" strokeWidth={2} />
              <span className="text-[13px] leading-4 text-accent underline-offset-4 group-hover:underline">Read the task while you wait</span>
              <span className="text-[12px] leading-4 text-ink-3">· doesn&apos;t start the timer</span>
            </motion.button>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
