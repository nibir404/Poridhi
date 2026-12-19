"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { RollingText } from "@/components/motion/micro";
import { cn } from "@/lib/cn";
import { activationSteps as defaultSteps, type Lab } from "@/data/lab";
import { IconCheck, IconCircle, IconCircleCheck, IconCloud, IconGlobe, IconLock, IconPower, IconSpinner, IconTerminal, PukuLogo } from "../icons";

const dotGrid = "[background:radial-gradient(circle,rgba(238,238,229,0.07)_1px,transparent_1.5px)_0px_0px/20px_20px_rgb(16,17,15)]";
const cardIn = { initial: { opacity: 0, y: 16, scale: 0.98 }, animate: { opacity: 1, y: 0, scale: 1 }, transition: { type: "spring" as const, stiffness: 260, damping: 28 } };

/* ------------------------------ L05.01 Locked ------------------------------ */

export function LockedPane({ lab, onGetHandsOn, onKeepReading }: { lab: Lab; onGetHandsOn?: () => void; onKeepReading?: () => void }) {
  const ghost = lab.ghost ?? ["ubuntu@lab:~$ jq --version", "jq-1.7.1", "ubuntu@lab:~$ jq '.[0]' instances.json", '{ "id": "i-0a91f3c2", "state": "running" }', "ubuntu@lab:~$ █"];
  return (
    <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-terminal p-4">
      <div aria-hidden className="absolute top-[40px] left-[40px] flex w-[820px] flex-col gap-[10px] opacity-[0.18]">
        {ghost.map((g, i) => (
          <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.15 * i }} className="font-mono text-[14px] leading-[22px] whitespace-pre text-ink-3">
            {g}
          </motion.div>
        ))}
      </div>
      <div aria-hidden className="absolute inset-0" style={{ backgroundImage: "radial-gradient(ellipse 55% 60% at 50% 50%, var(--c-terminal) 30%, var(--c-overlay) 70%, var(--c-overlay) 100%)" }} />
      <motion.div
        {...cardIn}
        className="relative flex w-full max-w-[460px] shrink-0 flex-col gap-[22px] rounded-[2px] border border-line bg-card p-5 shadow-[0_24px_64px_#00000080] sm:p-8"
        style={{ backgroundImage: "radial-gradient(ellipse 80% 50% at 50% 0%, color-mix(in oklab, var(--color-accent) 12%, transparent) 0%, transparent 100%)" }}
      >
        <motion.div initial={{ rotate: -8, scale: 0.8 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: "spring", stiffness: 300, damping: 14, delay: 0.15 }} className="flex size-12 items-center justify-center rounded-[2px] border border-accent/40 bg-on-accent">
          <IconLock className="text-accent" />
        </motion.div>
        <div className="flex flex-col gap-2">
          <h2 className="text-[20px] leading-[28px] font-medium tracking-[-0.01em] text-ink sm:text-[22px]">Run this lab on a real machine</h2>
          <p className="text-[14px] leading-[22px] text-ink-3">The guide on the left is free to read. Hands-on gives you the machine, the tools and Check my work.</p>
        </div>
        <ul className="flex flex-col gap-[10px]">
          {["Terminal and Puku editor", "Cloud access and a load balancer", "Check my work, Ask Puku, AI exam and interview"].map((t, i) => (
            <motion.li key={t} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.07 }} className="flex items-center gap-[10px] text-[14px] leading-[18px] text-ink">
              <IconCheck className="text-success" />
              {t}
            </motion.li>
          ))}
        </ul>
        <div className="flex flex-wrap items-baseline gap-2 border-t border-line pt-[14px]">
          <span className="text-[28px] leading-[34px] font-medium tracking-[-0.02em] text-ink">{lab.price}</span>
          <span className="text-[13px] leading-4 text-ink-3">12 months · every lab</span>
        </div>
        <div className="flex flex-col gap-[10px] xs:flex-row">
          <Button variant="primary" onClick={onGetHandsOn} className="flex-1 text-[14px]">
            Get Hands-on
          </Button>
          <Button variant="ghost" onClick={onKeepReading} className="flex-1 border border-line text-[14px] text-ink">
            Keep reading
          </Button>
        </div>
      </motion.div>
    </div>
  );
}

