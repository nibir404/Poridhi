"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, Building2, Check, CheckCircle2, Cloud, CreditCard, Loader2, Mic, Package, Smartphone, Terminal } from "lucide-react";
import Link from "next/link";
import { enterDemo } from "@/components/demo/demo";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { CountUp, Magnetic } from "@/components/motion";
import { handsOnFeatures } from "@/data/marketing";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ------------------------------ M17 Where are you starting ------------------ */

const starts = [
  { id: "new", label: "New to the command line", icon: Terminal, next: "Linux For DevOps · Lab 1" },
  { id: "linux", label: "I use Linux and containers", icon: Package, next: "Docker · Module 3" },
  { id: "cloud", label: "I run things in the cloud", icon: Cloud, next: "Kubernetes and AWS · Milestone 2" },
  { id: "interview", label: "I'm preparing for interviews", icon: Mic, next: "AI interview · URL shortener" },
];

export function StartView() {
  const state = useScreenState<"empty" | "selected">("selected");
  const [pick, setPick] = useState<string | null>("new");
  const router = useRouter();
  useEffect(() => setPick(state === "empty" ? null : "new"), [state]);
  const chosen = starts.find((s) => s.id === pick);

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="flex w-full max-w-[520px] flex-col gap-7 rounded-[12px] border border-line-strong bg-raised p-6 sm:p-10">
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[12px] leading-4 tracking-[0.08em] text-ink-3">STEP 2 OF 3</span>
          <span className="flex gap-1" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className={cn("h-1 w-5 rounded-full", i < 2 ? "bg-accent" : "bg-line-strong")} />
            ))}
          </span>
        </div>
        <h1 className="text-[26px] leading-8 font-medium tracking-[-0.02em] text-ink">Where are you starting?</h1>
        <p className="text-[15px] leading-[22px] text-ink-3">We&apos;ll point you at the right first lab. You can change this later.</p>
      </div>

      <div role="radiogroup" aria-label="Where are you starting" className="flex flex-col gap-[10px]">
        {starts.map((s, i) => {
          const on = pick === s.id;
          const Icon = s.icon;
          return (
            <motion.button
              key={s.id}
              role="radio"
              aria-checked={on}
              onClick={() => setPick(s.id)}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.05, duration: 0.4, ease: EASE }}
              whileTap={{ scale: 0.985 }}
              className={cn(
                "relative flex items-center gap-[14px] rounded-[8px] border px-4 py-[14px] text-left transition-colors",
                on ? "border-accent bg-pill" : "border-line-strong hover:border-ink-4 hover:bg-pill/50",
              )}
            >
              <Icon className={cn("size-[18px] shrink-0 transition-colors", on ? "text-accent" : "text-ink-3")} />
              <span className="grow text-[15px] leading-[18px] text-ink">{s.label}</span>
              <AnimatePresence>
                {on && (
                  <motion.span initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: "spring", stiffness: 500, damping: 25 }}>
                    <CheckCircle2 className="size-[18px] text-accent" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence initial={false}>
        {chosen && (
          <motion.p key={chosen.id} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="-mt-3 overflow-hidden text-[13px] leading-[18px] text-ink-3">
            Your first lab: <span className="text-ink-2">{chosen.next}</span>
          </motion.p>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between gap-4">
        <Link href="/library" className="text-[14px] leading-[18px] text-ink-3 transition-colors hover:text-ink">
          Skip for now
        </Link>
        <Magnetic strength={0.15}>
          <button
            disabled={!pick}
            onClick={() => router.push("/start/plan")}
            className="flex h-10 items-center rounded-[6px] bg-accent px-6 text-[15px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow,transform,opacity] hover:bg-accent-hover btn-sheen active:scale-[0.97] disabled:opacity-40"
          >
            Continue
          </button>
        </Magnetic>
      </div>
    </motion.div>
  );
}

/* ---------------------------------- M18 Plan and pay ----------------------- */

type PayState = "default" | "processing" | "success" | "failed";
const methods = [
  { id: "card", label: "Card", icon: CreditCard },
  { id: "mobile", label: "Mobile banking", icon: Smartphone },
  { id: "bank", label: "Bank transfer", icon: Building2 },
] as const;
const wallets = ["bKash", "Nagad", "Rocket"];

export function PlanView() {
  const initial = useScreenState<PayState>("default");
  const [status, setStatus] = useState<PayState>(initial);
  const [method, setMethod] = useState<(typeof methods)[number]["id"]>("card");
  const [wallet, setWallet] = useState("bKash");
  useEffect(() => setStatus(initial), [initial]);

  const pay = () => {
    setStatus("processing");
    window.setTimeout(() => setStatus("success"), 1600);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="flex w-full max-w-[880px] flex-col overflow-hidden rounded-[12px] border border-line-strong bg-raised md:flex-row">
      <div className="flex grow basis-0 flex-col gap-5 border-b border-line-strong bg-[radial-gradient(ellipse_90%_70%_at_100%_0%,rgb(176_179_252/0.15)_0%,transparent_100%)] p-6 sm:p-10 md:border-r md:border-b-0">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[12px] leading-4 tracking-[0.08em] text-ink-3">STEP 3 OF 3</span>
          <span className="flex gap-1" aria-hidden>
            {[0, 1, 2].map((i) => (
              <span key={i} className="h-1 w-5 rounded-full bg-accent" />
            ))}
          </span>
        </div>
        <div className="flex items-center gap-[10px]">
          <span className="text-[15px] leading-[18px] text-ink-3">Hands-on</span>
          <span className="rounded-[4px] bg-accent px-2 py-[3px] font-mono text-[10px] leading-3 tracking-[0.06em] text-on-accent">12 MONTHS</span>
        </div>
        <div className="flex items-baseline gap-2">
          <CountUp value={25000} prefix="৳" className="text-[40px] leading-[48px] font-medium tracking-[-0.03em] text-ink sm:text-[48px] sm:leading-[58px]" />
          <span className="text-[14px] leading-[18px] text-ink-3">one plan</span>
        </div>
        <div className="h-px bg-line-strong" />
        <ul className="flex flex-col gap-3">
          {handsOnFeatures
            .filter((_, i) => i !== 1)
            .map((f, i, arr) => {
              const last = i === arr.length - 1;
              return (
                <motion.li key={f} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.06 }} className="flex items-center gap-[10px]">
                  <Check className={cn("size-4 shrink-0", last ? "text-accent" : "text-success")} />
                  <span className={cn("text-[14px] leading-[18px]", last ? "text-accent" : "text-ink")}>{f}</span>
                </motion.li>
              );
            })}
        </ul>
      </div>

      <div className="relative flex w-full shrink-0 flex-col gap-5 p-6 sm:p-10 md:w-[400px]">
        <AnimatePresence mode="wait" initial={false}>
          {status === "success" ? (
            <motion.div key="ok" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="flex min-h-[340px] flex-col items-center justify-center gap-4 text-center">
              <svg width="56" height="56" viewBox="0 0 24 24" aria-hidden className="text-success">
                <motion.circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
                <motion.path d="m8 12 3 3 5-6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.45 }} />
              </svg>
              <h2 className="text-[20px] leading-6 font-medium text-ink">You&apos;re Hands-on</h2>
              <p className="max-w-[280px] text-[14px] leading-[21px] text-ink-3">Payment received. Receipt #PRD-INV-20871 is on its way to your email.</p>
              <Link href="/app?state=new-learner" onClick={() => enterDemo()} className="mt-2 flex h-10 w-full items-center justify-center rounded-[6px] bg-accent text-[15px] font-medium text-on-accent transition-colors hover:bg-accent-hover">
                Go to your dashboard
              </Link>
            </motion.div>
          ) : (
            <motion.div key="pay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-5">
              <h2 className="text-[20px] leading-5 font-medium text-ink">Pay</h2>

              <AnimatePresence>
                {status === "failed" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div role="alert" className="flex gap-2.5 rounded-[8px] border border-danger/40 bg-danger-tint px-3 py-2.5 text-[13px] leading-[19px] text-ink-2">
                      <AlertCircle className="mt-0.5 size-4 shrink-0 text-danger" />
                      The payment didn&apos;t go through and you weren&apos;t charged. Try again or pick another method.
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div role="radiogroup" aria-label="Payment method" className="flex flex-col gap-[10px]">
                {methods.map((m) => {
                  const on = method === m.id;
                  const Icon = m.icon;
                  return (
                    <div key={m.id} className={cn("overflow-hidden rounded-[8px] border transition-colors", on ? "border-accent bg-pill" : "border-line-strong hover:border-ink-4")}>
                      <button role="radio" aria-checked={on} onClick={() => setMethod(m.id)} className="flex w-full items-center gap-3 p-[14px] text-left">
                        <Icon className={cn("size-[18px] shrink-0", on ? "text-accent" : "text-ink-3")} />
                        <span className="grow text-[14px] leading-[18px] text-ink">{m.label}</span>
                        <span className={cn("flex size-4 items-center justify-center rounded-full border transition-colors", on ? "border-accent" : "border-line-strong")}>
                          {on && <motion.span layoutId="pay-dot" className="size-2 rounded-full bg-accent" />}
                        </span>
                      </button>
                      <AnimatePresence initial={false}>
                        {on && m.id === "mobile" && (
                          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden">
                            <div className="flex gap-2 px-[14px] pb-[14px]">
                              {wallets.map((w) => (
                                <button key={w} onClick={() => setWallet(w)} className={cn("h-8 grow rounded-[6px] border text-[13px] transition-colors", wallet === w ? "border-accent text-ink" : "border-line-strong text-ink-3 hover:text-ink-2")}>
                                  {w}
                                </button>
                              ))}
                            </div>
                          </motion.div>
                        )}
                        {on && m.id === "bank" && (
                          <motion.p initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="overflow-hidden px-[14px] text-[12px] leading-[18px] text-ink-3">
                            <span className="block pb-[14px]">We&apos;ll email an invoice with our bank details. Access starts when the transfer clears (1–2 working days).</span>
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-between text-[14px] leading-[18px]">
                <span className="text-ink-3">Total today</span>
                <span className="text-ink">৳25,000</span>
              </div>

              <button
                onClick={pay}
                disabled={status === "processing"}
                className="flex h-10 items-center justify-center gap-2 rounded-[6px] bg-accent text-[15px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow,transform] hover:bg-accent-hover btn-sheen active:scale-[0.98] disabled:opacity-70"
              >
                {status === "processing" && <Loader2 className="size-4 animate-spin" />}
                {status === "processing" ? "Processing…" : method === "bank" ? "Email me the invoice" : method === "mobile" ? `Pay ৳25,000 with ${wallet}` : "Pay ৳25,000"}
              </button>
              <p className="text-center text-[12px] leading-[18px] text-ink-3">After paying you go straight back to your lab.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
