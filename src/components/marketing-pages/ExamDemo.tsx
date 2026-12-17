import Image from "next/image";
import { Check, ChevronLeft, ChevronRight, Clock, Lock, MoreHorizontal, Moon, Play, ShieldCheck, Sun, X } from "lucide-react";
import { cn } from "@/lib/cn";

/* M05 exam window — 1000×620 design pixels, rendered inside <ScaledFrame>. */

export function MockTopbar({ crumb, tag, right }: { crumb: string; tag: string; right: React.ReactNode }) {
  return (
    <div className="flex h-[44px] shrink-0 items-center justify-between border-b border-line-strong bg-window pr-3 pl-4">
      <div className="flex items-center gap-[14px]">
        <Image src="/assets/marketing-pages/logo-small.png" alt="Poridhi" width={96} height={16} className="h-4 w-24" />
        <div className="h-5 w-px bg-line-strong" />
        <div className="flex items-center gap-2 text-[13px] leading-4">
          <span className="text-ink-3">Linux For DevOps</span>
          <span className="text-ink-4">/</span>
          <span className="text-ink">{crumb}</span>
          <span className="rounded-[4px] bg-on-accent px-[6px] py-[2px] font-mono text-[10px] leading-3 tracking-[0.06em] text-accent">{tag}</span>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {right}
        <div className="flex h-8 items-center gap-[2px] rounded-[6px] border border-line-strong bg-raised p-[2px]">
          <span className="flex size-7 items-center justify-center rounded-[4px]">
            <Sun className="size-4 text-ink-3" />
          </span>
          <span className="flex size-7 items-center justify-center rounded-[4px] bg-line-strong">
            <Moon className="size-4 text-ink" />
          </span>
        </div>
      </div>
    </div>
  );
}

