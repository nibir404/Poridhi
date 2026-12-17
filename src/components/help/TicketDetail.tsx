"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, ChevronLeft, Paperclip, RotateCw, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { CourseTile } from "@/components/profile/logos";
import { StatusPill, Toast } from "@/components/profile/primitives";
import { createdTicket, solvedMessage, ticketThread, tickets, type ThreadItem, type Ticket } from "@/data/help";
import { user } from "@/data/user";
import { cn } from "@/lib/cn";
import { HelpHeader } from "./HelpHeader";

const statusLabel = { open: "Open", progress: "In progress", solved: "Solved" } as const;
const statusText = { open: "text-accent", progress: "text-warning", solved: "text-success" } as const;

function Message({ m, index }: { m: Extract<ThreadItem, { kind: "message" }>; index: number }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0, transition: { delay: index * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] } }}
      className="flex gap-3"
    >
      <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-[2px] text-[11px] leading-[14px] font-medium", m.author === "you" ? "bg-on-accent text-accent" : "bg-success-tint text-success")}>
        {m.initials}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] leading-4 font-medium text-ink">{m.name}</span>
          <span className="font-mono text-[11px] leading-[14px] text-ink-4">{m.when}</span>
        </div>
        <p className="text-[14px] leading-[22px] break-words text-ink-2">{m.body}</p>
      </div>
    </motion.div>
  );
}

function Event({ body }: { body: string }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }} className="flex items-center gap-3">
      <span className="flex w-7 shrink-0 justify-center text-ink-2">
        <RotateCw className="size-3.5" strokeWidth={1.8} />
      </span>
      <span className="font-mono text-[11px] leading-[14px] text-ink-3">{body}</span>
    </motion.div>
  );
}

export function TicketDetail({ id }: { id: string }) {
  const state = useScreenState<"open" | "solved">("open");
  return <Detail key={state} id={id} initialSolved={state === "solved"} />;
}

