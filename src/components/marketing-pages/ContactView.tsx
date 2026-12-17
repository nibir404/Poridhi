"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, ArrowUpRight, Loader2, RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { Stagger, StaggerItem } from "@/components/motion";
import { PRow } from "./primitives";

type S = "form" | "errors" | "sending" | "sent" | "failed";
const topics = ["A lab", "Billing", "Certificate", "Teams", "Other"] as const;

const channels = [
  { k: "LAB HELP", t: "Use Hint inside the lab", b: "Fastest for errors and failed checks. Hints know which task you're on.", href: "/lab/introduction-to-jq?state=ready" },
  { k: "EMAIL", t: "support@poridhi.io", b: "Billing, accounts, certificates and anything else.", href: "mailto:support@poridhi.io", accent: true },
  { k: "COMMUNITY", t: "Discord · 12k engineers", b: "Study groups, lab tips and TA office hours.", href: "https://discord.com" },
  { k: "OFFICE", t: "Dhaka, Bangladesh", b: "Sat–Thu · 10:00–19:00 BST" },
];

const filled = { name: "Rafiq Hasan", email: "rafiq@example.com", message: "Lab: Expose nginx through a load balancer. I ran `docker run -p 8080:80 nginx` but task 3 still fails the port check." };

export function ContactView() {
  const initial = useScreenState<S>("form");
  const [status, setStatus] = useState<S>(initial);
  const [topic, setTopic] = useState<(typeof topics)[number]>("A lab");
  const [values, setValues] = useState({ name: "", email: "", message: "" });
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    setStatus(initial === "errors" ? "form" : initial);
    setTouched(initial === "errors");
    setValues(initial === "form" || initial === "errors" ? { name: "", email: initial === "errors" ? "rafiq@" : "", message: "" } : filled);
  }, [initial]);

  const errors = {
    name: !values.name.trim() ? "Tell us what to call you." : "",
    email: !/^\S+@\S+\.\S+$/.test(values.email) ? "Enter a valid email so we can reply." : "",
    message: values.message.trim().length < 10 ? "Add a few details — at least 10 characters." : "",
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (hasErrors) return;
    setStatus("sending");
    window.setTimeout(() => setStatus(values.message.toLowerCase().includes("fail please") ? "failed" : "sent"), 1200);
  };

  return (
    <PRow innerClassName="flex flex-col lg:flex-row">
      <Stagger className="flex shrink-0 flex-col border-b border-line-strong lg:w-[440px] lg:border-r lg:border-b-0">
        {channels.map((c, i) => {
          const body = (
            <>
              <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3">{c.k}</span>
              <span className={cn("flex items-center gap-1 text-[17px] leading-[22px] font-medium", c.accent ? "text-accent" : "text-ink")}>
                {c.t}
                {c.href && <ArrowUpRight className="size-3.5 -translate-x-1 text-ink-3 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />}
              </span>
              <span className="text-[14px] leading-[21px] text-ink-3">{c.b}</span>
            </>
          );
          const cls = cn("group flex flex-col gap-[6px] px-4 py-6 transition-colors sm:px-6 lg:px-14", i < channels.length - 1 && "border-b border-line-strong", c.href && "hover:bg-raised/50");
          return (
            <StaggerItem key={c.k}>
              {c.href ? (
                <Link href={c.href} className={cls} {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                  {body}
                </Link>
              ) : (
                <div className={cls}>{body}</div>
              )}
            </StaggerItem>
          );
        })}
      </Stagger>

      <div className="relative min-w-0 grow px-4 py-10 sm:px-6 lg:px-14">
        <AnimatePresence mode="wait">
          {status === "sent" ? (
            <motion.div key="sent" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex min-h-[420px] flex-col items-start justify-center gap-4">
              <svg width="48" height="48" viewBox="0 0 24 24" aria-hidden>
                <motion.circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" className="text-success" strokeWidth="1.6" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
                <motion.path d="m8 12 3 3 5-6" fill="none" stroke="currentColor" className="text-success" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.45 }} />
              </svg>
              <h2 className="text-[24px] leading-[30px] font-medium tracking-[-0.015em] text-ink">Message sent</h2>
              <p className="max-w-[440px] text-[15px] leading-[23px] text-ink-3">
                Thanks, {values.name.split(" ")[0] || "there"}. Ticket <span className="font-mono text-ink-2">#PRD-48213</span> is open and we&apos;ll reply to <span className="text-ink-2">{values.email}</span> within 4 hours on working days.
              </p>
              <button
                onClick={() => {
                  setStatus("form");
                  setTouched(false);
                  setValues({ name: values.name, email: values.email, message: "" });
                }}
                className="mt-2 flex h-10 items-center rounded-[6px] border border-line-strong bg-raised px-[18px] text-[14px] text-ink transition-colors hover:border-ink-4"
              >
                Send another message
              </button>
            </motion.div>
          ) : (
            <motion.form key="form" onSubmit={submit} noValidate initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -8 }} className="flex flex-col gap-5">
              <h2 className="text-[24px] leading-[30px] font-medium tracking-[-0.015em] text-ink">Send us a message</h2>

              <AnimatePresence>
                {status === "failed" && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden">
                    <div className="flex items-start gap-3 rounded-[8px] border border-danger/30 bg-danger-tint px-4 py-3">
                      <AlertCircle className="mt-0.5 size-4 shrink-0 text-danger" />
                      <div className="flex grow flex-col gap-1 text-[14px] leading-5">
                        <span className="text-ink">We couldn&apos;t send that.</span>
                        <span className="text-ink-3">Your message is still here. Check your connection and try again, or email support@poridhi.io.</span>
                      </div>
                      <button type="submit" className="flex shrink-0 items-center gap-1.5 text-[13px] text-danger hover:underline">
                        <RotateCcw className="size-3.5" /> Retry
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="flex flex-col gap-5 sm:flex-row sm:gap-4">
                <Field label="Name" error={touched ? errors.name : ""}>
                  <input value={values.name} onChange={(e) => setValues({ ...values, name: e.target.value })} placeholder="Your name" autoComplete="name" className={inputCls(touched && !!errors.name)} />
                </Field>
                <Field label="Email" error={touched ? errors.email : ""}>
                  <input type="email" value={values.email} onChange={(e) => setValues({ ...values, email: e.target.value })} placeholder="you@example.com" autoComplete="email" className={inputCls(touched && !!errors.email)} />
                </Field>
              </div>

              <div className="flex flex-col gap-2">
                <span className="text-[13px] leading-4 text-ink-2">Topic</span>
                <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Topic">
                  {topics.map((t) => (
                    <button
                      key={t}
                      type="button"
                      role="radio"
                      aria-checked={topic === t}
                      onClick={() => setTopic(t)}
                      className={cn("h-[34px] rounded-[6px] border px-3 text-[13px] leading-4 transition-[border-color,background-color,color,transform] active:scale-95", topic === t ? "border-accent bg-pill text-ink" : "border-line-strong text-ink-3 hover:border-ink-4 hover:text-ink-2")}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <Field label="Message" error={touched ? errors.message : ""}>
                <textarea
                  value={values.message}
                  onChange={(e) => setValues({ ...values, message: e.target.value })}
                  placeholder={topic === "A lab" ? "Lab name, what you ran, and which task failed." : topic === "Billing" ? "Your invoice number and what went wrong." : "How can we help?"}
                  rows={5}
                  className={cn(inputCls(touched && !!errors.message), "h-[140px] resize-none py-3 leading-[21px]")}
                />
              </Field>

              <div className="flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="text-[13px] leading-4 text-ink-3">We reply within 4 hours on working days.</span>
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="flex h-10 items-center justify-center gap-2 rounded-[6px] bg-accent px-[18px] text-[14px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow,transform] hover:bg-accent-hover btn-sheen active:scale-[0.97] disabled:opacity-70"
                >
                  {status === "sending" && <Loader2 className="size-4 animate-spin" />}
                  {status === "sending" ? "Sending…" : "Send message"}
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </PRow>
  );
}

const inputCls = (err: boolean) =>
  cn(
    "h-11 w-full rounded-[6px] border bg-raised px-[14px] text-[14px] leading-[18px] text-ink placeholder:text-ink-4 transition-[border-color,box-shadow] focus:outline-none",
    err ? "border-danger/60 focus:shadow-[0_0_0_4px_rgb(255_145_152/0.1)]" : "border-line-strong hover:border-ink-4 focus:border-accent/70 focus:shadow-[0_0_0_4px_rgb(176_179_252/0.1)]",
  );

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="flex grow basis-0 flex-col gap-2">
      <span className="text-[13px] leading-4 text-ink-2">{label}</span>
      {children}
      <AnimatePresence>
        {error && (
          <motion.span initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5 text-[12px] leading-4 text-danger">
            <AlertCircle className="size-3" />
            {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}
