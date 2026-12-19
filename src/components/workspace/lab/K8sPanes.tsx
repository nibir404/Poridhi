"use client";

import { motion } from "framer-motion";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui";
import { k8sManifest } from "@/data/labs/k8s-pod";
import { CodeEditor, type Tok } from "../CodeEditor";
import { StatusBar } from "./Panes";

/** Tokenise the manifest with the editor's design colours: keys accent, values green, list dashes amber. */
function yamlTokens(src: string): Tok[][] {
  return src.split("\n").map((line) => {
    const m = /^(\s*)(- )?([\w.]+)(:)(\s*)(.*)$/.exec(line);
    if (!m) return [{ t: line }];
    const [, indent, dash, key, colon, sp, value] = m;
    const toks: Tok[] = [{ t: indent }];
    if (dash) toks.push({ t: dash, c: "o" });
    toks.push({ t: key, c: "k" }, { t: colon + sp });
    if (value) toks.push({ t: value, c: /^\d+$/.test(value) ? "o" : "s" });
    return toks;
  });
}

/** Puku editor for the Kubernetes lab: shows my-pod.yaml once it has been written in the terminal. */
export function K8sEditorPane({ hasFile, onRun, canRun }: { hasFile: boolean; onRun: (cmd: string) => void; canRun: boolean }) {
  const lines = useMemo(() => yamlTokens(k8sManifest), []);
  const [cursor, setCursor] = useState({ line: 3, col: 9 });
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1">
        <aside aria-label="Explorer" className="hidden w-[200px] shrink-0 flex-col gap-[2px] border-r border-line bg-window px-2 py-[10px] md:flex">
          <div className="px-2 pt-1 pb-2 font-mono text-[10px] leading-3 tracking-[0.08em] text-ink-3">EXPLORER</div>
          <div className="flex h-[26px] shrink-0 items-center gap-[6px] px-2 text-[13px] leading-4 text-ink">ubuntu</div>
          {hasFile ? (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 26 }} className="flex shrink-0 items-center gap-2 overflow-hidden rounded-[2px] bg-raised pr-2 pl-[26px] text-[13px] leading-4 text-ink">
              <span className="w-3 font-mono text-[10px] leading-3 text-accent">y</span>
              my-pod.yaml
            </motion.div>
          ) : (
            <span className="pl-[26px] text-[12px] leading-4 text-ink-3">No files yet</span>
          )}
        </aside>
        <div className="flex min-w-0 flex-1 flex-col">
          {hasFile ? (
            <>
              <div className="no-scrollbar flex h-[36px] shrink-0 items-center justify-between overflow-x-auto border-b border-line">
                <div className="flex h-full shrink-0 items-center gap-2 border-t border-r border-t-accent border-r-line bg-window px-[14px] text-[12px] leading-4 text-ink">my-pod.yaml</div>
                <div className="flex shrink-0 items-center gap-2 px-2">
                  <Button onClick={() => onRun("kubectl apply -f my-pod.yaml")} disabled={!canRun} className="border-line bg-transparent text-[12px] text-ink">
                    kubectl apply -f my-pod.yaml
                  </Button>
                </div>
              </div>
              <CodeEditor lines={lines} cursorLine={cursor.line} onCursor={(line, col) => setCursor({ line, col })} />
            </>
          ) : (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
              <p className="max-w-[340px] text-[13px] leading-[20px] text-ink-3">
                <span className="font-mono text-ink-2">my-pod.yaml</span> isn&apos;t written yet. Step 1 · Option 2 creates it with <span className="font-mono text-accent">vim my-pod.yaml</span>.
              </p>
              <Button variant="primary" disabled={!canRun} onClick={() => onRun("vim my-pod.yaml")}>
                Run vim my-pod.yaml
              </Button>
            </div>
          )}
        </div>
      </div>
      <StatusBar left={hasFile ? `my-pod.yaml · YAML · Ln ${cursor.line + 1}, Col ${cursor.col}` : "Puku editor · ~/"} right={hasFile ? "Saved" : "Waiting for my-pod.yaml"} />
    </div>
  );
}