/* --------------------------- L05.02 Ready to activate --------------------------- */

function Chip({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <span className="flex h-8 items-center gap-[6px] rounded-[2px] bg-pill px-[10px] text-[12px] leading-4 text-ink transition-colors hover:bg-line-strong">
      {icon}
      {children}
    </span>
  );
}

export function ReadyPane({ lab, onActivate }: { lab: Lab; onActivate: () => void }) {
  return (
    <div className={cn("flex min-h-0 flex-1 items-center justify-center overflow-y-auto p-4", dotGrid)} data-lenis-prevent>
      <motion.div {...cardIn} className="flex w-full max-w-[480px] shrink-0 flex-col gap-[22px] rounded-[2px] border border-line bg-card p-5 shadow-[0_24px_64px_#00000080] sm:p-8">
        <div className="flex flex-col gap-2">
          <h2 className="text-[20px] leading-[28px] font-medium tracking-[-0.01em] text-ink sm:text-[22px]">Activate your machine</h2>
          <p className="text-[14px] leading-[22px] text-ink-3">You get a fresh Ubuntu machine with everything this lab needs. Read the guide first if you like, nothing is running yet.</p>
        </div>
        {lab.tools ? (
          <div className="flex flex-wrap gap-2">
            {lab.tools.map((t, i) => (
              <Chip key={t} icon={i === 0 ? <IconTerminal size={13} className="text-ink" /> : t.startsWith("Puku") ? <PukuLogo width={12} height={12} /> : <IconCloud size={13} className="text-ink" />}>
                {t}
              </Chip>
            ))}
          </div>
        ) : (
        <div className="flex flex-wrap gap-2">
          <Chip icon={<IconTerminal size={13} className="text-ink" />}>Terminal</Chip>
          <Chip icon={<PukuLogo width={12} height={12} />}>Puku editor</Chip>
          <Chip icon={<PukuLogo width={10} height={13} />}>Puku CLI</Chip>
          <Chip icon={<IconCloud size={13} className="text-ink" />}>Cloud access</Chip>
          <Chip icon={<IconGlobe size={13} className="text-ink" />}>Load balancer</Chip>
        </div>
        )}
        <div className="flex justify-between gap-3 rounded-[2px] border border-line bg-window px-4 py-[14px]">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="text-[12px] leading-4 text-ink-3">Machine</span>
            <span className="font-mono text-[13px] leading-4 text-ink">{lab.machine.spec}</span>
          </div>
          <div className="flex shrink-0 flex-col gap-1 text-right">
            <span className="text-[12px] leading-4 text-ink-3">Lab time left</span>
            <span className="font-mono text-[13px] leading-4 text-ink">{lab.kind === "k8s" ? `${lab.labHoursLeft} of ${lab.labHoursLeft}` : "30h of 30h"}</span>
          </div>
        </div>
        <Button variant="primary" onClick={onActivate} className="group w-full gap-[10px]">
          <span className="transition-transform duration-300 group-hover:rotate-90">
            <IconPower size={16} className="text-on-accent" />
          </span>
          Activate server
        </Button>
        <p className="text-center text-[12px] leading-[18px] text-ink-3">Takes about 30 seconds. Lab time counts only while the machine runs.</p>
      </motion.div>
    </div>
  );
}

/* ----------------------------- L05.03 Activating ----------------------------- */

const TOTAL = 22;

