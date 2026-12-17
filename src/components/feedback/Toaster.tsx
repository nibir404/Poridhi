"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { AlertTriangle, CheckCircle2, Info, Loader2, X, XCircle } from "lucide-react";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * App-wide toasts. Stacked bottom-right (top on phones), spring in, swipe or
 * click X to dismiss, pause on hover/focus, countdown bar, optional action.
 * Announced to screen readers through a polite live region (role="status").
 *
 *   const toast = useToast();
 *   toast.success("Saved", { description: "Profile updated" });
 *   toast.promise(save(), { loading: "Saving…", success: "Saved", error: "Couldn't save" });
 */

export type ToastTone = "success" | "info" | "warning" | "error" | "loading";
export type ToastInput = {
  title: string;
  description?: string;
  tone?: ToastTone;
  duration?: number; // ms; 0 = sticky
  action?: { label: string; href?: string; onClick?: () => void };
};
type Toast = ToastInput & { id: number; tone: ToastTone; duration: number };

type Api = {
  show: (t: ToastInput) => number;
  success: (title: string, o?: Omit<ToastInput, "title" | "tone">) => number;
  info: (title: string, o?: Omit<ToastInput, "title" | "tone">) => number;
  warning: (title: string, o?: Omit<ToastInput, "title" | "tone">) => number;
  error: (title: string, o?: Omit<ToastInput, "title" | "tone">) => number;
  loading: (title: string, o?: Omit<ToastInput, "title" | "tone">) => number;
  update: (id: number, t: Partial<ToastInput>) => void;
  dismiss: (id?: number) => void;
  promise: <T>(p: Promise<T>, m: { loading: string; success: string | ((v: T) => string); error: string }) => Promise<T>;
};

const ToastContext = createContext<Api | null>(null);

export function useToast(): Api {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}

const ICON: Record<ToastTone, React.ReactNode> = {
  success: <CheckCircle2 className="size-4" strokeWidth={1.9} />,
  info: <Info className="size-4" strokeWidth={1.9} />,
  warning: <AlertTriangle className="size-4" strokeWidth={1.9} />,
  error: <XCircle className="size-4" strokeWidth={1.9} />,
  loading: <Loader2 className="size-4 animate-spin" strokeWidth={1.9} />,
};
const BAR: Record<ToastTone, string> = {
  success: "bg-success",
  info: "bg-accent",
  warning: "bg-warning",
  error: "bg-danger",
  loading: "bg-ink-4",
};

const MAX = 4;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id?: number) => setToasts((t) => (id === undefined ? [] : t.filter((x) => x.id !== id))), []);
  const show = useCallback((t: ToastInput) => {
    const id = ++idRef.current;
    const tone = t.tone ?? "info";
    const duration = t.duration ?? (tone === "loading" ? 0 : tone === "error" ? 6000 : 4200);
    setToasts((list) => [...list, { ...t, id, tone, duration }].slice(-MAX));
    return id;
  }, []);
  const update = useCallback((id: number, patch: Partial<ToastInput>) => {
    setToasts((list) =>
      list.map((x) => {
        if (x.id !== id) return x;
        const tone = patch.tone ?? x.tone;
        const duration = patch.duration ?? (patch.tone && patch.tone !== "loading" ? 4200 : x.duration);
        return { ...x, ...patch, tone, duration };
      }),
    );
  }, []);

  const api = useMemo<Api>(() => {
    const mk = (tone: ToastTone) => (title: string, o?: Omit<ToastInput, "title" | "tone">) => show({ ...o, title, tone });
    return {
      show,
      update,
      dismiss,
      success: mk("success"),
      info: mk("info"),
      warning: mk("warning"),
      error: mk("error"),
      loading: mk("loading"),
      promise: async (p, m) => {
        const id = show({ title: m.loading, tone: "loading" });
        try {
          const v = await p;
          update(id, { title: typeof m.success === "function" ? m.success(v) : m.success, tone: "success" });
          return v;
        } catch (e) {
          update(id, { title: m.error, tone: "error" });
          throw e;
        }
      },
    };
  }, [show, update, dismiss]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      <ToastViewport toasts={toasts} dismiss={dismiss} />
    </ToastContext.Provider>
  );
}

/* ------------------------------------------------------------------------- */
/* Stacked viewport: newest in front, older ones tuck behind; hover expands.  */
/* ------------------------------------------------------------------------- */

const GAP = 10;
const PEEK = 11;

function ToastViewport({ toasts, dismiss }: { toasts: Toast[]; dismiss: (id?: number) => void }) {
  const [expanded, setExpanded] = useState(false);
  const [heights, setHeights] = useState<Record<number, number>>({});
  const ordered = [...toasts].reverse(); // newest first
  const setHeight = useCallback((id: number, h: number) => setHeights((m) => (m[id] === h ? m : { ...m, [id]: h })), []);

  useEffect(() => {
    if (!toasts.length) setExpanded(false);
  }, [toasts.length]);

  const front = heights[ordered[0]?.id] ?? 64;
  const total = ordered.reduce((sum, t, i) => sum + (heights[t.id] ?? 64) + (i ? GAP : 0), 0);
  const height = expanded ? total : front + Math.min(ordered.length - 1, 2) * PEEK;

  return (
    <section
      aria-label="Notifications"
      onPointerEnter={() => setExpanded(true)}
      onPointerLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setExpanded(false)}
      className="fixed inset-x-3 bottom-[84px] z-[80] mx-auto w-auto max-w-[372px] sm:inset-x-auto sm:right-5 sm:bottom-5 sm:w-[372px] lg:bottom-6"
      style={{ height: ordered.length ? height : 0, transition: "height 0.35s cubic-bezier(0.22,1,0.36,1)" }}
    >
      <AnimatePresence initial={false}>
        {ordered.map((t, i) => {
          const offset = expanded ? ordered.slice(0, i).reduce((sum, x) => sum + (heights[x.id] ?? 64) + GAP, 0) : i * PEEK;
          return (
            <ToastItem
              key={t.id}
              toast={t}
              index={i}
              offset={offset}
              expanded={expanded}
              frontHeight={front}
              onHeight={(h) => setHeight(t.id, h)}
              onDismiss={() => dismiss(t.id)}
            />
          );
        })}
      </AnimatePresence>
    </section>
  );
}

