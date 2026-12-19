"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { GuideBlock, Inline } from "@/data/lab";
import { CopyText } from "./CopyButton";
import { IconCheck, IconDoc, IconExpand, IconShrink } from "./icons";

export function InlineText({ parts, codeClass = "font-mono text-[13px] text-accent" }: { parts: Inline[]; codeClass?: string }) {
  return (
    <>
      {parts.map((p, i) =>
        typeof p === "string" ? (
          <span key={i}>{p}</span>
        ) : (
          <code key={i} className={codeClass}>
            {p.code}
          </code>
        ),
      )}
    </>
  );
}

/** Figure 1 from the design: JSON → jq → names.txt / report.csv, with flowing arrows. */
export function JqFigure() {
  const flow = { strokeDasharray: "4 4", animation: "guide-flow 1.2s linear infinite" } as const;
  return (
    <div className="overflow-hidden rounded-[2px] border border-line bg-terminal">
      <svg viewBox="0 0 434 170" className="block h-auto w-full" role="img" aria-label="instances.json flows through jq into names.txt and report.csv">
        <rect x="14" y="14" width="406" height="142" rx="6" fill="none" stroke="var(--c-ink-4)" strokeDasharray="4 4" />
        <text x="26" y="32" fontFamily="TX-02" fontSize="10" fill="var(--c-ink-3)">
          ubuntu@lab VM
        </text>
        <rect x="30" y="64" width="96" height="44" rx="6" fill="var(--c-raised)" stroke="var(--c-ink-4)" />
        <text x="78" y="84" fontFamily="TX-02" fontSize="10" textAnchor="middle" fill="var(--c-ink)">
          instances
        </text>
        <text x="78" y="98" fontFamily="TX-02" fontSize="10" textAnchor="middle" fill="var(--c-ink-3)">
          .json
        </text>
        <path d="M126 86h38" fill="none" stroke="var(--c-ink-3)" strokeWidth="1.2" style={flow} />
        <path d="M160 82l5 4-5 4" fill="none" stroke="var(--c-ink-3)" strokeWidth="1.2" />
        <rect x="168" y="58" width="100" height="56" rx="6" fill="var(--c-on-accent)" stroke="var(--c-accent)">
          <animate attributeName="stroke-opacity" values="1;0.45;1" dur="2.4s" repeatCount="indefinite" />
        </rect>
        <text x="218" y="82" fontFamily="TX-02" fontSize="12" textAnchor="middle" fill="var(--c-accent)">
          jq
        </text>
        <text x="218" y="98" fontFamily="TX-02" fontSize="9" textAnchor="middle" fill="var(--c-ink-3)">
          select · map
        </text>
        <path d="M268 86h38" fill="none" stroke="var(--c-ink-3)" strokeWidth="1.2" style={flow} />
        <path d="M302 82l5 4-5 4" fill="none" stroke="var(--c-ink-3)" strokeWidth="1.2" />
        <rect x="310" y="44" width="96" height="34" rx="6" fill="var(--c-raised)" stroke="var(--c-ink-4)" />
        <text x="358" y="65" fontFamily="TX-02" fontSize="10" textAnchor="middle" fill="var(--c-ink)">
          names.txt
        </text>
        <rect x="310" y="94" width="96" height="34" rx="6" fill="var(--c-raised)" stroke="var(--c-ink-4)" />
        <text x="358" y="115" fontFamily="TX-02" fontSize="10" textAnchor="middle" fill="var(--c-ink)">
          report.csv
        </text>
      </svg>
      <style>{`@keyframes guide-flow{to{stroke-dashoffset:-16}}@media (prefers-reduced-motion: reduce){[style*="guide-flow"]{animation:none!important}}`}</style>
    </div>
  );
}

/** Text-only "Run → Sent" that pushes a command into the lab terminal. */
function RunText({ onRun, disabled }: { onRun: () => void; disabled?: boolean }) {
  const [sent, setSent] = useState(false);
  useEffect(() => {
    if (!sent) return;
    const t = setTimeout(() => setSent(false), 1400);
    return () => clearTimeout(t);
  }, [sent]);
  return (
    <button
      type="button"
      disabled={disabled}
      title={disabled ? "Start the machine to run commands" : "Type this command into the terminal"}
      onClick={() => {
        onRun();
        setSent(true);
      }}
      aria-label={sent ? "Sent to terminal" : "Run in terminal"}
      className={cn("relative inline-flex h-[14px] min-w-[36px] items-center justify-end overflow-hidden font-mono text-[11px] leading-[14px] transition-colors disabled:cursor-not-allowed disabled:opacity-40", sent ? "text-success" : "text-ink-3 enabled:hover:text-ink")}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={sent ? "y" : "n"} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }} className="inline-flex items-center gap-1">
          {sent ? <IconCheck size={11} strokeWidth={2.4} /> : <svg width="9" height="9" viewBox="0 0 10 10" aria-hidden><path d="M2 1.2v7.6L8.6 5z" fill="currentColor" /></svg>}
          {sent ? "Sent" : "Run"}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

export function CodeBlock({ lang, code, onRun, runDisabled }: { lang: string; code: string; onRun?: () => void; runDisabled?: boolean }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-[2px] border border-line transition-colors hover:border-line-strong">
      <div className="flex items-center justify-between border-b border-line bg-card px-3 py-[6px]">
        <span className="font-mono text-[11px] leading-[14px] text-ink-3">{lang}</span>
        <span className="flex items-center gap-3">
          {onRun && <RunText onRun={onRun} disabled={runDisabled} />}
          <CopyText text={code} />
        </span>
      </div>
      <div data-lenis-prevent className="overflow-x-auto bg-terminal p-3">
        <pre className="font-mono text-[13px] leading-[20px] text-ink">{code}</pre>
      </div>
    </div>
  );
}

