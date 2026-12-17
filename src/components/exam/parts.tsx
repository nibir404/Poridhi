"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Pencil, Shield, Users } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { StepKey } from "@/data/exam";

export const EASE = [0.22, 1, 0.36, 1] as const;

/* --------------------------------- Brand --------------------------------- */

/** The Linux penguin tile used as the exam thumbnail. */
export function Penguin({ className, full = true }: { className?: string; full?: boolean }) {
  return (
    <svg viewBox="0 0 48 56" className={className} aria-hidden>
      <ellipse cx="24" cy="33" rx="15" ry="19" fill="#161616" />
      <ellipse cx="24" cy="37" rx="9.5" ry="13" fill="#FBF9F1" />
      <circle cx="24" cy="16" r="11" fill="#161616" />
      {full && (
        <>
          <ellipse cx="20" cy="14" rx="3" ry="3.6" fill="#fff" />
          <ellipse cx="28" cy="14" rx="3" ry="3.6" fill="#fff" />
          <circle cx="20.7" cy="14.8" r="1.4" fill="#161616" />
          <circle cx="27.3" cy="14.8" r="1.4" fill="#161616" />
        </>
      )}
      <path d="M18.5 19.6Q24 16.6 29.5 19.6Q24 24.4 18.5 19.6Z" fill="#F2B233" />
      {full && (
        <>
          <ellipse cx="15" cy="51.5" rx="7.5" ry="3.6" fill="#F2B233" />
          <ellipse cx="33" cy="51.5" rx="7.5" ry="3.6" fill="#F2B233" />
        </>
      )}
    </svg>
  );
}

export function ExamThumb({ size = 60, className }: { size?: number; className?: string }) {
  return (
    <span
      style={{ width: size, height: size, backgroundImage: "linear-gradient(150deg, #F3EFDF 0%, #D9D3BC 100%)" }}
      className={cn("group/thumb flex shrink-0 items-center justify-center rounded-[2px] border border-line-strong", className)}
    >
      <Penguin className="h-[66%] w-auto transition-transform duration-300 ease-out group-hover/thumb:-translate-y-0.5 group-hover/thumb:rotate-[-4deg]" />
    </span>
  );
}

/** Puku (AI Chat) mark. */
export function PukuMark({ className, color = "currentColor" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 38 48" className={className} aria-hidden>
      <path
        d="M19 43.313C19 45.901 16.91 48 14.332 48H4.668C2.09 48 0 45.901 0 43.313V4.688C0 2.099 2.09 0 4.668 0H33.332C35.91 0 38 2.099 38 4.688V33.5C38 36.089 35.91 38.188 33.332 38.188H19V33.013C19 30.452 21.068 28.376 23.618 28.376C26.169 28.376 28.236 26.3 28.236 23.739V14.5C28.236 11.911 26.146 9.812 23.568 9.812H14.432C11.854 9.812 9.764 11.911 9.764 14.5V33.5C9.764 36.089 11.854 38.188 14.432 38.188H19V43.313Z"
        fill={color}
      />
    </svg>
  );
}

/* ------------------------------- Step icons ------------------------------- */

const stepStyle: Record<StepKey, { tile: string; ink: string; Icon: React.ElementType }> = {
  accounts: { tile: "bg-on-accent", ink: "text-accent", Icon: Users },
  sudo: { tile: "bg-warning-tint", ink: "text-warning", Icon: Shield },
  cleanup: { tile: "bg-success-tint", ink: "text-success", Icon: Clock },
  reflection: { tile: "bg-pill", ink: "text-ink-2", Icon: Pencil },
};
export const stepBar: Record<StepKey, string> = { accounts: "bg-accent", sudo: "bg-warning", cleanup: "bg-success", reflection: "bg-ink-3" };

export function StepTile({ step, size = 24, className }: { step: StepKey; size?: number; className?: string }) {
  const s = stepStyle[step];
  return (
    <span style={{ width: size, height: size }} className={cn("flex shrink-0 items-center justify-center rounded-[2px]", s.tile, s.ink, className)}>
      <s.Icon style={{ width: size * 0.58, height: size * 0.58 }} strokeWidth={2.1} />
    </span>
  );
}
export function StepGlyph({ step, className }: { step: StepKey; className?: string }) {
  const s = stepStyle[step];
  return <s.Icon className={className} strokeWidth={2} />;
}

/* --------------------------------- Icons --------------------------------- */

