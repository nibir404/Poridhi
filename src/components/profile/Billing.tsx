"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Download, TriangleAlert } from "lucide-react";
import { useCallback, useState } from "react";
import { Button, Progress } from "@/components/ui";
import { CountUp, Reveal, Stagger, StaggerItem } from "@/components/motion";
import { billing } from "@/data/profile";
import { cn } from "@/lib/cn";
import { Modal, Toast } from "./primitives";

export function Billing({ initialCancelOpen = false, initialCancelled = false }: { initialCancelOpen?: boolean; initialCancelled?: boolean }) {
  const [confirmOpen, setConfirmOpen] = useState(initialCancelOpen);
  const [cancelled, setCancelled] = useState(initialCancelled);
  const [toast, setToast] = useState<string | null>(null);
  const [got, setGot] = useState<string | null>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const pct = Math.round((billing.hoursUsed / billing.hoursTotal) * 100);

  return (
    <div className="flex flex-col gap-4 pt-2">
      <Reveal className="flex flex-col rounded-[2px] border border-line bg-card md:flex-row">
        <div className="flex min-w-0 flex-1 flex-col gap-5 border-b border-line p-5 sm:p-6 md:border-r md:border-b-0">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-4">CURRENT PLAN</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={cancelled ? "c" : "a"}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={cn("flex h-5 items-center rounded-[4px] px-2 text-[11px] leading-[14px]", cancelled ? "bg-warning-tint text-warning" : "bg-success-tint text-success")}
              >
                {cancelled ? "Ends Mar 4" : "Active"}
              </motion.span>
            </AnimatePresence>
          </div>
          <div className="flex flex-col gap-1.5">
            <span className="text-[15px] leading-5 font-medium text-ink">{billing.plan}</span>
            <span className="flex items-baseline gap-1.5">
              <span className="text-[28px] leading-9 font-medium tracking-[-0.02em] text-ink sm:text-[32px]">{billing.price}</span>
              <span className="text-[13px] leading-4 text-ink-3">{billing.period}</span>
            </span>
            <span className="text-[13px] leading-4 text-ink-3">{cancelled ? "Access until Mar 4, 2027 · won’t renew" : billing.renews}</span>
          </div>
          <div className="flex w-full items-center justify-between gap-2">
            {cancelled ? (
              <button onClick={() => { setCancelled(false); setToast("Plan resumed · renews Mar 4, 2027"); }} className="text-[13px] leading-4 text-accent transition-colors hover:text-accent-hover">
                Resume plan
              </button>
            ) : (
              <button onClick={() => setConfirmOpen(true)} className="text-[13px] leading-4 text-ink-3 underline-offset-4 transition-colors hover:text-danger hover:underline">
                Cancel plan
              </button>
            )}
            <Button variant="primary" href="/pricing">
              Change plan
            </Button>
          </div>
        </div>
        <div className="flex shrink-0 flex-col justify-center gap-[14px] p-5 sm:p-6 md:w-[380px]">
          <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-4">MACHINE HOURS · THIS CYCLE</span>
          <span className="flex items-baseline gap-1.5">
            <CountUp value={billing.hoursUsed} suffix="h" className="text-[24px] leading-7 font-medium tracking-[-0.02em] text-ink" />
            <span className="text-[13px] leading-4 text-ink-3">of {billing.hoursTotal}h used</span>
          </span>
          <Progress value={pct} />
          <span className="text-[12px] leading-4 text-ink-4">{billing.resets}</span>
        </div>
      </Reveal>

      <div className="flex flex-col gap-3 pt-4">
        <h2 className="text-[15px] leading-5 font-medium text-ink">Invoices</h2>
        <Stagger className="rounded-[2px] border border-line bg-card">
          {billing.invoices.map((inv, i) => (
            <StaggerItem
              key={inv.date}
              className={cn("grid grid-cols-[1fr_auto_auto] items-center gap-x-4 gap-y-1 py-3 pr-3 pl-4 transition-colors hover:bg-raised/50 sm:flex sm:h-14 sm:py-0 sm:pl-5", i < billing.invoices.length - 1 && "border-b border-line")}
            >
              <span className="col-span-1 font-mono text-[12px] leading-4 text-ink-3 sm:w-[120px] sm:shrink-0">{inv.date}</span>
              <span className="col-start-1 row-start-2 text-[13px] leading-4 text-ink sm:flex-1">{inv.item}</span>
              <span className="row-span-2 font-mono text-[12px] leading-4 text-ink">{inv.amount}</span>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => { setGot(inv.date); setToast(`Invoice ${inv.date} downloaded`); }}
                aria-label={`Download invoice ${inv.date}`}
                className="group/dl row-span-2 flex size-8 shrink-0 items-center justify-center rounded-[4px] border border-line text-ink-2 transition-colors hover:border-line-strong hover:bg-raised hover:text-ink"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={got === inv.date ? "y" : "n"} className="flex" initial={{ opacity: 0, scale: 0.5, y: got === inv.date ? 0 : -4 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.5, y: 4 }} transition={{ type: "spring", stiffness: 600, damping: 30 }}>
                    {got === inv.date ? <Check className="size-3.5 text-success" /> : <Download className="size-3.5 transition-transform duration-150 group-hover/dl:translate-y-px" strokeWidth={1.8} />}
                  </motion.span>
                </AnimatePresence>
              </motion.button>
            </StaggerItem>
          ))}
        </Stagger>
      </div>

      <Modal open={confirmOpen} onClose={() => setConfirmOpen(false)} labelledBy="cancel-title">
        <div className="flex flex-col gap-4 p-5">
          <span className="flex size-10 items-center justify-center rounded-[2px] bg-danger-tint text-danger">
            <TriangleAlert className="size-5" strokeWidth={1.8} />
          </span>
          <div className="flex flex-col gap-1.5">
            <h2 id="cancel-title" className="text-[15px] leading-5 font-medium text-ink">
              Cancel Full access?
            </h2>
            <p className="text-[13px] leading-5 text-ink-3">
              You keep everything until <span className="text-ink-2">Mar 4, 2027</span>. After that, running machines stop and you lose AI exams and TA sessions. Your progress and certificates stay.
            </p>
          </div>
          <ul className="flex flex-col gap-2 rounded-[2px] border border-line bg-raised p-3 text-[13px] text-ink-2">
            <li className="flex items-center justify-between"><span className="text-ink-3">Unused machine hours</span><span className="font-mono text-[12px]">{billing.hoursTotal - billing.hoursUsed}h</span></li>
            <li className="flex items-center justify-between"><span className="text-ink-3">Refund</span><span className="font-mono text-[12px]">None · yearly plan</span></li>
          </ul>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-line px-5 py-4 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
            Keep my plan
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              setConfirmOpen(false);
              setCancelled(true);
              setToast("Plan cancelled · access until Mar 4, 2027");
            }}
          >
            Cancel plan
          </Button>
        </div>
      </Modal>

      <Toast open={!!toast} onClose={closeToast} duration={3500}>
        {toast}
      </Toast>
    </div>
  );
}
