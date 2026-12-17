"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { verifyRecords } from "@/data/marketing";
import { PRow, dotGrid, gutter } from "./primitives";

type Status = "empty" | "checking" | "valid" | "not-found";
const SAMPLE = "PRD-2027-0412-7KQ9";

export function VerifyView() {
  const initial = useScreenState<Status>("empty");
  const [status, setStatus] = useState<Status>(initial);
  const [id, setId] = useState(initial === "empty" ? "" : initial === "not-found" ? "PRD-2026-1188-X0Z1" : SAMPLE);
  const [checkedId, setCheckedId] = useState(id);
  const linkedId = useSearchParams().get("id")?.trim().toUpperCase() ?? "";

  useEffect(() => {
    setStatus(initial);
    const next = initial === "empty" ? "" : initial === "not-found" ? "PRD-2026-1188-X0Z1" : SAMPLE;
    setId(next);
    setCheckedId(next);
  }, [initial]);

  // /verify?id=… (shared certificate links) checks that ID straight away.
  useEffect(() => {
    if (!linkedId) return;
    setId(linkedId);
    setCheckedId(linkedId);
    setStatus("checking");
    const t = window.setTimeout(() => setStatus(verifyRecords[linkedId] ? "valid" : "not-found"), 900);
    return () => window.clearTimeout(t);
  }, [linkedId]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = id.trim().toUpperCase();
    if (!v) return;
    setStatus("checking");
    setCheckedId(v);
    window.setTimeout(() => setStatus(verifyRecords[v] ? "valid" : "not-found"), 900);
  };

  const record = verifyRecords[checkedId] ?? verifyRecords[SAMPLE];

  return (
    <PRow innerClassName={cn("flex min-h-[560px] flex-col items-center gap-8 pt-16 pb-20 sm:pt-24", gutter, dotGrid)}>
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="flex flex-col items-center gap-4 text-center">
        <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.035em] text-ink sm:text-[52px] sm:leading-[56px]">Verify a certificate</h1>
        <p className="max-w-[520px] text-[17px] leading-[26px] text-ink-3">Enter the certificate ID to confirm who earned it and which lab group it is for.</p>
      </motion.div>

      <motion.form
        onSubmit={submit}
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
        className="flex w-full max-w-[560px] flex-col gap-3 sm:flex-row"
      >
        <label
          className={cn(
            "group flex h-10 grow items-center gap-[10px] rounded-[6px] border bg-raised px-[14px] transition-[border-color,box-shadow] focus-within:shadow-[0_0_0_4px_rgb(176_179_252/0.1)]",
            status === "not-found" ? "border-danger/60" : "border-line-strong focus-within:border-accent/70 hover:border-ink-4",
          )}
        >
          <Search className="size-4 text-ink-3 transition-colors group-focus-within:text-accent" />
          <input
            value={id}
            onChange={(e) => {
              setId(e.target.value);
              if (status === "not-found") setStatus("empty");
            }}
            placeholder="e.g. PRD-2027-0412-7KQ9"
            aria-label="Certificate ID"
            spellCheck={false}
            className="min-w-0 grow bg-transparent font-mono text-[14px] leading-[18px] text-ink uppercase placeholder:text-ink-4 placeholder:normal-case focus:outline-none"
          />
        </label>
        <button
          type="submit"
          disabled={status === "checking"}
          className="flex h-10 items-center justify-center gap-2 rounded-[6px] bg-accent px-5 text-[15px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow,transform] hover:bg-accent-hover btn-sheen active:scale-[0.97] disabled:opacity-70"
        >
          {status === "checking" && <Loader2 className="size-4 animate-spin" />}
          Verify
        </button>
      </motion.form>

      <div className="w-full max-w-[560px]">
        <AnimatePresence mode="wait">
          {status === "empty" && (
            <motion.p key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center text-[14px] leading-5 text-ink-4">
              The ID is printed at the bottom of every Poridhi certificate.{" "}
              <button type="button" onClick={() => setId(SAMPLE)} className="text-ink-3 underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink">
                Try a sample
              </button>
            </motion.p>
          )}

          {status === "checking" && (
            <motion.div key="checking" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col gap-5 rounded-[12px] border border-line-strong bg-raised p-5 sm:p-7">
              <div className="skeleton h-5 w-28 rounded-[2px]" />
              <div className="h-px bg-line-strong" />
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="flex justify-between gap-6">
                  <div className="skeleton h-4 w-24 rounded-[2px]" />
                  <div className="skeleton h-4 w-36 rounded-[2px]" />
                </div>
              ))}
            </motion.div>
          )}

          {status === "valid" && (
            <motion.div
              key="valid"
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex flex-col gap-5 overflow-hidden rounded-[12px] border border-line-strong bg-raised p-5 sm:p-7"
            >
              <motion.div initial={{ opacity: 0.5, x: "-100%" }} animate={{ opacity: 0, x: "100%" }} transition={{ duration: 1.1, ease: "easeOut" }} className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,transparent,rgba(148,199,160,0.12),transparent)]" />
              <div className="flex items-center gap-[10px]">
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
                  <motion.circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" className="text-success" strokeWidth="2" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5 }} />
                  <motion.path d="m9 12 2 2 4-4" fill="none" stroke="currentColor" className="text-success" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.3, delay: 0.45 }} />
                </svg>
                <span className="text-[15px] leading-[18px] font-medium text-success">Verified</span>
              </div>
              <div className="h-px bg-line-strong" />
              <dl className="flex flex-col gap-[14px]">
                {[
                  ["Earned by", record.name],
                  ["Lab group", record.group],
                  ["Modules passed", record.modules],
                  ["Issued", record.issued],
                  ["Certificate ID", checkedId],
                ].map(([k, v], i) => (
                  <motion.div key={k} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + i * 0.06 }} className="flex flex-col gap-0.5 sm:flex-row sm:justify-between sm:gap-6">
                    <dt className="text-[14px] leading-[18px] text-ink-3">{k}</dt>
                    <dd className={cn("text-[14px] leading-[18px] text-ink sm:text-right", k === "Certificate ID" && "font-mono")}>{v}</dd>
                  </motion.div>
                ))}
              </dl>
            </motion.div>
          )}

          {status === "not-found" && (
            <motion.div
              key="nf"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0, x: [0, -6, 6, -3, 3, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45 }}
              className="flex flex-col gap-4 rounded-[12px] border border-danger/30 bg-danger-tint/60 p-5 sm:p-7"
            >
              <div className="flex items-center gap-[10px]">
                <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
                  <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" className="text-danger" strokeWidth="2" />
                  <path d="m15 9-6 6M9 9l6 6" fill="none" stroke="currentColor" className="text-danger" strokeWidth="2" strokeLinecap="round" />
                </svg>
                <span className="text-[15px] leading-[18px] font-medium text-danger">No certificate found</span>
              </div>
              <div className="h-px bg-danger/30" />
              <p className="text-[14px] leading-[22px] text-ink-2">
                We couldn&apos;t find <span className="font-mono text-ink">{checkedId}</span>. Check the ID for typos — it looks like <span className="font-mono">PRD-YYYY-MMDD-XXXX</span>. If it still doesn&apos;t match, the certificate may have been revoked.
              </p>
              <Link href="/contact" className="self-start text-[14px] leading-[18px] text-ink-3 underline decoration-line-strong underline-offset-4 transition-colors hover:text-ink">
                Contact support
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </PRow>
  );
}
