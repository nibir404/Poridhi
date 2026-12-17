"use client";

import { Float } from "@/components/motion/micro";

import { AnimatePresence, motion } from "framer-motion";
import { BookOpen, MessageSquare, MessageSquareText, Plus, RotateCw } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { Toast } from "@/components/profile/primitives";
import { createdTicket, labOptions, tickets as seed, type Ticket } from "@/data/help";
import { HelpHeader } from "./HelpHeader";
import { NewTicketDrawer, type NewTicketInput } from "./NewTicketDrawer";
import { TicketRow } from "./TicketRow";

type ScreenState = "list" | "new-ticket" | "created" | "empty";

const titleFor = (input: NewTicketInput) => {
  const first = input.body.trim().split(/[.\n]/)[0].replace(/^the /i, "");
  const lab = input.lab ? labOptions.find((l) => l.value === input.lab)?.short : null;
  const t = lab ? `${lab} ${first.charAt(0).toLowerCase()}${first.slice(1)}` : first;
  return t.length > 60 ? `${t.slice(0, 57)}…` : t;
};

export function TicketsScreen() {
  const state = useScreenState<ScreenState>("list");
  return <Tickets key={state} state={state} />;
}

function Tickets({ state }: { state: ScreenState }) {
  const router = useRouter();
  const [list, setList] = useState<Ticket[]>(() => (state === "empty" ? [] : state === "created" ? [createdTicket, ...seed] : seed));
  const [drawer, setDrawer] = useState(state === "new-ticket");
  const [toast, setToast] = useState<string | null>(state === "created" ? createdTicket.id : null);
  const closeToast = useCallback(() => setToast(null), []);

  const add = (input: NewTicketInput) => {
    const id = String(1042 + list.filter((t) => t.isNew).length);
    const lab = input.lab ? labOptions.find((l) => l.value === input.lab) : null;
    const t: Ticket = {
      id,
      title: titleFor(input),
      status: "open",
      course: lab?.course ?? (input.topic === "billing" ? "billing" : "linux"),
      context: lab?.short ?? (input.topic === "billing" ? "Billing" : "General"),
      updated: "just now",
      isNew: true,
    };
    setList((l) => [t, ...l.map((x) => ({ ...x, isNew: false }))]);
    setDrawer(false);
    setToast(id);
  };

  return (
    <div className="flex flex-col gap-8">
      <HelpHeader tab="tickets" />

      {list.length === 0 ? (
        <EmptyState onNew={() => setDrawer(true)} />
      ) : (
        <section className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <h2 className="flex-1 text-[14px] leading-5 font-medium text-ink">
              Your tickets{" "}
              <motion.span key={list.length} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} className="inline-block font-normal text-ink-4">
                {list.length}
              </motion.span>
            </h2>
            <Button variant="primary" onClick={() => setDrawer(true)} className="group">
              <Plus className="size-3.5 transition-transform duration-300 group-hover:rotate-90" strokeWidth={1.8} />
              New ticket
            </Button>
          </div>
          <ul className="overflow-hidden rounded-[2px] border border-line bg-card">
            <AnimatePresence initial={true}>
              {list.map((t, i) => (
                <TicketRow key={t.id} t={t} index={i} />
              ))}
            </AnimatePresence>
          </ul>
          <p className="flex items-start gap-2 pt-1 text-[13px] leading-4 text-ink-4">
            <RotateCw className="mt-px size-3.5 shrink-0 text-ink-3" strokeWidth={1.8} />
            <span>
              Most lab issues fix themselves with <span className="text-ink-2">Restart machine</span> in the workspace.
            </span>
          </p>
        </section>
      )}

      <NewTicketDrawer open={drawer} onClose={() => setDrawer(false)} onSubmit={add} />

      <Toast
        open={!!toast}
        onClose={closeToast}
        duration={7000}
        action={
          <button onClick={() => toast && router.push(`/app/help/tickets/${toast}`)} className="flex h-8 items-center rounded-[4px] px-[10px] text-[13px] leading-4 font-medium text-accent transition-colors hover:bg-pill">
            View
          </button>
        }
      >
        Ticket <span className="font-mono text-[12px]">#{toast}</span> sent <span className="text-ink-3">· we reply in about 4 hours</span>
      </Toast>
    </div>
  );
}

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center rounded-[2px] border border-line bg-card px-5 py-14 text-center sm:py-[72px]"
    >
      <motion.span
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 18, delay: 0.15 }}
        className="flex size-12 items-center justify-center rounded-[2px] border border-line bg-raised text-ink-2"
      >
        <Float>
          <MessageSquareText className="size-4" strokeWidth={1.8} />
        </Float>
      </motion.span>
      <h2 className="mt-6 text-[16px] leading-5 font-medium text-ink">No tickets yet</h2>
      <p className="mt-1.5 text-[13px] leading-[18px] text-ink-3">If a lab, exam or interview gets stuck, tell us here.</p>
      <Button variant="primary" onClick={onNew} className="group mt-5">
        <Plus className="size-3.5 transition-transform duration-300 group-hover:rotate-90" strokeWidth={1.8} />
        New ticket
      </Button>
      <div className="mt-7 flex w-full max-w-[520px] flex-wrap items-center justify-center gap-x-6 gap-y-3 border-t border-line pt-7">
        <span className="text-[12px] leading-4 text-ink-4">Before you ask</span>
        <Link href="/app/lab-groups" className="flex items-center gap-1.5 text-[13px] leading-4 text-ink-2 transition-colors hover:text-ink">
          <BookOpen className="size-3.5" strokeWidth={1.8} />
          Lab guides
        </Link>
        <span title="All systems running" className="flex items-center gap-1.5 text-[13px] leading-4 text-ink-2">
          <span className="size-1.5 animate-pulse-dot rounded-full bg-success" />
          Status page
        </span>
        <Link href="/lab/introduction-to-jq?state=terminal" className="flex items-center gap-1.5 text-[13px] leading-4 text-ink-2 transition-colors hover:text-ink">
          <MessageSquare className="size-3.5" strokeWidth={1.8} />
          Ask Puku in the workspace
        </Link>
      </div>
    </motion.section>
  );
}
