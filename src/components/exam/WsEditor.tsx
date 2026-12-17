"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Book, Diamond, Circle as CircleIcon, Eraser, Hand, Lock, MessageSquare, MessageSquareOff, MousePointer2, MoveRight, Pencil, Square, Terminal as TermIcon, Type } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { chatPatch, exam, reflectionDraft, reflectionPrompt, scriptLines, terminalLines, terminalReplies, type CodeLine } from "@/data/exam";
import { EASE } from "./parts";

const toneCls: Record<string, string> = { ink: "text-ink-2", dim: "text-ink-3", comment: "text-ink-3", accent: "text-accent", warm: "text-warning", green: "text-success" };

/* --------------------------------- Tabs ---------------------------------- */

export type EditorView = "code" | "reflect" | "board";

export function EditorTabs({ view, onView, extraFiles, chatOpen, onChat, chatHint }: { view: EditorView; onView: (v: EditorView) => void; extraFiles?: boolean; chatOpen: boolean; onChat: () => void; chatHint?: React.ReactNode }) {
  const files: { v: EditorView | null; label: string; dot?: boolean; icon?: React.ReactNode; dim?: boolean }[] =
    view === "board"
      ? [
          { v: "code", label: "setup_team.sh" },
          { v: "board", label: "plan.board", icon: <Pencil className="size-3 text-accent" strokeWidth={2} /> },
        ]
      : view === "reflect"
        ? [
            { v: "code", label: "setup_team.sh" },
            { v: "reflect", label: "REFLECTION.md", dot: true },
          ]
        : extraFiles
          ? [
              { v: "code", label: "setup_team.sh", dot: true },
              { v: null, label: "TASK.md", icon: <Lock className="size-3 text-ink-3" strokeWidth={2} /> },
              { v: "reflect", label: "REFLECTION.md" },
              { v: null, label: "checks/", dim: true },
            ]
          : [
              { v: "code", label: "setup_team.sh", dot: true },
              { v: "reflect", label: "REFLECTION.md" },
            ];
  return (
    <div className="relative flex h-9 shrink-0 items-end border-b border-line bg-terminal">
      <div className="no-scrollbar flex min-w-0 flex-1 overflow-x-auto">
        {files.map((f) => {
          const on = f.v === view;
          return (
            <button
              key={f.label}
              disabled={!f.v}
              onClick={() => f.v && onView(f.v)}
              className={cn(
                "relative flex h-9 shrink-0 items-center gap-2 border-r border-line px-[14px] text-[12px] leading-4 transition-colors disabled:cursor-default",
                on ? "bg-window text-ink" : f.dim ? "text-ink-4" : "text-ink-3 hover:text-ink-2",
              )}
            >
              {on && <motion.span layoutId="editor-tab" className="absolute inset-x-0 top-0 h-0.5 bg-accent" />}
              {f.icon}
              {f.label}
              {f.dot && <span className="size-[6px] rounded-full bg-warning" />}
            </button>
          );
        })}
      </div>
      <div className="flex h-9 items-center gap-2 pr-2">
        {view === "reflect" ? (
          <>
            <span className="text-[11px] leading-[14px] text-ink-3 max-md:hidden">Off while you reflect</span>
            <span className="flex h-8 items-center gap-[6px] rounded-[4px] border border-line px-2 opacity-50" title="AI Chat is off for the reflection">
              <MessageSquareOff className="size-[13px] text-ink-3" strokeWidth={2} />
              <span className="text-[12px] text-ink-3 max-sm:hidden">AI Chat</span>
            </span>
          </>
        ) : view === "board" ? (
          <span className="text-[11px] leading-[14px] text-ink-3 max-md:hidden">Optional · saved with your submission</span>
        ) : (
          <button
            onClick={onChat}
            className={cn("flex h-8 items-center gap-[6px] rounded-[4px] border px-2 transition-colors", chatOpen ? "border-transparent bg-on-accent text-accent" : "border-accent text-ink hover:bg-on-accent/60")}
          >
            <MessageSquare className={cn("size-[13px]", chatOpen ? "text-accent" : "text-ink-2")} strokeWidth={2} />
            <span className="text-[12px] leading-4">AI Chat</span>
            <span className="font-mono text-[10px] leading-3 text-ink-3 max-sm:hidden">⌘L</span>
          </button>
        )}
      </div>
      {chatHint}
    </div>
  );
}