export function StepHeader() {
  return (
    <div className="flex flex-col gap-3 px-4 pt-3 pb-[14px]">
      <div className="flex items-center gap-[10px]">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-warning-tint">
          <ShieldCheck className="size-4 text-warning" />
        </span>
        <div className="flex grow flex-col gap-px">
          <span className="font-mono text-[10px] leading-3 tracking-[0.08em] text-ink-3">STEP 2 OF 3 · 30 PTS</span>
          <span className="text-[14px] leading-[18px] font-medium text-ink">Sudo rules</span>
        </div>
        <span className="flex size-7 items-center justify-center rounded-[6px] border border-line-strong">
          <ChevronLeft className="size-3 text-ink-2" strokeWidth={2.2} />
        </span>
        <span className="flex size-7 items-center justify-center rounded-[6px] border border-line-strong">
          <ChevronRight className="size-3 text-ink-2" strokeWidth={2.2} />
        </span>
      </div>
      <div className="flex gap-[6px]">
        {[
          { bar: "bg-success", label: "Accounts", tone: "text-success", icon: <Check className="size-3 text-success" strokeWidth={2.4} /> },
          { bar: "bg-warning", label: "Sudo rules", tone: "text-ink", icon: <ShieldCheck className="size-3 text-warning" /> },
          { bar: "bg-line-strong", label: "Clean-up", tone: "text-ink-3", icon: <Clock className="size-3 text-ink-3" /> },
        ].map((s) => (
          <div key={s.label} className="flex grow basis-0 flex-col gap-[6px]">
            <div className={cn("h-1 rounded-[2px]", s.bar)} />
            <div className="flex items-center gap-[5px]">
              {s.icon}
              <span className={cn("text-[11px] leading-[14px]", s.tone)}>{s.label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChecksPanel({ animated }: { animated?: boolean }) {
  const item = animated ? { "data-stage-item": "" } : {};
  return (
    <div className="flex grow flex-col gap-[14px] px-[22px] py-5">
      <div className="flex flex-col gap-1">
        <span className="text-[12px] leading-4 text-ink-3">Step 2 · Sudo rules</span>
        <div className="flex items-center justify-between">
          <span className="text-[16px] leading-5 font-medium text-ink">2 of 4 checks pass</span>
          <span className="text-[12px] leading-4 text-ink-3">ran 8s ago</span>
        </div>
      </div>
      <div className="flex flex-col overflow-hidden rounded-[10px] border border-line-strong">
        <div {...item} className="flex items-center gap-[10px] border-b border-line-strong px-3 py-[11px]">
          <Check className="size-3.5 text-success" strokeWidth={2.4} />
          <span className="text-[13px] leading-4 text-ink">alice can run systemctl</span>
        </div>
        <div {...item} className="flex items-center gap-[10px] border-b border-line-strong px-3 py-[11px]">
          <Check className="size-3.5 text-success" strokeWidth={2.4} />
          <span className="text-[13px] leading-4 text-ink">bob has no sudo</span>
        </div>
        <div {...item} className="flex flex-col gap-[6px] border-b border-line-strong bg-danger/5 px-3 py-[11px]">
          <div className="flex items-center gap-[10px]">
            <X className="size-3.5 text-danger" strokeWidth={2.4} />
            <span className="text-[13px] leading-4 text-ink">alice can&apos;t run anything else</span>
          </div>
          <span className="pl-6 font-mono text-[11.5px] leading-[17px] text-ink-2">sudo -l -U alice: (ALL) ALL</span>
        </div>
        <div {...item} className="flex items-center gap-[10px] bg-danger/5 px-3 py-[11px]">
          <X className="size-3.5 text-danger" strokeWidth={2.4} />
          <span className="text-[13px] leading-4 text-ink">sudoers file is valid (0440)</span>
        </div>
      </div>
      <div className="flex flex-col gap-2 pt-[6px]">
        <span className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-3">OTHER STEPS</span>
        <div className="flex items-center gap-[10px] rounded-[8px] border border-line-strong px-3 py-[9px]">
          <span className="grow text-[13px] leading-4 text-ink-2">1 · Accounts</span>
          <span className="font-mono text-[12px] leading-4 text-success">6 / 6 ✓</span>
        </div>
        <div className="flex items-center gap-[10px] rounded-[8px] border border-line-strong px-3 py-[9px]">
          <span className="grow text-[13px] leading-4 text-ink-2">3 · Clean-up</span>
          <span className="font-mono text-[12px] leading-4 text-ink-3">not started</span>
        </div>
      </div>
      <p className="text-[12px] leading-[18px] text-ink-3">Run checks tests every step, so a fix here can&apos;t quietly break step 1.</p>
    </div>
  );
}

const ln = "text-ink-4";
const cm = "text-ink-3";
const kw = "text-warning";
const fn = "text-accent";
const st = "text-success";

export function ExamWindow() {
  return (
    <div className="flex h-[620px] w-[1000px] flex-col overflow-hidden rounded-[12px] border border-line-strong bg-page text-left">
      <MockTopbar
        crumb="Users and groups"
        tag="AI EXAM"
        right={
          <>
            <div className="flex h-8 items-center gap-2 rounded-[6px] border border-line-strong bg-raised px-3">
              <Clock className="size-3.5 text-success" />
              <span className="font-mono text-[12px] leading-4 text-ink">24:18</span>
              <span className="flex h-[3px] w-7 rounded-[2px] bg-line-strong">
                <span className="h-[3px] w-[81%] rounded-[2px] bg-success" />
              </span>
            </div>
            <div className="flex h-8 items-center gap-[6px] rounded-[6px] border border-line-strong px-3">
              <Play className="size-3 fill-ink text-ink" />
              <span className="text-[13px] leading-4 text-ink">Run checks</span>
              <span className="font-mono text-[10px] leading-3 text-ink-3">⌘↵</span>
            </div>
            <div className="flex h-8 items-center rounded-[6px] bg-accent px-[14px] text-[13px] leading-4 font-medium text-on-accent">Submit</div>
            <span className="flex size-8 items-center justify-center">
              <MoreHorizontal className="size-4 text-ink-3" />
            </span>
          </>
        }
      />
      <div className="flex min-h-0 grow">
        {/* rail */}
        <div className="flex w-[52px] shrink-0 flex-col items-center justify-between border-r border-line-strong bg-window py-2">
          <div className="flex flex-col gap-1">
            <span className="flex size-10 items-center justify-center rounded-[8px] bg-on-accent">
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
                <rect width="18" height="18" x="3" y="3" rx="2" fill="none" stroke="currentColor" className="text-accent" strokeWidth="2" />
                <path d="M12 3v18" stroke="currentColor" className="text-accent" strokeWidth="2" />
              </svg>
            </span>
            <span className="flex size-10 items-center justify-center">
              <svg width="14" height="18" viewBox="0 0 38 48" aria-hidden>
                <path d="M19 43.313C19 45.901 16.91 48 14.332 48H4.668C2.09 48 0 45.901 0 43.313V4.688C0 2.099 2.09 0 4.668 0H33.332C35.91 0 38 2.099 38 4.688V33.5C38 36.089 35.91 38.188 33.332 38.188H19V33.013C19 30.452 21.068 28.376 23.618 28.376C26.169 28.376 28.236 26.3 28.236 23.739V14.5C28.236 11.911 26.146 9.812 23.568 9.812H14.432C11.854 9.812 9.764 11.911 9.764 14.5V33.5C9.764 36.089 11.854 38.188 14.432 38.188H19V43.313Z" fill="currentColor" className="text-ink-3" />
              </svg>
            </span>
            <span className="flex size-10 items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
                <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" fill="none" stroke="currentColor" className="text-ink-3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <span className="flex size-10 items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
                <path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z" fill="none" stroke="currentColor" className="text-ink-3" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
          </div>
          <span className="flex size-10 items-center justify-center">
            <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden>
              <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" className="text-ink-3" strokeWidth="2" />
              <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" fill="none" stroke="currentColor" className="text-ink-3" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </span>
        </div>

        {/* task panel */}
        <div className="flex w-[380px] shrink-0 flex-col border-r border-line-strong bg-page">
          <div className="border-b border-line-strong">
            <StepHeader />
          </div>
          <div className="flex h-10 shrink-0 items-center gap-1 border-b border-line-strong px-2">
            <span className="flex h-7 items-center rounded-[6px] px-[10px] text-[12px] leading-4 text-ink-3">Task</span>
            <span className="flex h-7 items-center gap-[6px] rounded-[6px] bg-pill px-[10px] text-[12px] leading-4 text-ink">
              Checks <span className="font-mono text-[10px] leading-3 text-danger">2/4</span>
            </span>
            <span className="flex h-7 items-center rounded-[6px] px-[10px] text-[12px] leading-4 text-ink-3">Rules</span>
          </div>
          <ChecksPanel animated />
        </div>

        {/* editor + terminal */}
        <div className="flex min-w-0 grow flex-col">
          <div className="flex min-h-0 grow">
            <div className="flex w-[200px] shrink-0 flex-col border-r border-line-strong bg-window pt-2">
              <span className="px-3 pt-1 pb-[6px] text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-3">TEAM-SETUP</span>
              {[
                { f: "TASK.md", lock: true },
                { f: "setup_team.sh", active: true },
                { f: "REFLECTION.md" },
                { f: "checks/", lock: true, dim: true },
              ].map((x) => (
                <div key={x.f} className={cn("mx-[6px] flex h-7 items-center gap-2 rounded-[6px] px-2", x.active && "bg-pill")}>
                  <span className={cn("grow text-[13px] leading-4", x.dim ? "text-ink-3" : "text-ink")}>{x.f}</span>
                  {x.lock && <Lock className="size-3 text-ink-3" />}
                  {x.active && <span className="size-[6px] rounded-[3px] bg-warning" />}
                </div>
              ))}
            </div>
            <div className="flex min-w-0 grow flex-col bg-page">
              <div className="flex h-9 shrink-0 items-end border-b border-line-strong bg-window">
                <div className="flex h-9 items-center gap-2 border-r border-line-strong bg-page px-[14px]">
                  <span className="text-[12px] leading-4 text-ink">setup_team.sh</span>
                  <span className="size-[6px] rounded-[3px] bg-warning" />
                </div>
              </div>
              <pre className="grow overflow-hidden px-[18px] py-[14px] font-mono text-[12.5px] leading-[21px] whitespace-pre text-ink-2">
                <span className={ln}>1 </span> <span className={cm}>#!/usr/bin/env bash</span>
                {"\n"}<span className={ln}>2 </span> set -euo pipefail
                {"\n"}<span className={ln}>3 </span>
                {"\n"}<span className={ln}>4 </span> <span className={cm}># group first, so useradd can use it</span>
                {"\n"}<span className={ln}>5 </span> <span className={fn}>getent</span> group devs || <span className={fn}>groupadd</span> devs
                {"\n"}<span className={ln}>6 </span>
                {"\n"}<span className={ln}>7 </span> cp skel/.bash_aliases /etc/skel/
                {"\n"}<span className={ln}>8 </span>
                {"\n"}<span className={ln}>9 </span> <span className={kw}>for</span> u <span className={kw}>in</span> alice bob; <span className={kw}>do</span>
                {"\n"}<span className={ln}>10</span>{"   "}id <span className={st}>&quot;$u&quot;</span> &amp;&gt;/dev/null || <span className={fn}>useradd</span> -m -G devs <span className={st}>&quot;$u&quot;</span>
                {"\n"}<span className={ln}>11</span> <span className={kw}>done</span>
                {"\n"}<span className={ln}>12</span>
                {"\n"}<span className={ln}>13</span> <span className={cm}># alice: systemctl only</span>
                {"\n"}<span className={ln}>14</span> echo <span className={st}>&quot;alice ALL=(root) /bin/systemctl&quot;</span> \
                {"\n"}<span className={ln}>15</span>{"   "}&gt; /etc/sudoers.d/alice<span className="ml-0.5 inline-block h-[15px] w-[7px] translate-y-[3px] animate-pulse bg-accent/80" />
              </pre>
            </div>
          </div>
          <div className="flex h-[210px] shrink-0 flex-col border-t border-line-strong bg-window">
            <div className="flex h-[34px] shrink-0 items-center gap-4 border-b border-line-strong px-[14px]">
              <span className="text-[12px] leading-4 text-ink-3">Terminal</span>
              <span className="text-[12px] leading-4 text-ink">Check output</span>
              <span className="grow" />
              <span className="text-[11px] leading-[14px] text-ink-3">Commands you run here are part of your review</span>
            </div>
            <pre className="grow px-[14px] py-[10px] font-mono text-[12px] leading-[19px] whitespace-pre text-ink-2">
              <span data-stage-item className="block text-ink-3">$ run-checks --public</span>
              <span data-stage-item className="block"><span className="text-ink-3">Q1 accounts</span>{"      "}<span className="text-success">6 passed</span></span>
              <span data-stage-item className="block"><span className="text-ink-3">Q2 sudo rules</span>{"    "}<span className="text-success">2 passed</span>{"  "}<span className="text-danger">2 failed</span></span>
              <span data-stage-item className="block">{"  "}<span className="text-danger">✗</span> alice_only_systemctl{"   "}(ALL) ALL</span>
              <span data-stage-item className="block">{"  "}<span className="text-danger">✗</span> sudoers_mode_0440</span>
              <span data-stage-item className="block"><span className="text-ink-3">Q3 clean-up</span>{"      "}<span className="text-ink-3">0 of 3 — nothing set up yet</span></span>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------- feature snippets (320×150) -------------------- */

export function ScoreSnippet() {
  const rows = [
    { name: "Accounts", score: "33 / 35", pct: 94, note: "All checks · clean, re-runnable script", tile: "bg-on-accent", icon: <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden><g fill="none" stroke="currentColor" className="text-accent" strokeWidth="2.2" strokeLinecap="round"><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><circle cx="17" cy="9" r="2.6" /></g></svg> },
    { name: "Sudo rules", score: "26 / 30", pct: 87, note: "All checks · file briefly world-readable", tile: "bg-warning-tint", icon: <ShieldCheck className="size-3 text-warning" /> },
    { name: "Clean-up job", score: "9 / 20", pct: 45, warn: true, note: "2 of 3 checks · cron runs as root, not as bob", tile: "bg-success-tint", icon: <Clock className="size-3 text-success" /> },
  ];
  return (
    <div className="h-[150px] p-[14px]">
      <div className="flex flex-col rounded-[10px] border border-line-strong">
        {rows.map((r) => (
          <div key={r.name} className={cn("flex flex-col gap-2 border-b border-line-strong px-4 py-[13px] last:border-b-0", r.warn && "bg-warning/5")}>
            <div className="flex h-[22px] items-center gap-[10px]">
              <span className={cn("flex size-[22px] items-center justify-center rounded-[6px]", r.tile)}>{r.icon}</span>
              <span className="grow text-[13px] leading-4 text-ink">{r.name}</span>
              <span className={cn("font-mono text-[13px] leading-4", r.warn ? "text-warning" : "text-ink")}>{r.score}</span>
            </div>
            <div className="flex h-1 rounded-[2px] bg-line-strong">
              <span className={cn("h-1 origin-left rounded-[2px] transition-transform duration-700 group-hover:scale-x-105", r.warn ? "bg-warning" : "bg-success")} style={{ width: `${r.pct}%` }} />
            </div>
            <span className="text-[12px] leading-4 text-ink-3">{r.note}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