/** Steps tick in as they finish, the ring sweeps 360° every 1.2s and the pixel grid shimmers diagonally. */
export function ActivatingPane({ onDone, startAt = 13, steps: activationSteps = defaultSteps }: { onDone?: () => void; startAt?: number; steps?: { label: string; at: number }[] }) {
  const [t, setT] = useState(startAt);
  useEffect(() => {
    const id = setInterval(() => setT((v) => v + 0.25), 250);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    if (t >= TOTAL + 0.75) onDone?.();
  }, [t, onDone]);

  const pct = Math.min(100, Math.round((t / TOTAL) * 100));
  const left = Math.max(0, Math.ceil(TOTAL - t));
  const current = activationSteps.findIndex((s) => t < s.at);
  const sub = current === -1 ? "Opening your terminal…" : `${activationSteps[current].label}…`;

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col items-center justify-center gap-[28px] overflow-y-auto p-4", dotGrid)} data-lenis-prevent>
      <motion.div
        {...cardIn}
        role="status"
        aria-live="polite"
        className="flex w-full max-w-[480px] flex-col items-center gap-6 rounded-[2px] border border-line bg-card px-5 pt-[36px] pb-[28px] shadow-[0_24px_64px_#00000080] sm:px-8"
        style={{ backgroundImage: "radial-gradient(ellipse 60% 45% at 50% 20%, color-mix(in oklab, var(--color-accent) 12%, transparent) 0%, transparent 100%)" }}
      >
        <div className="relative flex size-[112px] shrink-0 items-center justify-center">
          <div className="absolute inset-0 animate-[spin_1.2s_linear_infinite] rounded-full" style={{ backgroundImage: "conic-gradient(from 0deg, transparent 0%, var(--color-accent) 50%, transparent 100%)" }} />
          <div className="absolute inset-[3px] rounded-full bg-card" />
          <div className="absolute inset-[10px] rounded-full border border-dashed border-line" />
          <div className="relative grid grid-cols-3 gap-1">
            {Array.from({ length: 9 }).map((_, i) => {
              const d = (Math.floor(i / 3) + (i % 3)) * 0.12;
              return <span key={i} className="size-[10px] bg-accent" style={{ animation: `px-shimmer 1.2s ease-in-out ${d}s infinite` }} />;
            })}
          </div>
        </div>
        <div className="flex flex-col items-center gap-[6px] text-center">
          <h2 className="text-[20px] leading-6 font-medium text-ink">Activating your machine</h2>
          <AnimatePresence mode="wait">
            <motion.p key={sub} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className="text-[14px] leading-[18px] text-ink-3">
              {sub}
            </motion.p>
          </AnimatePresence>
        </div>
        <ol className="flex w-full flex-col gap-[10px]">
          {activationSteps.map((s, i) => {
            const done = t >= s.at;
            const active = !done && (i === 0 || t >= activationSteps[i - 1].at);
            return (
              <li key={s.label} className="flex items-center gap-[10px]">
                <span className="relative flex size-[15px] items-center justify-center">
                  <AnimatePresence mode="wait" initial={false}>
                    {done ? (
                      <motion.span key="d" initial={{ scale: 0.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 500, damping: 18 }} className="flex">
                        <IconCircleCheck className="text-success" />
                      </motion.span>
                    ) : active ? (
                      <motion.span key="a" className="flex animate-spin">
                        <IconSpinner size={15} className="text-accent" />
                      </motion.span>
                    ) : (
                      <motion.span key="i" className="flex">
                        <IconCircle className="text-ink-4" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className={cn("flex-1 text-[13px] leading-4 transition-colors", done || active ? "text-ink" : "text-ink-3")}>{s.label}</span>
                <AnimatePresence>
                  {done && (
                    <motion.span initial={{ opacity: 0, x: 4 }} animate={{ opacity: 1, x: 0 }} className="font-mono text-[11px] leading-[14px] text-ink-3">
                      {s.at}s
                    </motion.span>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ol>
        <div className="flex w-full flex-col gap-2">
          <div className="flex h-1 shrink-0 overflow-hidden rounded-[2px] bg-line">
            <motion.div className="h-1 rounded-[2px]" style={{ backgroundImage: "linear-gradient(90deg, color-mix(in oklab, var(--color-accent) 50%, transparent) 0%, var(--color-accent) 100%)" }} initial={false} animate={{ width: `${pct}%` }} transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />
          </div>
          <div className="flex justify-between font-mono text-[11px] leading-[14px] text-ink-3">
            <span>{left > 0 ? `About ${left} seconds left` : "Almost there"}</span>
            <RollingText value={`${pct}%`} />
          </div>
        </div>
        <p className="text-center text-[12px] leading-4 text-ink-3">Lab time starts when the terminal connects.</p>
      </motion.div>
      <style>{`@keyframes px-shimmer{0%,100%{opacity:1}50%{opacity:.25}}`}</style>
    </div>
  );
}