function Detail({ id, initialSolved }: { id: string; initialSolved: boolean }) {
  const ticket: Ticket = [...tickets, createdTicket].find((t) => t.id === id) ?? { ...tickets[0], id };
  const [solved, setSolved] = useState(initialSolved || ticket.status === "solved");
  const [thread, setThread] = useState<ThreadItem[]>(ticketThread);
  const [expanded, setExpanded] = useState(false);
  const [reply, setReply] = useState("");
  const [feedback, setFeedback] = useState<"yes" | "no" | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const endRef = useRef<HTMLDivElement>(null);
  const status = solved ? "solved" : ticket.status;
  const ta = thread.find((m) => m.kind === "message" && m.author === "ta") as Extract<ThreadItem, { kind: "message" }> | undefined;
  const taFirst = ta?.name.split(" ")[0] ?? "support";

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [thread.length]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const body = reply.trim();
    if (!body) return;
    setThread((t) => [...t, { kind: "message", author: "you", name: "You", initials: user.initials, when: "just now", body }]);
    setReply("");
  };

  const earlier = thread.length;

  return (
    <div className="flex flex-col gap-6">
      <HelpHeader tab="tickets" />

      <div className="flex flex-col gap-4">
        <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <Link href="/app/help" aria-label="Back to tickets" className="flex size-8 shrink-0 items-center justify-center rounded-[4px] border border-line text-ink-2 transition-colors hover:border-line-strong hover:bg-raised hover:text-ink">
            <ChevronLeft className="size-3.5" strokeWidth={1.8} />
          </Link>
          <h2 className="min-w-0 text-[16px] leading-5 font-medium text-ink">{ticket.title}</h2>
          <AnimatePresence mode="wait">
            <motion.span key={status} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.85 }}>
              <StatusPill tone={status}>{statusLabel[status]}</StatusPill>
            </motion.span>
          </AnimatePresence>
          <span className="w-full font-mono text-[11px] leading-[14px] text-ink-4 sm:w-auto">
            #{ticket.id} · {solved ? "solved 5m ago" : "opened 2h ago"}
          </span>
        </motion.div>

        <div className="flex flex-col items-start gap-4 lg:flex-row">
          {/* Thread */}
          <section className={cn("flex w-full min-w-0 flex-col rounded-[2px] border border-line bg-card lg:flex-1", !solved && "min-h-[420px] lg:min-h-[560px]")}>
            {solved ? (
              <>
                <div className="flex flex-col gap-4 p-5 sm:p-6">
                  <button onClick={() => setExpanded((v) => !v)} className="flex items-center gap-2 self-start text-[13px] leading-4 text-ink-3 transition-colors hover:text-ink">
                    <ChevronDown className={cn("size-3.5 transition-transform", expanded && "rotate-180")} strokeWidth={1.8} />
                    {expanded ? "Hide earlier messages" : `Show ${earlier} earlier messages`}
                  </button>
                  <AnimatePresence initial={false}>
                    {expanded && (
                      <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex flex-col gap-5 overflow-hidden border-b border-line pb-5">
                        {thread.map((m, i) => (m.kind === "message" ? <Message key={i} m={m} index={i} /> : <Event key={i} body={m.body} />))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <Message m={solvedMessage as Extract<ThreadItem, { kind: "message" }>} index={0} />
                </div>
                <div className="flex flex-wrap items-center gap-4 border-t border-line px-5 py-5 sm:px-6">
                  <AnimatePresence mode="wait">
                    {feedback ? (
                      <motion.div key="thanks" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
                        <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 400, damping: 14 }} className="flex size-8 items-center justify-center rounded-[2px] bg-success-tint text-success">
                          <ThumbsUp className="size-4" strokeWidth={1.8} />
                        </motion.span>
                        <span className="flex flex-col gap-0.5">
                          <span className="text-[14px] leading-5 font-medium text-ink">{feedback === "yes" ? "Thanks — glad it’s fixed" : "Sorry about that. We reopened it."}</span>
                          <span className="text-[12px] leading-4 text-ink-3">{feedback === "yes" ? `${taFirst} will see your feedback.` : `${taFirst} will pick it back up shortly.`}</span>
                        </span>
                      </motion.div>
                    ) : (
                      <motion.div key="ask" exit={{ opacity: 0, y: -6 }} className="flex w-full flex-wrap items-center gap-4">
                        <span className="flex min-w-0 flex-1 basis-[200px] flex-col gap-0.5">
                          <span className="text-[14px] leading-5 font-medium text-ink">Did this solve it?</span>
                          <span className="text-[12px] leading-4 text-ink-3">One tap helps {taFirst} and the TA team.</span>
                        </span>
                        <div className="flex gap-3">
                          <Button variant="primary" onClick={() => setFeedback("yes")}>
                            <Check className="size-3.5" strokeWidth={2} />
                            Yes
                          </Button>
                          <Button
                            className="text-ink"
                            onClick={() => {
                              setFeedback("no");
                              setTimeout(() => {
                                setSolved(false);
                                setToast("Ticket reopened");
                              }, 1200);
                            }}
                          >
                            No
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <>
                <div data-lenis-prevent className="flex max-h-[60vh] flex-1 flex-col gap-5 overflow-y-auto p-5 sm:p-6 lg:max-h-none">
                  {thread.map((m, i) => (m.kind === "message" ? <Message key={i} m={m} index={i} /> : <Event key={i} body={m.body} />))}
                  <div ref={endRef} />
                </div>
                <form onSubmit={send} className="flex items-center gap-2 border-t border-line p-3">
                  <button type="button" aria-label="Attach file" className="flex size-8 shrink-0 items-center justify-center rounded-[4px] text-ink-2 transition-colors hover:bg-raised hover:text-ink">
                    <Paperclip className="size-4" strokeWidth={1.6} />
                  </button>
                  <input
                    value={reply}
                    onChange={(e) => setReply(e.target.value)}
                    placeholder={`Reply to ${taFirst}…`}
                    aria-label="Reply"
                    className="h-8 min-w-0 flex-1 rounded-[4px] border border-line bg-card px-[10px] text-[13px] text-ink placeholder:text-ink-4 transition-[border-color,box-shadow] hover:border-line-strong focus:border-accent focus:shadow-[0_0_0_3px_rgb(176_179_252/0.12)] focus:outline-none"
                  />
                  <Button type="submit" variant="primary" disabled={!reply.trim()}>
                    Send
                  </Button>
                </form>
              </>
            )}
          </section>

          {/* Side panel */}
          <aside className="w-full shrink-0 rounded-[2px] border border-line bg-card lg:w-[260px]">
            <div className="flex h-11 items-center px-4">
              <span className="flex-1 text-[13px] leading-4 text-ink-3">Status</span>
              <AnimatePresence mode="wait">
                <motion.span key={status} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} className={cn("text-[13px] leading-4", statusText[status])}>
                  {statusLabel[status]}
                </motion.span>
              </AnimatePresence>
            </div>
            <div className="flex h-11 items-center gap-2 border-t border-line px-4">
              <span className="flex-1 text-[13px] leading-4 text-ink-3">Lab</span>
              <CourseTile course={ticket.course} mark={ticket.course === "linux" ? 13 : 14} />
              <span className="text-[13px] leading-4 text-ink">{ticket.context}</span>
            </div>
            <div className="flex h-11 items-center border-t border-line px-4">
              <span className="flex-1 text-[13px] leading-4 text-ink-3">Logs</span>
              <span className="flex items-center gap-1.5 text-[13px] leading-4 text-ink">
                <Check className="size-3 text-success" strokeWidth={2} />
                Attached
              </span>
            </div>
            <div className="border-t border-line p-4">
              {solved ? (
                <button
                  onClick={() => {
                    setSolved(false);
                    setFeedback(null);
                    setToast("Ticket reopened");
                  }}
                  className="group flex h-8 items-center gap-1.5 text-[13px] leading-4 text-accent transition-colors hover:text-accent-hover"
                >
                  <RotateCw className="size-3.5 transition-transform duration-500 group-hover:-rotate-180" strokeWidth={1.8} />
                  Reopen ticket
                </button>
              ) : (
                <Button
                  className="w-full text-ink"
                  onClick={() => {
                    setSolved(true);
                    setToast("Marked as solved");
                  }}
                >
                  <Check className="size-3.5 text-ink-2" strokeWidth={1.8} />
                  Mark as solved
                </Button>
              )}
            </div>
          </aside>
        </div>
      </div>

      <Toast open={!!toast} onClose={closeToast} duration={3000}>
        {toast} <span className="text-ink-3">· #{ticket.id}</span>
      </Toast>
    </div>
  );
}