export function CheckMark({ className, draw = true, delay = 0 }: { className?: string; draw?: boolean; delay?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("shrink-0 text-success", className)} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
      <motion.path d="M20 6 9 17l-5-5" initial={draw ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay, ease: EASE }} />
    </svg>
  );
}
export function CrossMark({ className, draw = true, delay = 0 }: { className?: string; draw?: boolean; delay?: number }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("shrink-0 text-danger", className)} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
      <motion.path d="M18 6 6 18M6 6l12 12" initial={draw ? { pathLength: 0 } : false} animate={{ pathLength: 1 }} transition={{ duration: 0.3, delay, ease: EASE }} />
    </svg>
  );
}
export function Spinner({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("shrink-0 animate-spin text-accent", className)} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden>
      <path d="M21 12a9 9 0 1 1-6.2-8.6" />
    </svg>
  );
}
export function EmptyDot({ className }: { className?: string }) {
  return <span className={cn("size-4 shrink-0 rounded-full border-[1.5px] border-line-strong", className)} />;
}
export function TimerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("shrink-0", className)} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <circle cx="12" cy="13" r="8" />
      <path d="M12 9v4l2 2M9 2h6" />
    </svg>
  );
}

/* ------------------------------- Rich text -------------------------------- */

/** Renders "text {code} text [link]" — braces become mono accent, brackets become an accent link. */
export function Rich({ text, codeClass = "font-mono text-accent", linkClass = "text-accent hover:underline underline-offset-4" }: { text: string; codeClass?: string; linkClass?: string }) {
  const parts = text.split(/(\{[^}]+\}|\[[^\]]+\])/g);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("{")) return <span key={i} className={codeClass}>{p.slice(1, -1)}</span>;
        if (p.startsWith("["))
          return (
            <Link key={i} href={/lab 03/i.test(p) ? "/app/labs/user-and-group-management" : "/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress"} className={linkClass}>
              {p.slice(1, -1)}
            </Link>
          );
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

/** Renders a todo template "Create group {0}." with mono accent code tokens. */
export function Todo({ text, code = [] }: { text: string; code?: string[] }) {
  const parts = text.split(/(\{\d\})/g);
  return (
    <>
      {parts.map((p, i) => {
        const m = p.match(/^\{(\d)\}$/);
        return m ? (
          <span key={i} className="font-mono text-accent">
            {code[Number(m[1])]}
          </span>
        ) : (
          <span key={i}>{p}</span>
        );
      })}
    </>
  );
}

/* --------------------------------- Dialog --------------------------------- */

export function Dialog({ open, onClose, children, width = 520, className, label }: { open: boolean; onClose?: () => void; children: React.ReactNode; width?: number; className?: string; label: string }) {
  useEffect(() => {
    if (!open || !onClose) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-end justify-center p-3 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
          <div className="absolute inset-0 bg-[var(--c-overlay)] backdrop-blur-[1px]" onClick={onClose} aria-hidden />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={label}
            data-lenis-prevent
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.28, ease: EASE }}
            style={{ maxWidth: width }}
            className={cn("relative max-h-[calc(100dvh-24px)] w-full overflow-y-auto rounded-[2px] border border-line bg-card shadow-[0_32px_64px_#0000008C]", className)}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* --------------------------------- Hooks ---------------------------------- */

/** Switches the screen state (?state=) — every flow transition goes through this. */
export function useGoState() {
  const router = useRouter();
  const params = useSearchParams();
  const path = usePathname();
  return useCallback(
    (state: string) => {
      const q = new URLSearchParams(params.toString());
      q.set("state", state);
      router.replace(`${path}?${q.toString()}`, { scroll: false });
      window.scrollTo({ top: 0 });
    },
    [router, params, path],
  );
}

/** Live countdown in seconds. Calls onZero once when it hits 0. */
export function useCountdown(initial: number, running = true, onZero?: () => void) {
  const [left, setLeft] = useState(initial);
  const zeroRef = useRef(onZero);
  useEffect(() => {
    zeroRef.current = onZero;
  }, [onZero]);
  useEffect(() => setLeft(initial), [initial]);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setLeft((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          if (s === 1) window.setTimeout(() => zeroRef.current?.(), 0);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, initial]);
  return left;
}

export function fmtClock(s: number) {
  const m = Math.floor(s / 60);
  const ss = String(s % 60).padStart(2, "0");
  return `${m}:${ss}`;
}

export function useMediaQuery(q: string) {
  const [match, setMatch] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(q);
    setMatch(mq.matches);
    const on = () => setMatch(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [q]);
  return match;
}
