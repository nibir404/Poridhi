"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, CircleHelp, ClipboardCheck, CreditCard, Image as ImageIcon, Loader2, Mic, SquareTerminal, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { CourseTile } from "@/components/profile/logos";
import { labOptions, ticketTopics, type TicketTopic } from "@/data/help";
import { useShake } from "@/components/motion/micro";
import { cn } from "@/lib/cn";

const topicIcon: Record<TicketTopic, React.ElementType> = { lab: SquareTerminal, exam: ClipboardCheck, interview: Mic, billing: CreditCard, other: CircleHelp };

export type NewTicketInput = { topic: TicketTopic; lab: string | null; body: string; logs: boolean; screenshot: string | null };

export function NewTicketDrawer({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (t: NewTicketInput) => void }) {
  const [topic, setTopic] = useState<TicketTopic>("lab");
  const [lab, setLab] = useState(labOptions[0].value);
  const [labMenu, setLabMenu] = useState(false);
  const [body, setBody] = useState("The terminal disconnects every few minutes.");
  const [logs, setLogs] = useState(true);
  const [shot, setShot] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  const needsLab = topic === "lab" || topic === "exam" || topic === "interview";
  const valid = body.trim().length >= 8;
  const currentLab = labOptions.find((l) => l.value === lab)!;

  const submitRef = useRef<() => void>(() => {});
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeRef.current();
      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submitRef.current();
    };
    window.addEventListener("keydown", onKey);
    const t = setTimeout(() => textRef.current?.focus(), 350);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, [open]);

  const [bodyCtl, shakeBody] = useShake();
  const submit = async () => {
    if (!valid) {
      shakeBody();
      textRef.current?.focus();
      return;
    }
    if (sending) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 650));
    onSubmit({ topic, lab: needsLab ? lab : null, body, logs: needsLab && logs, screenshot: shot });
    setSending(false);
    setBody("");
    setShot(null);
  };
  useEffect(() => {
    submitRef.current = submit;
  });

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] flex justify-end" initial={{ opacity: 1 }} exit={{ opacity: 1 }} data-lenis-prevent>
          <motion.button
            aria-label="Close new ticket"
            className="absolute inset-0 cursor-default bg-[color-mix(in_srgb,_var(--c-frame)_72%,_transparent)] backdrop-blur-[1px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="new-ticket-title"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 40 }}
            className="relative flex h-full w-full flex-col border-l border-line bg-card sm:w-[440px]"
          >
            <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line px-5 sm:px-6">
              <h2 id="new-ticket-title" className="flex-1 text-[16px] leading-5 font-medium text-ink">
                New ticket
              </h2>
              <button onClick={onClose} aria-label="Close" className="flex size-8 items-center justify-center rounded-[4px] text-ink-2 transition-colors hover:bg-raised hover:text-ink">
                <X className="size-4" strokeWidth={1.6} />
              </button>
            </header>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                submit();
              }}
              className="flex min-h-0 flex-1 flex-col"
            >
              <div className="flex flex-1 flex-col gap-7 overflow-y-auto p-5 sm:p-6">
                {/* Topic */}
                <fieldset className="flex flex-col gap-[10px]">
                  <legend className="mb-[10px] text-[13px] leading-4 font-medium text-ink">What&apos;s it about?</legend>
                  <div className="flex flex-wrap gap-2">
                    {ticketTopics.map((t, i) => {
                      const Icon = topicIcon[t.value];
                      const on = topic === t.value;
                      return (
                        <motion.button
                          key={t.value}
                          type="button"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.1 + i * 0.035 }}
                          whileTap={{ scale: 0.96 }}
                          aria-pressed={on}
                          onClick={() => setTopic(t.value)}
                          className={cn(
                            "flex h-8 items-center gap-1.5 rounded-[4px] border px-3 text-[13px] leading-4 transition-colors",
                            on ? "border-accent bg-accent-tint text-ink" : "border-line text-ink-2 hover:border-line-strong hover:text-ink",
                          )}
                        >
                          <Icon className={cn("size-3.5", on ? "text-accent" : "text-ink-2")} strokeWidth={2} />
                          {t.label}
                        </motion.button>
                      );
                    })}
                  </div>
                </fieldset>

                {/* Lab picker */}
                <AnimatePresence initial={false}>
                  {needsLab && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="relative flex flex-col gap-[10px]">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] leading-4 font-medium text-ink">Which lab?</span>
                        <span className="text-[12px] leading-4 text-ink-4">From your last session</span>
                      </div>
                      <button
                        type="button"
                        aria-haspopup="listbox"
                        aria-expanded={labMenu}
                        onClick={() => setLabMenu((v) => !v)}
                        className="flex h-10 items-center gap-[10px] rounded-[4px] border border-line bg-card px-[10px] text-left transition-colors hover:border-line-strong"
                      >
                        <CourseTile course={currentLab.course} mark={currentLab.course === "linux" ? 13 : 14} />
                        <span className="flex-1 truncate text-[13px] leading-4 text-ink">{currentLab.label}</span>
                        <ChevronDown className={cn("size-3.5 text-ink-2 transition-transform", labMenu && "rotate-180")} strokeWidth={1.8} />
                      </button>
                      <AnimatePresence>
                        {labMenu && (
                          <motion.ul
                            role="listbox"
                            initial={{ opacity: 0, y: -4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            transition={{ duration: 0.15 }}
                            className="absolute inset-x-0 top-[calc(100%+4px)] z-10 rounded-[4px] border border-line-strong bg-raised p-1 shadow-xl shadow-black/50"
                          >
                            {labOptions.map((l) => (
                              <li key={l.value}>
                                <button
                                  type="button"
                                  role="option"
                                  aria-selected={l.value === lab}
                                  onClick={() => {
                                    setLab(l.value);
                                    setLabMenu(false);
                                  }}
                                  className="flex h-9 w-full items-center gap-[10px] rounded-[3px] px-2 text-left text-[13px] text-ink-2 hover:bg-pill hover:text-ink"
                                >
                                  <CourseTile course={l.course} mark={l.course === "linux" ? 13 : 14} />
                                  <span className="flex-1 truncate">{l.label}</span>
                                  {l.value === lab && <Check className="size-3.5 text-accent" />}
                                </button>
                              </li>
                            ))}
                          </motion.ul>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Body */}
                <div className="flex flex-col gap-[10px]">
                  <label htmlFor="ticket-body" className="text-[13px] leading-4 font-medium text-ink">
                    What happened?
                  </label>
                  <motion.div animate={bodyCtl} className="relative flex flex-col">
                  <textarea
                    id="ticket-body"
                    ref={textRef}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder="What were you doing, and what did you see?"
                    className="h-[120px] resize-none rounded-[4px] border border-line bg-card px-3 py-[10px] text-[13px] leading-5 text-ink placeholder:text-ink-4 transition-[border-color,box-shadow] hover:border-line-strong focus:border-accent focus:shadow-[0_0_0_3px_rgb(176_179_252/0.12)] focus:outline-none"
                  />
                  <AnimatePresence>
                    {!valid && (
                      <motion.span
                        initial={{ opacity: 0, y: 2 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        className="pointer-events-none absolute right-2.5 bottom-2 font-mono text-[11px] text-ink-4"
                      >
                        {8 - body.trim().length} more
                      </motion.span>
                    )}
                  </AnimatePresence>
                  </motion.div>
                  <div className="flex flex-wrap items-center gap-[10px]">
                    {needsLab ? (
                      <label className="flex flex-1 cursor-pointer items-center gap-[10px] text-[13px] leading-4 text-ink-2 select-none">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={logs}
                          onClick={() => setLogs((v) => !v)}
                          className={cn("flex size-4 items-center justify-center rounded-[3px] border transition-colors", logs ? "border-accent bg-accent" : "border-line-strong bg-card")}
                        >
                          {logs && (
                            <svg viewBox="0 0 10 10" className="size-2.5" aria-hidden>
                              <motion.path d="M2 5.2l2 2 4-4.4" fill="none" stroke="var(--c-on-accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.2 }} />
                            </svg>
                          )}
                        </button>
                        Attach machine logs
                      </label>
                    ) : (
                      <span className="flex-1" />
                    )}
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => setShot(e.target.files?.[0]?.name ?? null)}
                    />
                    {shot ? (
                      <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 500, damping: 30 }} className="flex max-w-[200px] items-center gap-1.5 rounded-[4px] bg-raised py-1 pr-1 pl-2 text-[12px] text-ink-2">
                        <ImageIcon className="size-3.5 text-accent" strokeWidth={1.6} />
                        <span className="truncate">{shot}</span>
                        <button type="button" aria-label="Remove screenshot" onClick={() => setShot(null)} className="flex size-5 items-center justify-center rounded-[3px] hover:bg-pill">
                          <X className="size-3" />
                        </button>
                      </motion.span>
                    ) : (
                      <button type="button" onClick={() => fileRef.current?.click()} className="flex items-center gap-1.5 text-[13px] leading-4 text-accent transition-colors hover:text-accent-hover">
                        <ImageIcon className="size-3.5" strokeWidth={1.6} />
                        Add screenshot
                      </button>
                    )}
                  </div>
                </div>
              </div>

              <footer className="flex items-center justify-end gap-2 border-t border-line px-5 py-4 pb-[max(16px,env(safe-area-inset-bottom))] sm:px-6">
                <span className="mr-auto hidden font-mono text-[11px] text-ink-4 sm:inline">⌘ + Enter to send</span>
                <Button type="button" variant="ghost" onClick={onClose} className="text-ink-2">
                  Cancel
                </Button>
                <Button type="submit" variant="primary" disabled={sending} aria-disabled={!valid} className={cn("group min-w-[84px]", !valid && "opacity-40")}>
                  {sending ? "Sending" : "Send"}
                  {sending ? <Loader2 className="size-3.5 animate-spin" /> : <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" strokeWidth={1.8} />}
                </Button>
              </footer>
            </form>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