const TONE_TEXT: Record<ToastTone, string> = {
  success: "text-success",
  info: "text-accent-text",
  warning: "text-warning",
  error: "text-danger",
  loading: "text-ink-3",
};

function ToastItem({
  toast,
  index,
  offset,
  expanded,
  frontHeight,
  onHeight,
  onDismiss,
}: {
  toast: Toast;
  index: number;
  offset: number;
  expanded: boolean;
  frontHeight: number;
  onHeight: (h: number) => void;
  onDismiss: () => void;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLLIElement>(null);
  const remaining = useRef(toast.duration);
  const started = useRef(Date.now());
  const paused = expanded; // hovering the stack pauses every timer
  const hidden = !expanded && index > 2;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => onHeight(el.offsetHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, [onHeight]);

  useEffect(() => {
    remaining.current = toast.duration;
  }, [toast.duration, toast.tone]);

  useEffect(() => {
    if (!toast.duration || paused || index > 0) return; // only the front toast counts down
    started.current = Date.now();
    const t = window.setTimeout(onDismiss, remaining.current);
    return () => {
      window.clearTimeout(t);
      remaining.current -= Date.now() - started.current;
    };
  }, [paused, index, toast.duration, toast.tone, onDismiss]);

  // Collapsed: older toasts shrink to the front toast's height and peek out above it.
  const scale = expanded || reduce ? 1 : 1 - index * 0.045;

  return (
    <motion.li
      ref={ref}
      role="status"
      aria-live="polite"
      aria-atomic="true"
      layout={false}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 22, scale: 0.97 }}
      animate={{ opacity: hidden ? 0 : 1, y: -offset, scale }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, y: -offset + 12, scale: scale * 0.97, transition: { duration: 0.18 } }}
      transition={{ type: "spring", stiffness: 380, damping: 34, mass: 0.9 }}
      drag={reduce ? false : "x"}
      dragSnapToOrigin
      dragElastic={{ left: 0.08, right: 0.6 }}
      onDragEnd={(_, info) => {
        if (info.offset.x > 80 || info.velocity.x > 500) onDismiss();
      }}
      style={{
        zIndex: 50 - index,
        transformOrigin: "50% 0%",
        height: !expanded && index > 0 ? frontHeight : undefined,
        pointerEvents: hidden ? "none" : "auto",
      }}
      className="group/toast toast-surface absolute right-0 bottom-0 left-0 list-none overflow-hidden rounded-[6px] border border-line"
    >
      <div className={cn("flex items-start gap-3 py-3 pr-2 pl-3.5 transition-opacity duration-200", !expanded && index > 0 && "opacity-0")}>
        <motion.span
          initial={reduce ? false : { scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 520, damping: 22, delay: 0.06 }}
          className={cn("mt-[1px] flex shrink-0", TONE_TEXT[toast.tone])}
        >
          {ICON[toast.tone]}
        </motion.span>
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <span className="text-[13px] leading-[18px] font-medium tracking-[-0.005em] text-ink">{toast.title}</span>
          {toast.description && <span className="text-[12px] leading-[17px] text-ink-3">{toast.description}</span>}
        </div>
        <div className="flex shrink-0 items-center gap-0.5">
          {toast.action &&
            (toast.action.href ? (
              <Link href={toast.action.href} onClick={onDismiss} className="flex h-7 items-center rounded-[4px] border border-line bg-card px-2.5 text-[12px] font-medium text-ink-2 transition-colors hover:border-line-strong hover:text-ink">
                {toast.action.label}
              </Link>
            ) : (
              <button
                onClick={() => {
                  toast.action?.onClick?.();
                  onDismiss();
                }}
                className="flex h-7 items-center rounded-[4px] border border-line bg-card px-2.5 text-[12px] font-medium text-ink-2 transition-colors hover:border-line-strong hover:text-ink"
              >
                {toast.action.label}
              </button>
            ))}
          <button
            onClick={onDismiss}
            aria-label="Dismiss notification"
            className="flex size-7 items-center justify-center rounded-[4px] text-ink-4 opacity-60 transition-[opacity,background-color,color] group-hover/toast:opacity-100 hover:bg-pill hover:text-ink focus-visible:opacity-100"
          >
            <X className="size-3.5" />
          </button>
        </div>
      </div>
      {toast.duration > 0 && index === 0 && (
        <span
          key={`${toast.tone}-${toast.duration}`}
          aria-hidden
          className={cn("toast-bar absolute bottom-0 left-0 h-px w-full origin-left opacity-70", BAR[toast.tone])}
          style={{ animationDuration: `${toast.duration}ms`, animationPlayState: paused ? "paused" : "running" }}
        />
      )}
    </motion.li>
  );
}
