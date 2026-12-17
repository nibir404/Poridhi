"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Check, FileText, Mic, Minimize2, Plus, Send, Terminal, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { chatPatch, chatThread } from "@/data/exam";
import { EASE } from "./parts";

type Msg = { id: number; role: "user" | "ai"; text?: string; patch?: boolean };

function Typing() {
  return (
    <div className="flex items-center gap-1 px-1 py-2" aria-label="AI Chat is typing">
      {[0, 1, 2].map((i) => (
        <motion.span key={i} className="size-1.5 rounded-full bg-ink-3" animate={{ opacity: [0.3, 1, 0.3], y: [0, -2, 0] }} transition={{ repeat: Infinity, duration: 1, delay: i * 0.15 }} />
      ))}
    </div>
  );
}

export function ChatPanel({ instant, onClose, patch, onPatch, className }: { instant: boolean; onClose: () => void; patch: "pending" | "kept" | "undone"; onPatch: (p: "kept" | "undone") => void; className?: string }) {
  const [msgs, setMsgs] = useState<Msg[]>(instant ? [{ id: 1, role: "user", text: chatThread.question }, { id: 2, role: "ai", patch: true }] : [{ id: 1, role: "user", text: chatThread.question }]);
  const [typing, setTyping] = useState(!instant);
  const [draft, setDraft] = useState("");
  const scroller = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (instant) return;
    const t = window.setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: 2, role: "ai", patch: true }]);
    }, 1400);
    return () => window.clearTimeout(t);
  }, [instant]);
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  }, [msgs, typing]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft("");
    setMsgs((m) => [...m, { id: Date.now(), role: "user", text }]);
    setTyping(true);
    window.setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { id: Date.now() + 1, role: "ai", text: "I can see your terminal and setup_team.sh. Run the checks again after your change — the sudoers check reads the file mode on the machine, not in the editor." }]);
    }, 1300);
  };

  return (
    <section className={cn("flex min-h-0 flex-col overflow-hidden rounded-[2px] border border-line-soft bg-window", className)} aria-label="AI Chat">
      <div className="flex h-11 shrink-0 items-center gap-[10px] border-b border-line pr-[10px] pl-3">
        <span className="flex size-[26px] items-center justify-center rounded-[2px] bg-on-accent">
          <svg viewBox="0 0 24 24" className="size-3.5 text-accent" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        </span>
        <span className="flex-1 text-[13px] leading-4 font-medium text-ink">AI Chat</span>
        <button aria-label="Files context" className="flex size-8 items-center justify-center rounded-[4px] bg-on-accent text-accent">
          <FileText className="size-3.5" strokeWidth={2} />
        </button>
        <button aria-label="Terminal context" className="flex size-8 items-center justify-center rounded-[4px] text-ink-3 transition-colors hover:bg-raised hover:text-ink">
          <Terminal className="size-3.5" strokeWidth={2} />
        </button>
        <button aria-label="Clear chat" onClick={() => setMsgs([])} className="flex size-8 items-center justify-center rounded-[4px] text-ink-3 transition-colors hover:bg-raised hover:text-ink">
          <Trash2 className="size-3.5" strokeWidth={2} />
        </button>
        <span className="h-4 w-px bg-line" />
        <button aria-label="Close AI Chat" onClick={onClose} className="flex size-8 items-center justify-center rounded-[4px] text-ink-3 transition-colors hover:bg-raised hover:text-ink">
          <Minimize2 className="size-3.5 max-lg:hidden" strokeWidth={2} />
          <X className="size-4 lg:hidden" strokeWidth={2} />
        </button>
      </div>

      <div className="mx-3 mt-[10px] flex gap-2 rounded-[2px] border border-warning/25 bg-warning/10 px-3 py-[10px]">
        <AlertCircle className="mt-px size-3.5 shrink-0 text-warning" strokeWidth={2} />
        <p className="text-[12px] leading-[17px] text-ink-2">AI help is allowed. Your prompts and accepted changes are part of the review, so use it like a teammate.</p>
      </div>

      <div ref={scroller} data-lenis-prevent className="flex min-h-0 flex-1 flex-col gap-[14px] overflow-y-auto px-3 py-[14px]">
        <AnimatePresence initial={false}>
          {msgs.map((m) =>
            m.role === "user" ? (
              <motion.div key={m.id} initial={{ opacity: 0, y: 8, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.25, ease: EASE }} className="max-w-[290px] self-end rounded-[2px] bg-raised px-3 py-[10px] text-[13px] leading-[19px] text-ink">
                {m.text}
              </motion.div>
            ) : m.patch ? (
              <motion.div key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }} className="flex flex-col gap-[10px]">
                <p className="text-[13px] leading-5 text-ink-2">
                  sudo ignores files in /etc/sudoers.d unless they are owned by root and mode 0440. <span className="font-mono text-accent">{chatThread.code}</span> creates the file as 0644, so visudo rejects it.
                </p>
                <p className="text-[13px] leading-5 text-ink-2">{chatThread.answer[1]}</p>
                <motion.div layout className={cn("overflow-hidden rounded-[2px] border transition-colors", patch === "kept" ? "border-success/40" : patch === "undone" ? "border-line opacity-60" : "border-line")}>
                  <div className="flex items-center justify-between border-b border-line bg-card px-[10px] py-[6px]">
                    <span className="font-mono text-[11px] leading-[14px] text-ink-3">setup_team.sh · +2</span>
                    {patch === "pending" ? (
                      <div className="flex gap-[10px]">
                        <button onClick={() => onPatch("undone")} className="text-[11px] leading-[14px] text-ink-3 transition-colors hover:text-ink">
                          Undo
                        </button>
                        <button onClick={() => onPatch("kept")} className="text-[11px] leading-[14px] text-accent hover:underline">
                          Keep
                        </button>
                      </div>
                    ) : (
                      <motion.span initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className={cn("flex items-center gap-1 text-[11px]", patch === "kept" ? "text-success" : "text-ink-3")}>
                        {patch === "kept" ? <Check className="size-3" strokeWidth={2.6} /> : null}
                        {patch === "kept" ? "Kept" : "Undone"}
                      </motion.span>
                    )}
                  </div>
                  <div className={cn("bg-window px-[10px] py-2 font-mono text-[11.5px] leading-[18px] whitespace-pre", patch === "undone" ? "text-ink-3 line-through" : "text-success")}>
                    {chatPatch.map((l) => (
                      <div key={l}>+ {l}</div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            ) : (
              <motion.p key={m.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-[13px] leading-5 text-ink-2">
                {m.text}
              </motion.p>
            ),
          )}
        </AnimatePresence>
        {typing && <Typing />}
        {!typing && msgs.length > 0 && (
          <div className="flex items-center gap-2 text-ink-3">
            <Terminal className="size-3" strokeWidth={2} />
            <span className="text-[11px] leading-[14px]">AI Chat can see your terminal and these files</span>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2 border-t border-line px-3 pt-[10px] pb-3">
        <div className="flex items-center gap-[6px] text-ink-3">
          <Plus className="size-3.5" strokeWidth={2} />
          <span className="text-[12px] leading-4">Add Context…</span>
          <span className="flex h-5 items-center rounded-[2px] bg-raised px-[6px] font-mono text-[10px] leading-3 text-ink-2">setup_team.sh</span>
        </div>
        <div className="flex min-h-8 items-end gap-2 rounded-[2px] border border-line bg-window pt-[10px] pr-2 pb-2 pl-3 transition-colors focus-within:border-accent/60">
          <textarea
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
            placeholder="Type @ to mention files, # for refs, / for commands"
            aria-label="Message AI Chat"
            className="min-w-0 flex-1 resize-none bg-transparent text-[12px] leading-[18px] text-ink placeholder:text-ink-3 focus:outline-none"
          />
          <Mic className="mb-2 size-[15px] shrink-0 text-ink-3" strokeWidth={2} />
          <motion.button whileTap={{ scale: 0.9 }} onClick={send} aria-label="Send" className="flex size-8 shrink-0 items-center justify-center rounded-[4px] bg-accent text-on-accent transition-opacity disabled:opacity-50" disabled={!draft.trim()}>
            <Send className="size-[13px]" strokeWidth={2.2} />
          </motion.button>
        </div>
        <div className="flex items-center justify-between text-[11px] leading-[14px]">
          <span className="text-ink-2">
            Ask ⌄ <span className="text-ink-3">puku-ai 2.8</span>
          </span>
          <span className="text-ink-3">Enter to send</span>
        </div>
      </div>
    </section>
  );
}