function H2({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-2 border-b border-line pb-2">
      <h2 className="text-[19px] leading-6 font-semibold text-ink">{children}</h2>
    </div>
  );
}

/** Markdown-like lab guide panel (header with "Expand", scrollable article). */
export function GuidePanel({
  blocks,
  expanded,
  onToggleExpand,
  renderCheck,
  className,
  subheader,
  children,
}: {
  blocks?: GuideBlock[];
  expanded?: boolean;
  onToggleExpand?: () => void;
  renderCheck?: () => React.ReactNode;
  className?: string;
  /** Sticky row under the header (e.g. step progress). */
  subheader?: React.ReactNode;
  /** Free-form guide body (e.g. rendered markdown) instead of `blocks`. */
  children?: React.ReactNode;
}) {
  return (
    <section aria-label="Lab guide" className={cn("flex min-h-0 flex-1 flex-col overflow-hidden bg-window lg:border-r lg:border-line", className)}>
      <div className="flex h-[44px] shrink-0 items-center justify-between border-b border-line px-4 sm:px-[20px]">
        <div className="flex items-center gap-2">
          <IconDoc className="text-ink-3" />
          <span className="text-[13px] leading-4 text-ink">Lab guide</span>
        </div>
        {onToggleExpand && (
          <button type="button" onClick={onToggleExpand} aria-pressed={expanded} className="hidden h-8 items-center gap-[6px] rounded-[4px] px-1.5 text-[12px] leading-4 text-ink-3 transition-colors hover:bg-raised hover:text-ink lg:-mr-1.5 lg:flex">
            {expanded ? <IconShrink color="currentColor" /> : <IconExpand color="currentColor" />}
            {expanded ? "Collapse" : "Expand"}
          </button>
        )}
      </div>
      {subheader}
      <div data-lenis-prevent data-guide-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain scroll-smooth">
        {children ? (
          <motion.article initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }} className={cn("mx-auto flex flex-col gap-4 px-4 pt-6 pb-10 sm:px-8 sm:pt-[28px]", expanded ? "max-w-[760px]" : "max-w-full")}>
            {children}
          </motion.article>
        ) : (
        <motion.article
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.035 } } }}
          className={cn("mx-auto flex flex-col gap-4 px-4 pt-6 pb-10 sm:px-8 sm:pt-[28px]", expanded ? "max-w-[760px]" : "max-w-full")}
        >
          {(blocks ?? []).map((b, i) => (
            <motion.div key={i} variants={{ hidden: { opacity: 0, y: 6 }, show: { opacity: 1, y: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } } }} className="flex flex-col gap-4">
              <Block b={b} renderCheck={renderCheck} />
            </motion.div>
          ))}
        </motion.article>
        )}
      </div>
    </section>
  );
}

function Block({ b, renderCheck }: { b: GuideBlock; renderCheck?: () => React.ReactNode }) {
  switch (b.type) {
    case "title":
      return <h1 className="text-[24px] leading-[30px] font-semibold tracking-[-0.02em] text-ink sm:text-[28px] sm:leading-[34px]">{b.text}</h1>;
    case "p":
      return (
        <p className="text-[14px] leading-[23px] text-ink-2">
          <InlineText parts={b.text} />
        </p>
      );
    case "figure":
      return (
        <figure className="flex flex-col gap-2">
          <JqFigure />
          <figcaption className="text-center text-[12px] leading-4 text-ink-3">{b.caption}</figcaption>
        </figure>
      );
    case "h2":
      return <H2>{b.text}</H2>;
    case "list":
      return (
        <ul className="flex flex-col gap-[6px]">
          {b.items.map((it, i) => (
            <li key={i} className="flex gap-[10px] text-[14px] leading-[22px] text-ink-2">
              <span className="text-ink-3">•</span>
              <span>
                <InlineText parts={it} codeClass="mx-1.5 font-mono text-[13px] text-accent" />
              </span>
            </li>
          ))}
        </ul>
      );
    case "code":
      return <CodeBlock lang={b.lang} code={b.code} />;
    case "note":
      return (
        <div className="flex gap-3 rounded-[2px] border border-line bg-card px-[14px] py-[10px]">
          <span className="shrink-0 text-[13px] leading-[20px] font-semibold text-warning">{b.label}</span>
          <span className="text-[13px] leading-[20px] text-ink-2">{b.text}</span>
        </div>
      );
    case "table":
      return (
        <div className="overflow-hidden rounded-[2px] border border-line">
          <div className="flex border-b border-line bg-card">
            <div className="w-[120px] shrink-0 px-3 py-2 text-[13px] leading-4 text-ink-3 sm:w-[150px]">{b.head[0]}</div>
            <div className="flex-1 px-3 py-2 text-[13px] leading-4 text-ink-3">{b.head[1]}</div>
          </div>
          {b.rows.map(([k, v], i) => (
            <div key={k} className={cn("flex transition-colors hover:bg-card/60", i < b.rows.length - 1 && "border-b border-line")}>
              <div className="w-[120px] shrink-0 px-3 py-2 font-mono text-[13px] leading-4 text-accent sm:w-[150px]">{k}</div>
              <div className="flex-1 px-3 py-2 text-[13px] leading-4 text-ink-2">{v}</div>
            </div>
          ))}
        </div>
      );
    case "check":
      return renderCheck ? <>{renderCheck()}</> : null;
  }
}
