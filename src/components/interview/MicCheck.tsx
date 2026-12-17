"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { micDevices } from "@/data/interview";
import { Btn, I, Kicker, useStateHref } from "./parts";
import { TopBar } from "./TopBar";

const SEGMENTS = 12;

/** Fake mic level: smooth noise that mostly hovers around 7/12 segments. */
function useFakeLevel() {
  const [level, setLevel] = useState(7);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    let t = 0;
    const id = window.setInterval(() => {
      t += 1;
      const speech = Math.sin(t / 3) * 2 + Math.sin(t / 1.3) * 1.2 + Math.random() * 1.6;
      setLevel(Math.max(2, Math.min(SEGMENTS, Math.round(6.4 + speech))));
    }, 90);
    return () => window.clearInterval(id);
  }, [reduce]);
  return level;
}

function DeviceSelect() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(micDevices[0]);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  return (
    <div ref={ref} className="relative">
      <button
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-[30px] items-center gap-[6px] rounded-[2px] border border-line bg-window px-[10px] text-[12px] leading-4 text-ink-2 transition-colors hover:border-line-strong"
      >
        <span className="max-w-[130px] truncate xs:max-w-none">{value}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} className="flex">
          <I.Chevron />
        </motion.span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 z-20 mt-1 w-56 rounded-[2px] border border-line bg-raised p-1 shadow-xl shadow-black/50"
          >
            {micDevices.map((d) => (
              <li key={d}>
                <button
                  role="option"
                  aria-selected={d === value}
                  onClick={() => {
                    setValue(d);
                    setOpen(false);
                  }}
                  className={cn("flex h-8 w-full items-center justify-between rounded-[2px] px-2 text-left text-[12px]", d === value ? "bg-pill text-ink" : "text-ink-2 hover:bg-pill")}
                >
                  {d}
                  {d === value && <I.Check size={12} />}
                </button>
              </li>
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

/** I03 · Mic check — full-screen shell. */
export function MicCheck() {
  const level = useFakeLevel();
  const href = useStateHref();
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setPlaying(false), 1800);
    return () => window.clearTimeout(t);
  }, [playing]);

  return (
    <div className="flex min-h-dvh flex-col bg-window">
      <TopBar right={<span className="hidden text-[13px] leading-4 text-ink-3 sm:inline">Clock starts with the first question</span>} />
      <main className="flex grow items-center justify-center px-4 py-10">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} className="flex w-full max-w-[520px] flex-col gap-[22px]">
          <div className="flex flex-col gap-[6px]">
            <h1 className="text-[24px] leading-[30px] font-medium text-ink">Quick sound check</h1>
            <p className="text-[14px] leading-[21px] text-ink-3">Say something like &quot;testing, one two&quot;. You should see the bar move.</p>
          </div>

          <div className="flex flex-col gap-[14px] rounded-[2px] border border-line bg-card p-[18px]">
            <div className="flex items-center gap-[10px]">
              <I.Mic />
              <span className="grow basis-0 text-[14px] leading-[18px] text-ink">Microphone</span>
              <DeviceSelect />
            </div>
            <div className="flex h-[10px] shrink-0 gap-[3px]" role="meter" aria-label="Microphone level" aria-valuemin={0} aria-valuemax={SEGMENTS} aria-valuenow={level}>
              {Array.from({ length: SEGMENTS }).map((_, i) => (
                <span key={i} className={cn("grow basis-0 rounded-[2px] transition-colors duration-100", i < level ? "bg-success" : "bg-[var(--c-line)]")} />
              ))}
            </div>
            <span className="text-[12px] leading-4 text-success">We can hear you clearly</span>
            <span className="h-px shrink-0 bg-line" />
            <div className="flex items-center gap-[10px]">
              <motion.span animate={playing ? { scale: [1, 1.15, 1] } : { scale: 1 }} transition={{ repeat: playing ? Infinity : 0, duration: 0.6 }} className="flex">
                <I.Speaker color={playing ? "var(--c-accent)" : "var(--c-ink-2)"} />
              </motion.span>
              <span className="grow basis-0 text-[14px] leading-[18px] text-ink">Speaker</span>
              <Btn kind="outline" onClick={() => setPlaying(true)} className="px-[10px] text-[12px]">
                {playing ? "Playing…" : "Play test sound"}
              </Btn>
            </div>
          </div>

          <div className="flex flex-col gap-[10px]">
            <Kicker>HOW IT GOES</Kicker>
            <p className="text-[13px] leading-5 text-ink-2">Sketch on the whiteboard, then talk it through. Feedback after every question.</p>
          </div>

          <div className="flex flex-col gap-[10px] xs:flex-row">
            <Btn kind="primary" href={href("how-to-answer")} className="grow basis-0 text-[14px]">
              Start interview
            </Btn>
            <Btn kind="outline" href={href("typing")} className="px-[14px] text-[14px]">
              I&apos;ll type instead
            </Btn>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
