"use client";

import { useMemo, useState } from "react";
import { CodeEditor, type Tok } from "../CodeEditor";
import { StatusBar } from "./Panes";

/** Puku editor for README labs: the VM's home folder with the lab README open (read-only). */
export function GuideEditorPane({ readme }: { readme: string }) {
  const lines = useMemo<Tok[][]>(() => readme.split("\n").map((l) => [{ t: l, c: l.startsWith("#") ? "k" : l.startsWith("```") ? "c" : undefined }]), [readme]);
  const [cursor, setCursor] = useState({ line: 0, col: 1 });
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1">
        <aside aria-label="Explorer" className="hidden w-[200px] shrink-0 flex-col gap-[2px] border-r border-line bg-window px-2 py-[10px] md:flex">
          <div className="px-2 pt-1 pb-2 font-mono text-[10px] leading-3 tracking-[0.08em] text-ink-3">EXPLORER</div>
          <div className="flex h-[26px] shrink-0 items-center px-2 text-[13px] leading-4 text-ink">ubuntu</div>
          <div className="flex h-[26px] shrink-0 items-center gap-2 rounded-[2px] bg-raised pr-2 pl-[26px] text-[13px] leading-4 text-ink">
            <span className="w-3 font-mono text-[10px] leading-3 text-accent">#</span>
            README.md
          </div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          <div className="flex h-[36px] shrink-0 border-b border-line">
            <div className="flex h-full items-center border-t border-r border-t-accent border-r-line bg-window px-[14px] text-[12px] leading-4 text-ink">README.md</div>
          </div>
          <CodeEditor lines={lines} cursorLine={cursor.line} onCursor={(line, col) => setCursor({ line, col })} />
        </div>
      </div>
      <StatusBar left={`README.md · Markdown · Ln ${cursor.line + 1}, Col ${cursor.col}`} right="Read-only" />
    </div>
  );
}