/* --------------------------------- Code ---------------------------------- */

export function CodeView({ patched, readOnly }: { patched: boolean; readOnly?: boolean }) {
  const [active, setActive] = useState<number | null>(null);
  const lines: (CodeLine & { added?: boolean })[] = useMemo(() => {
    if (!patched) return scriptLines;
    const extra = chatPatch.map((t) => Object.assign([[t, "ink"]] as CodeLine, { added: true }));
    return [...scriptLines, ...extra];
  }, [patched]);
  return (
    <div data-lenis-prevent className={cn("min-h-0 flex-1 overflow-auto px-3 py-[14px] font-mono text-[12px] leading-[21px] sm:px-[18px] sm:text-[12.5px]", readOnly && "opacity-70")}>
      {lines.map((l, i) => {
        const added = (l as { added?: boolean }).added;
        return (
          <motion.div
            key={i}
            onClick={() => setActive(i)}
            initial={added ? { backgroundColor: "rgba(148,199,160,0.25)", opacity: 0, x: -6 } : false}
            animate={added ? { backgroundColor: "rgba(148,199,160,0.06)", opacity: 1, x: 0 } : undefined}
            transition={{ duration: 0.8 }}
            className={cn("flex cursor-text whitespace-pre rounded-[2px] transition-colors", active === i ? "bg-raised/70" : "hover:bg-raised/30")}
          >
            <span className={cn("w-7 shrink-0 select-none text-right pr-3 sm:w-8", active === i ? "text-ink-3" : "text-ink-4")}>{i + 1}</span>
            <span className={added ? "text-success" : undefined}>
              {added && "+ "}
              {l.map(([t, tone], j) => (
                <span key={j} className={toneCls[tone]}>
                  {t}
                </span>
              ))}
              {i === lines.length - 1 && !readOnly && <span className="ml-px inline-block h-[15px] w-[2px] translate-y-[3px] animate-pulse bg-accent" />}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}

/* -------------------------------- Reflect -------------------------------- */

export function ReflectView() {
  const [text, setText] = useState(reflectionDraft);
  const [saved, setSaved] = useState(true);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  useEffect(() => {
    setSaved(false);
    const t = window.setTimeout(() => setSaved(true), 700);
    return () => window.clearTimeout(t);
  }, [text]);
  const enough = words >= 80;
  const pct = Math.min(100, (words / 80) * 100);
  return (
    <div data-lenis-prevent className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto px-4 py-5 sm:px-10 sm:py-7">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-[2px] bg-accent/15 px-2 py-[2px] font-mono text-[10px] leading-3 tracking-[0.06em] text-accent">STEP 4 · REFLECT</span>
        <span className="text-[12px] leading-4 text-ink-3">Counts for 15 points · 80–200 words</span>
      </div>
      <h2 className="text-[17px] leading-6 font-medium text-ink sm:text-[20px] sm:leading-7">{reflectionPrompt}</h2>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Your reflection"
        className="min-h-[220px] flex-1 resize-none rounded-[2px] border border-accent bg-card px-[18px] py-4 text-[14px] leading-[23px] text-ink caret-accent transition-shadow focus:shadow-[0_0_0_3px_rgb(176_179_252/0.15)] focus:outline-none"
      />
      <div className="flex flex-wrap items-center gap-3">
        <span className={cn("font-mono text-[12px] leading-4 tabular-nums", enough ? "text-success" : "text-warning")}>
          {words} / 80 words
        </span>
        <div className="h-[3px] w-[120px] overflow-hidden rounded-[2px] bg-line-strong">
          <motion.div className={cn("h-full rounded-[2px]", enough ? "bg-success" : "bg-warning")} animate={{ width: `${pct}%` }} transition={{ duration: 0.4, ease: EASE }} />
        </div>
        <span className="flex-1" />
        <span className="text-[12px] leading-4 text-ink-3">{saved ? "Saved" : "Saving…"} · your own words, AI Chat is off for this step</span>
      </div>
    </div>
  );
}

/* --------------------------------- Board --------------------------------- */

const tools = [
  { k: "hand", I: Hand },
  { k: "select", I: MousePointer2 },
  { k: "rect", I: Square },
  { k: "diamond", I: Diamond },
  { k: "circle", I: CircleIcon },
  { k: "arrow", I: MoveRight },
  { k: "pen", I: Pencil },
  { k: "text", I: Type },
  { k: "eraser", I: Eraser },
];

export function BoardView({ onTerminal }: { onTerminal: () => void }) {
  const [tool, setTool] = useState("select");
  const [zoom, setZoom] = useState(100);
  const [sel, setSel] = useState<string | null>("alice");
  const nodes = [
    { id: "devs", x: 20, y: 170, w: 130, title: "group: devs", cls: "bg-accent-tint border-accent" },
    { id: "alice", x: 270, y: 170, w: 160, title: "alice", sub: "sudo · systemctl only", mono: true, cls: "bg-success-tint border-success" },
    { id: "bob", x: 560, y: 78, w: 160, title: "bob", sub: "no sudo", cls: "bg-warning-tint border-warning" },
    { id: "cron", x: 560, y: 258, w: 160, title: "nightly clean-up", sub: "cron · runs as bob", cls: "bg-warning-tint border-warning" },
  ];
  return (
    <div className="relative min-h-0 flex-1 overflow-hidden bg-page" style={{ backgroundImage: "radial-gradient(circle, rgba(238,238,229,0.08) 1px, transparent 1.5px)", backgroundSize: "22px 22px" }}>
      <div className="absolute top-[14px] left-1/2 z-10 flex h-10 -translate-x-1/2 items-center gap-0.5 rounded-[2px] border border-line bg-card px-1.5">
        {tools.map(({ k, I }) => (
          <button key={k} aria-label={k} onClick={() => setTool(k)} className={cn("relative flex size-7 items-center justify-center rounded-[2px] transition-colors", tool === k ? "text-accent" : "text-ink-2 hover:bg-raised")}>
            {tool === k && <motion.span layoutId="board-tool" className="absolute inset-0 rounded-[2px] bg-on-accent" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
            <I className="relative size-[15px]" strokeWidth={2} />
          </button>
        ))}
      </div>
      <button className="absolute top-[14px] right-[14px] z-10 flex h-8 items-center gap-[6px] rounded-[4px] border border-line bg-card px-3 text-[12px] text-ink transition-colors hover:bg-raised max-md:hidden">
        <Book className="size-3.5 text-ink-2" strokeWidth={2} /> Shapes
      </button>

      <motion.div className="absolute top-1/2 left-1/2 h-[420px] w-[780px]" animate={{ scale: zoom / 100, x: "-50%", y: "-50%" }} transition={{ type: "spring", stiffness: 260, damping: 30 }}>
        <svg width="780" height="420" viewBox="0 0 780 420" className="absolute inset-0" aria-hidden>
          <motion.g initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 1 }} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-ink-3">
            <motion.path d="M150 202H270" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.2 }} />
            <path d="m262 197 8 5-8 5" />
            <motion.path d="M430 190 560 110" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.4 }} />
            <path d="m551 110 9 0-4 8" />
            <motion.path d="M430 214 560 290" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.5 }} />
            <path d="m556 282 4 8-9 0" />
          </motion.g>
          <motion.path d="M280 234C250 300 180 300 110 234" fill="none" stroke="currentColor" className="text-success" strokeWidth="1.5" strokeDasharray="4 4" animate={{ strokeDashoffset: [0, -16] }} transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }} />
          <path d="m116 242-6-8 10 1" fill="none" stroke="currentColor" className="text-success" strokeWidth="1.5" />
        </svg>
        {nodes.map((n, i) => (
          <motion.button
            key={n.id}
            onClick={() => setSel(n.id)}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 + i * 0.08 }}
            whileTap={{ scale: 0.97 }}
            style={{ left: n.x, top: n.y, width: n.w }}
            className={cn("absolute flex h-16 flex-col items-center justify-center gap-[3px] rounded-[2px] border-[1.5px] transition-shadow hover:shadow-[0_10px_24px_-10px_rgba(0,0,0,0.6)]", n.cls, sel === n.id && "shadow-[0_0_0_3px_rgb(176_179_252/0.25)]")}
          >
            <span className="text-[13px] leading-4 text-ink">{n.title}</span>
            {n.sub && <span className={cn("text-[11px] leading-[14px] text-ink-3", n.mono && "font-mono")}>{n.sub}</span>}
          </motion.button>
        ))}
        <span className="absolute top-[296px] left-[120px] font-mono text-[12px] leading-4 whitespace-pre text-success">/etc/sudoers.d/alice</span>
      </motion.div>

      <div className="absolute bottom-[14px] left-[14px] z-10 flex h-8 items-center gap-[10px] rounded-[2px] border border-line bg-card px-[10px] text-ink-2">
        <button aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(50, z - 10))} className="text-[13px] hover:text-ink">
          −
        </button>
        <span className="w-9 text-center font-mono text-[11px] tabular-nums">{zoom}%</span>
        <button aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(150, z + 10))} className="text-[13px] hover:text-ink">
          +
        </button>
        <span className="h-[14px] w-px bg-line" />
        <button aria-label="Undo" className="text-[12px] hover:text-ink">↶</button>
        <button aria-label="Redo" className="text-[12px] hover:text-ink">↷</button>
      </div>
      <button onClick={onTerminal} className="absolute right-[14px] bottom-[14px] z-10 flex h-8 items-center gap-2 rounded-[4px] border border-line bg-card px-3 text-[12px] text-ink transition-colors hover:bg-raised">
        <TermIcon className="size-[13px] text-ink-2" strokeWidth={2} /> Terminal <span className="font-mono text-[10px] text-ink-3">⌃`</span>
      </button>
    </div>
  );
}

/* -------------------------------- Terminal ------------------------------- */

export type OutLine = { text: string; cls?: string };

export function TerminalPane({ tab, onTab, output, className, readOnly }: { tab: "terminal" | "output"; onTab: (t: "terminal" | "output") => void; output: OutLine[]; className?: string; readOnly?: boolean }) {
  const [lines, setLines] = useState<{ prompt?: boolean; text: string }[]>(terminalLines);
  const [cmd, setCmd] = useState("");
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [lines, output, tab]);
  const run = () => {
    const c = cmd.trim();
    if (c === "clear") {
      setLines([]);
      setCmd("");
      return;
    }
    const reply = terminalReplies[c] ?? (c ? [`bash: ${c.split(" ")[0]}: try id, ls, whoami, sudo -l -U alice`] : []);
    setLines((l) => [...l, { prompt: true, text: c }, ...reply.map((t) => ({ text: t }))]);
    setCmd("");
  };
  return (
    <div className={cn("flex min-h-0 flex-col border-t border-line bg-terminal", className)}>
      <div className="flex h-[34px] shrink-0 items-center gap-4 border-b border-line px-[14px]">
        {(["terminal", "output"] as const).map((t) => (
          <button key={t} onClick={() => onTab(t)} className={cn("relative h-[34px] text-[12px] leading-4 transition-colors", tab === t ? "text-ink" : "text-ink-3 hover:text-ink-2")}>
            {t === "terminal" ? "Terminal" : "Check output"}
            {tab === t && <motion.span layoutId="term-tab" className="absolute inset-x-0 bottom-0 h-px bg-ink-3" />}
          </button>
        ))}
      </div>
      <div ref={scroller} data-lenis-prevent className="min-h-0 flex-1 overflow-auto px-[14px] py-[10px] font-mono text-[11.5px] leading-[19px] whitespace-pre text-ink-2 sm:text-[12px]">
        <AnimatePresence mode="wait" initial={false}>
          {tab === "terminal" ? (
            <motion.div key="t" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
              {lines.map((l, i) => (
                <div key={i}>
                  {l.prompt && <span className="text-success">{exam.host}</span>}
                  {l.prompt && ":~$ "}
                  {l.text}
                </div>
              ))}
              {!readOnly && (
                <label className="flex">
                  <span className="text-success">{exam.host}</span>:~$&nbsp;
                  <input
                    value={cmd}
                    onChange={(e) => setCmd(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && run()}
                    aria-label="Terminal input"
                    spellCheck={false}
                    autoComplete="off"
                    className="min-w-0 flex-1 bg-transparent text-ink caret-accent focus:outline-none"
                  />
                </label>
              )}
            </motion.div>
          ) : (
            <motion.div key="o" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.12 }}>
              {output.length === 0 && <span className="text-ink-3">No checks run yet. Press Run checks (⌘↵).</span>}
              {output.map((l, i) => (
                <motion.div key={i} initial={{ opacity: 0, x: -4 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.15 }} className={l.cls}>
                  {l.text}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
