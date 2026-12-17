"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { terminalLines } from "@/data/interview";
import { I } from "./parts";

type Line = { prompt?: boolean; text: string };
const PROMPT = "candidate@sandbox:~$ ";

/** I09 · Terminal drawer under the whiteboard: a fake sandbox with canned replies. */
export function TerminalDrawer({ onClose }: { onClose: () => void }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const body = useRef<HTMLDivElement>(null);

  // Type the seeded session in, line by line.
  useEffect(() => {
    let i = 0;
    const id = window.setInterval(() => {
      if (i >= terminalLines.length) return window.clearInterval(id);
      const l = terminalLines[i++];
      setLines((p) => [...p, l]);
    }, 180);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight });
  }, [lines]);

  const run = (cmd: string) => {
    const c = cmd.trim();
    if (c === "clear") return setLines([]);
    const out: Line[] = [{ prompt: true, text: c }];
    if (!c) {
      /* empty line */
    } else if (c.startsWith("curl")) out.push(...terminalLines.slice(1));
    else if (c === "ls") out.push({ text: "redirect-service  docker-compose.yml  README.md" });
    else if (c === "whoami") out.push({ text: "candidate" });
    else if (c === "help") out.push({ text: "Try: curl -sI http://localhost:8080/abc123 · ls · whoami · clear" });
    else out.push({ text: `bash: ${c.split(" ")[0]}: command not found` });
    setLines((p) => [...p, ...out]);
  };

  return (
    <motion.section
      aria-label="Terminal"
      initial={{ height: 0 }}
      animate={{ height: 260 }}
      exit={{ height: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="flex shrink-0 flex-col overflow-hidden border-t border-line bg-terminal"
    >
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-line px-3">
        <I.Terminal />
        <span className="text-[12px] leading-4 text-ink">Terminal</span>
        <span className="hidden truncate text-[11px] leading-[14px] text-ink-3 sm:inline">· sandbox, use it to show a command if it helps your answer</span>
        <span className="grow basis-0" />
        <span className="hidden font-mono text-[10px] leading-3 text-ink-3 sm:inline">⌃`</span>
        <button aria-label="Close terminal" onClick={onClose} className="flex size-6 items-center justify-center rounded-[2px] hover:bg-raised">
          <I.X />
        </button>
      </div>
      <div ref={body} data-lenis-prevent onClick={() => inputRef.current?.focus()} className="flex grow basis-0 cursor-text flex-col gap-1 overflow-y-auto px-[14px] py-[10px] font-mono text-[12px] leading-[18px]">
        {lines.map((l, i) =>
          l.prompt ? (
            <div key={i} className="break-all text-ink-3">
              {PROMPT}
              <span className="text-ink">{l.text}</span>
            </div>
          ) : (
            <div key={i} className="break-all text-ink-2">
              {l.text}
            </div>
          ),
        )}
        <form
          className="flex text-ink-3"
          onSubmit={(e) => {
            e.preventDefault();
            run(input);
            setInput("");
          }}
        >
          <span className="whitespace-pre">{PROMPT}</span>
          <span className="relative grow">
            <input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              aria-label="Terminal input"
              spellCheck={false}
              autoComplete="off"
              className="peer w-full bg-transparent text-ink caret-transparent outline-none"
            />
            <span className="pointer-events-none absolute top-0 animate-pulse text-ink" style={{ left: `${input.length}ch` }}>
              ▍
            </span>
          </span>
        </form>
      </div>
    </motion.section>
  );
}
