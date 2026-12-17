import { AlertCircle, ArrowRight, BookOpen, Check, ChevronLeft, ChevronRight, Clock, RotateCcw, Terminal } from "lucide-react";
import { cn } from "@/lib/cn";
import { MockTopbar } from "./ExamDemo";

/* M06 interview window — 1000×620 design pixels. */

const progress = ["s", "s", "s", "s", "w", "s", "s", "a", "", "", "", "", "", "", ""];

export function FeedbackBody({ compact }: { compact?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-[14px]", compact ? "p-4" : "min-h-0 grow overflow-hidden px-[18px] py-4")}>
      <div className="flex items-center gap-[10px]">
        <span className="rounded-[4px] border border-warning/30 bg-warning-tint px-2 py-[3px] text-[12px] leading-4 font-medium text-warning">Partly there</span>
        <span className="text-[12px] leading-4 text-ink-3">2 of 3 points covered</span>
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-3">YOU COVERED</span>
        {["The lookup path: cache first, database on a miss, then fill the cache", "Sending the long URL back in the Location header"].map((t) => (
          <div key={t} data-stage-item className="flex gap-2">
            <Check className="mt-[3px] size-3.5 shrink-0 text-success" strokeWidth={2.4} />
            <span className="text-[13px] leading-[19px] text-ink-2">{t}</span>
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <span className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-3">MISSING</span>
        <div data-stage-item className="flex gap-2">
          <AlertCircle className="mt-[3px] size-3.5 shrink-0 text-warning" strokeWidth={2.4} />
          <span className="text-[13px] leading-[19px] text-ink-2">Which status code, and why. 301 is cached by browsers (fast, but you lose click counts); 302 hits your service every time.</span>
        </div>
      </div>
      <div className="flex flex-col gap-[6px] rounded-[8px] border border-line-strong bg-raised p-3">
        <span className="text-[11px] leading-[14px] font-semibold tracking-[0.06em] text-ink-3">SAY IT LIKE THIS</span>
        <span className="text-[13px] leading-[19px] text-ink-2">&quot;I&apos;d return a 302 so every click reaches us and we can count it. If analytics doesn&apos;t matter, 301 saves a round trip.&quot;</span>
      </div>
    </div>
  );
}

function Node({ x, y, w, title, sub, tone, mono }: { x: number; y: number; w: number; title: string; sub?: string; tone: "accent" | "success" | "warning"; mono?: boolean }) {
  const tones = {
    accent: "border-accent bg-accent-tint",
    success: "border-success bg-success-tint",
    warning: "border-warning bg-warning-tint",
  };
  return (
    <div className={cn("absolute flex h-16 flex-col items-center justify-center gap-[3px] rounded-[8px] border-[1.5px]", tones[tone])} style={{ left: x, top: y, width: w }}>
      <span className="text-[13px] leading-4 text-ink">{title}</span>
      {sub && <span className={cn("text-[11px] leading-[14px] text-ink-3", mono && "font-mono")}>{sub}</span>}
    </div>
  );
}

export function InterviewWindow() {
  return (
    <div className="flex h-[620px] w-[1000px] flex-col overflow-hidden rounded-[12px] border border-line-strong bg-page text-left">
      <MockTopbar
        crumb="Design a URL shortener"
        tag="AI INTERVIEW"
        right={
          <>
            <div className="flex h-8 items-center gap-[6px] rounded-[6px] border border-line-strong px-3">
              <Clock className="size-[13px] text-success" />
              <span className="font-mono text-[12px] leading-4 text-ink">18:24</span>
            </div>
            <div className="flex h-8 items-center rounded-[6px] border border-line-strong bg-pill px-3 text-[13px] leading-4 text-ink">Finish interview</div>
          </>
        }
      />
      <div className="flex min-h-0 grow">
        <div className="flex w-[420px] shrink-0 flex-col border-r border-line-strong bg-window">
          <div className="flex flex-col gap-[10px] border-b border-line-strong px-4 py-[14px]">
            <div className="flex items-center gap-[10px]">
              <span className="flex size-7 items-center justify-center rounded-[6px] border border-line-strong">
                <ChevronLeft className="size-3 text-ink-2" strokeWidth={2.2} />
              </span>
              <span className="grow text-center text-[13px] leading-4 text-ink">Question 8 of 15</span>
              <span className="flex size-7 items-center justify-center rounded-[6px] border border-line-strong">
                <ChevronRight className="size-3 text-ink-2" strokeWidth={2.2} />
              </span>
            </div>
            <div className="flex gap-[3px]">
              {progress.map((p, i) => (
                <span key={i} className={cn("h-1 grow basis-0 rounded-[2px]", p === "s" ? "bg-success" : p === "w" ? "bg-warning" : p === "a" ? "bg-accent" : "bg-line-strong")} />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-2 px-[18px] pt-4 pb-3">
            <span className="self-start rounded-[4px] border border-line-strong px-2 py-[2px] text-[11px] leading-[14px] text-ink-2">High-level design</span>
            <span className="text-[17px] leading-5 font-medium text-ink">How will users be redirected from a short URL to the original long URL?</span>
            <span className="text-[13px] leading-[19px] text-ink-3">Draw it on the whiteboard, then explain it out loud.</span>
          </div>
          <div className="mx-[18px] flex gap-1 rounded-[8px] border border-line-strong bg-raised p-[3px]">
            {["How to answer", "Your answer", "Feedback"].map((t, i) => (
              <span key={t} className={cn("flex h-7 grow basis-0 items-center justify-center rounded-[6px] text-[12px] leading-4", i === 2 ? "bg-line-strong text-ink" : "text-ink-3")}>
                {t}
              </span>
            ))}
          </div>
          <FeedbackBody />
          <div className="flex flex-col gap-[10px] border-t border-line-strong px-4 pt-3 pb-4">
            <div className="flex items-center gap-2">
              <span className="flex h-10 items-center gap-2 rounded-[8px] border border-line-strong px-[14px] text-[13px] leading-4 text-ink">
                <RotateCcw className="size-3.5 text-ink-2" />
                Try again
              </span>
              <span className="flex h-10 grow items-center justify-center gap-2 rounded-[8px] bg-accent text-[13px] leading-4 font-medium text-on-accent">
                Next question
                <ArrowRight className="size-3.5" strokeWidth={2.2} />
              </span>
            </div>
            <span className="text-[11px] leading-[14px] text-ink-3">Your best attempt on each question is the one that counts.</span>
          </div>
        </div>

        <div className="flex min-w-0 grow flex-col">
          <div className="flex h-[44px] shrink-0 items-center gap-1 border-b border-line-strong bg-window px-3">
            <span className="flex h-[30px] items-center gap-[6px] rounded-[6px] px-[10px] text-[12px] leading-4 text-ink-3">
              <Check className="size-3 text-success" strokeWidth={2.8} />
              API design
            </span>
            <span className="flex h-[30px] items-center gap-[6px] rounded-[6px] bg-pill px-[10px] text-[12px] leading-4 text-ink">
              <span className="font-mono text-[11px] leading-[14px] text-accent">2/4</span>
              High-level design
            </span>
            <span className="flex h-[30px] items-center rounded-[6px] px-[10px] text-[12px] leading-4 text-ink-3">Deep dive</span>
          </div>
          <div className="relative min-h-0 grow overflow-hidden bg-page bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-ink)_8%,transparent)_1px,transparent_1.5px)] bg-[length:22px_22px]">
            <div className="absolute top-[14px] left-[calc(50%-190px)] flex h-10 w-[380px] items-center justify-around rounded-[10px] border border-line-strong bg-raised px-2">
              <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden><path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-3a2 2 0 0 0-4 0" fill="none" stroke="currentColor" className="text-ink-2" strokeWidth="2" /></svg>
              <span className="flex size-7 items-center justify-center rounded-[6px] bg-on-accent">
                <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden><path d="m4 4 7 16 2-7 7-2Z" fill="none" stroke="currentColor" className="text-accent" strokeWidth="2" /></svg>
              </span>
              {["M4 4h16v16H4z", "M12 3 21 12 12 21 3 12Z", "M12 4a8 8 0 1 0 0 16a8 8 0 1 0 0-16", "M5 12h14M13 6l6 6-6 6", "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z", "M4 7V4h16v3M9 20h6M12 4v16", "m7 21-4-4L15 5l4 4ZM12 21h9"].map((d) => (
                <svg key={d} width="15" height="15" viewBox="0 0 24 24" aria-hidden>
                  <path d={d} fill="none" stroke="currentColor" className="text-ink-2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ))}
            </div>
            <div className="absolute top-[14px] right-[14px] flex h-[34px] items-center gap-[6px] rounded-[8px] border border-line-strong bg-raised px-3 text-[12px] leading-4 text-ink">
              <BookOpen className="size-3.5 text-ink-2" />
              Shapes
            </div>
            <div className="absolute bottom-[14px] left-[14px] flex h-8 items-center gap-[10px] rounded-[8px] border border-line-strong bg-raised px-[10px] text-ink-2">
              <span className="text-[13px] leading-4">−</span>
              <span className="font-mono text-[11px] leading-[14px]">100%</span>
              <span className="text-[13px] leading-4">+</span>
              <span className="h-[14px] w-px bg-line-strong" />
              <span className="text-[12px] leading-4">↶</span>
              <span className="text-[12px] leading-4">↷</span>
            </div>
            <div className="absolute right-[14px] bottom-[14px] flex h-8 items-center gap-2 rounded-[8px] border border-line-strong bg-raised px-3">
              <Terminal className="size-[13px] text-ink-2" />
              <span className="text-[12px] leading-4 text-ink">Terminal</span>
              <span className="font-mono text-[10px] leading-3 text-ink-3">⌃`</span>
            </div>
            <div className="absolute top-[170px] left-[10px] h-[420px] w-[780px]">
              <svg width="780" height="420" viewBox="0 0 780 420" className="absolute inset-0" aria-hidden>
                <g fill="none" stroke="currentColor" className="text-ink-3" strokeWidth="1.5" strokeLinecap="round">
                  <path d="M150 202H270" className="draw" />
                  <path d="m262 197 8 5-8 5" />
                  <path d="M430 190 560 110" className="draw" />
                  <path d="m551 110 9 0-4 8" />
                  <path d="M430 214 560 290" className="draw" />
                  <path d="m556 282 4 8-9 0" />
                </g>
                <path d="M280 234C250 300 180 300 110 234" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" className="animate-[dash_1.2s_linear_infinite] text-success" />
                <path d="m116 242-6-8 10 1" fill="none" stroke="currentColor" className="text-success" strokeWidth="1.5" />
              </svg>
              <div data-stage-item><Node x={20} y={170} w={130} title="Browser" tone="accent" /></div>
              <div data-stage-item><Node x={270} y={170} w={160} title="Redirect service" sub="GET /:code" tone="success" mono /></div>
              <div data-stage-item><Node x={560} y={78} w={160} title="Cache" sub="code → long URL" tone="warning" /></div>
              <div data-stage-item><Node x={560} y={258} w={160} title="Database" sub="on cache miss" tone="warning" /></div>
              <span className="absolute top-[296px] left-[120px] font-mono text-[12px] leading-4 whitespace-pre text-success">302 · Location: long URL</span>
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes dash{to{stroke-dashoffset:-16}}`}</style>
    </div>
  );
}

/* ------------------------------- snippets ---------------------------------- */

const wave = [6, 12, 18, 10, 22, 14, 8, 16, 20, 12, 6, 14, 22, 16, 10, 18, 8, 12, 20, 6, 4, 4, 4, 4];

export function RecorderSnippet() {
  return (
    <div className="flex h-[150px] items-center justify-center">
      <div className="flex h-12 w-[288px] items-center gap-3 rounded-full border border-danger/30 bg-danger-tint pr-[6px] pl-4">
        <span className="size-2 shrink-0 animate-pulse rounded-full bg-danger" />
        <span className="font-mono text-[12px] leading-4 text-ink">1:10 / 2:00</span>
        <span className="flex h-6 grow items-center gap-[2px]">
          {wave.map((h, i) => (
            <span
              key={i}
              className={cn("w-[2px] shrink-0 rounded-full", i < 20 ? "animate-[wave_1.1s_ease-in-out_infinite] bg-danger" : "bg-danger/30")}
              style={{ height: h, animationDelay: `${(i % 7) * 0.09}s` }}
            />
          ))}
        </span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-danger">
          <span className="size-3 rounded-[2px] bg-danger-tint" />
        </span>
      </div>
      <style>{`@keyframes wave{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.45)}}`}</style>
    </div>
  );
}

export function WhiteboardSnippet() {
  return (
    <div className="relative h-[150px] overflow-hidden bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-ink)_7%,transparent)_1px,transparent_1.5px)] bg-[length:16px_16px]">
      <svg width="320" height="150" viewBox="0 0 320 150" className="absolute inset-0" aria-hidden>
        <g fill="none" stroke="currentColor" className="text-ink-3" strokeWidth="1.5" strokeLinecap="round">
          <path d="M104 75h60" />
          <path d="m158 71 6 4-6 4" />
          <path d="M240 66 262 44M240 84 262 106" />
        </g>
      </svg>
      <div className="absolute top-[53px] left-[8px] flex h-11 w-24 items-center justify-center rounded-[6px] border-[1.5px] border-accent bg-accent-tint text-[12px] leading-4 text-ink">Browser</div>
      <div className="absolute top-[49px] left-[172px] flex h-[52px] w-[110px] -translate-x-[40%] flex-col items-center justify-center rounded-[6px] border-[1.5px] border-success bg-success-tint">
        <span className="text-[12px] leading-4 text-ink">Redirect</span>
        <span className="font-mono text-[10px] leading-3 text-ink-3">302</span>
      </div>
      <div className="absolute top-[24px] left-[262px] h-[34px] w-[70px] rounded-[6px] border-[1.5px] border-warning bg-warning-tint" />
      <div className="absolute top-[92px] left-[262px] h-[34px] w-[70px] rounded-[6px] border-[1.5px] border-warning bg-warning-tint" />
    </div>
  );
}
