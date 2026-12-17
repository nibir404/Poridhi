"use client";

import { AnimatePresence, motion, useDragControls } from "framer-motion";
import { Info, X } from "lucide-react";
import Link from "next/link";
import type { BadgeTone, CanvasState, ContentItem, NodeState } from "@/data/labgroups";
import { certificate, previewLab } from "@/data/labgroups";
import { cn } from "@/lib/cn";
import { ItemIcon } from "./icons";

const EASE = [0.22, 1, 0.36, 1] as const;

/* --------------------------------- Badge ---------------------------------- */

const badgeCls: Record<BadgeTone, string> = {
  success: "bg-success-tint text-success",
  accent: "bg-accent font-medium text-on-accent",
  danger: "bg-danger-tint text-danger",
  warning: "bg-warning-tint text-warning",
  plain: "text-ink-3",
  muted: "text-ink-4",
};

export function StatusBadge({ tone, children, delay = 0 }: { tone: BadgeTone; children: React.ReactNode; delay?: number }) {
  return (
    <motion.span
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: EASE, delay }}
      className={cn("shrink-0 rounded-[5px] px-2 py-[3px] text-[11px] leading-[14px] whitespace-nowrap", badgeCls[tone])}
    >
      {children}
    </motion.span>
  );
}

/* ---------------------------------- Node ---------------------------------- */

const toneCls: Record<NodeState["tone"], string> = {
  done: "border-line bg-card",
  open: "border-line bg-card",
  active: "border-accent bg-card shadow-[0_0_0_3px_rgb(176_179_252/0.12)]",
  ready: "border-accent bg-accent-tint shadow-[0_0_0_3px_rgb(176_179_252/0.12)]",
  failed: "border-danger bg-card shadow-[0_0_0_3px_rgb(255_145_152/0.12)]",
  retake: "border-warning bg-accent-tint",
  locked: "border-line-soft bg-card/60",
};

export function RoadmapNode({ item, node, index, onOpen, onHover }: { item: ContentItem; node: NodeState; index: number; onOpen?: (item: ContentItem) => void; onHover?: (index: number | null) => void }) {
  const locked = node.tone === "locked";
  const clickable = !locked && !!onOpen;
  const titleColor = node.strong || node.tone === "active" || node.tone === "ready" || node.tone === "failed" ? "text-ink" : locked ? "text-ink-3" : "text-ink-2";
  const Comp = clickable ? motion.button : motion.div;
  return (
    <Comp
      type={clickable ? "button" : undefined}
      onClick={clickable ? () => onOpen?.(item) : undefined}
      data-no-pan
      initial={{ opacity: 0, x: 14 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, ease: EASE, delay: 0.15 + index * 0.045 }}
      whileTap={clickable ? { scale: 0.99 } : undefined}
      onPointerEnter={onHover ? () => onHover(index) : undefined}
      onPointerLeave={onHover ? () => onHover(null) : undefined}
      onFocus={onHover ? () => onHover(index) : undefined}
      onBlur={onHover ? () => onHover(null) : undefined}
      className={cn(
        "group relative flex h-12 w-full shrink-0 items-center gap-3 rounded-[2px] border pr-3 pl-[9px] text-left transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50",
        clickable && "hover:shadow-[0_10px_24px_-10px_rgba(0,0,0,0.6)]",
        toneCls[node.tone],
        clickable && node.tone !== "active" && node.tone !== "ready" && node.tone !== "failed" && node.tone !== "retake" && "hover:border-line-strong hover:bg-raised",
        clickable ? "cursor-pointer" : "cursor-default",
      )}
    >
      {node.tone === "active" && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute -inset-px rounded-[2px]"
          animate={{ boxShadow: ["0 0 0 0px rgb(176 179 252 / 0.28)", "0 0 0 8px rgb(176 179 252 / 0)"] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut", delay: 1 }}
        />
      )}
      <span className={cn("flex size-[30px] shrink-0 items-center justify-center rounded-[2px] border border-line transition-colors", locked ? "text-ink-2/70" : "text-ink-2 group-hover:text-ink")}>
        <span className={cn("flex transition-transform duration-200 ease-out", clickable && "group-hover:-rotate-6 group-hover:scale-110")}>
          <ItemIcon type={item.type} />
        </span>
      </span>
      <span className="flex min-w-0 grow basis-0 flex-col gap-px">
        <span className={cn("truncate text-[13px] leading-4", titleColor, node.strong && "font-medium")}>{item.title}</span>
        <span className={cn("truncate text-[11px] leading-[14px]", locked ? "text-ink-4" : "text-ink-3")}>{item.meta}</span>
      </span>
      <StatusBadge tone={node.badgeTone} delay={0.35 + index * 0.045}>
        {node.badge}
      </StatusBadge>
    </Comp>
  );
}

/* ------------------------------- Module card ------------------------------- */

export function ModuleCard({ state, label, title, summary, className }: { state: CanvasState; label: string; title: string; summary: string; className?: string }) {
  const c = state.card;
  const statusColor = c.statusTone === "success" ? "text-success" : c.statusTone === "warning" ? "text-warning" : "text-accent";
  return (
    <motion.div
      data-no-pan
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: EASE }}
      className={cn("flex flex-col gap-3 rounded-[2px] border bg-card px-5 py-[18px]", c.complete ? "border-line-strong" : "border-accent", className)}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="flex h-6 items-center rounded-[2px] border border-accent px-2 text-[12px] leading-4 text-accent">{label}</span>
        <span className={cn("font-mono text-[11px] leading-[14px]", statusColor)}>{c.status}</span>
      </div>
      <div className="text-[18px] leading-[22px] font-medium text-ink">{title}</div>
      <div className="text-[13px] leading-4 text-ink-3">{summary}</div>
      {c.noPlan ? (
        <div className="flex flex-col gap-1.5 border-t border-line pt-2">
          <div className="text-[12px] leading-4 text-ink-3">{c.note}</div>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          <div className="h-1 overflow-hidden rounded-[2px] bg-line-strong">
            <motion.div
              className={cn("h-full rounded-[2px]", c.complete ? "bg-success" : "bg-accent")}
              initial={{ width: 0 }}
              animate={{ width: `${c.percent}%` }}
              transition={{ duration: 1, ease: EASE, delay: 0.3 }}
            />
          </div>
          <div className="text-[12px] leading-4 text-ink-3">{c.note}</div>
        </div>
      )}
    </motion.div>
  );
}

/* ------------------------------ Preview drawer ------------------------------ */

export function PreviewDrawer({ open, item, onClose, mobile }: { open: boolean; item?: ContentItem; onClose: () => void; mobile?: boolean }) {
  const dragCtl = useDragControls();
  const isDefault = !item || item.id === "i6";
  const data = isDefault
    ? previewLab
    : {
        ...previewLab,
        label: item.type === "lab" ? "LAB" : item.type === "class" ? "RECORDED CLASS" : item.type === "quiz" ? "QUIZ" : item.type === "exam" ? "AI EXAM" : "AI INTERVIEW",
        title: item.title,
        summary:
          item.type === "lab"
            ? "A fresh machine with everything installed. Follow the tasks, then the checker grades your work."
            : item.type === "class"
              ? "A short recorded walkthrough. Watch it before the next lab."
              : item.type === "quiz"
                ? "Quick multiple-choice check. You can retake it any time."
                : item.type === "exam"
                  ? "Fix things on a live VM, then explain what you did. Scored by AI."
                  : "Talk through your work out loud. Scored on clarity and depth.",
        tags: [item.meta.split(" · ")[0], item.meta.split(" · ").slice(-1)[0]],
      };
  const primary = !item || item.type === "lab" ? "Start lab" : item.type === "class" ? "Watch class" : item.type === "quiz" ? "Start quiz" : item.type === "exam" ? "Start exam" : "Start interview";
  const labSlug = item?.labSlug ?? "introduction-to-jq";
  const primaryHref =
    !item || item.type === "lab"
      ? `/lab/${labSlug}?state=ready`
      : item.type === "quiz"
        ? "/quiz/processes"
        : item.type === "exam"
          ? "/exam/users-and-groups"
          : item.type === "interview"
            ? "/interview/url-shortener"
            : undefined;

  const body = (
    <>
      <div className="flex items-center justify-between border-b border-line px-[18px] py-4">
        <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-3">{data.label}</span>
        <button type="button" onClick={onClose} aria-label="Close preview" className="-m-1 rounded-[4px] p-1 text-ink-3 transition-colors hover:bg-raised hover:text-ink">
          <X className="size-4" strokeWidth={2} />
        </button>
      </div>
      <div className="flex flex-col gap-[14px] overflow-y-auto p-[18px]" data-lenis-prevent>
        <div className="text-[18px] leading-5 font-medium text-ink">{data.title}</div>
        <div className="text-[13px] leading-5 text-ink-3">{data.summary}</div>
        <div className="flex flex-wrap gap-2">
          {data.tags.map((t) => (
            <span key={t} className="rounded-[4px] border border-line px-2 py-[3px] text-[12px] leading-4 text-ink-2">
              {t}
            </span>
          ))}
        </div>
        {(!item || item.type === "lab") && (
          <>
            <div className="flex rounded-[2px] border border-line">
              {data.stats.map((s, i) => (
                <div key={s.label} className={cn("flex grow basis-0 flex-col gap-1 px-3 py-2.5", i < 2 && "border-r border-line")}>
                  <span className="text-[11px] leading-[14px] text-ink-3">{s.label}</span>
                  <span className="font-mono text-[14px] leading-[18px] text-ink">{s.value}</span>
                </div>
              ))}
            </div>
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-3">TASKS</span>
              {data.tasks.map((t, i) => (
                <motion.div key={t} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.06 }} className="flex gap-2.5">
                  <span className="font-mono text-[12px] leading-4 text-ink-3">{i + 1}</span>
                  <span className="text-[13px] leading-4 text-ink-2">{t}</span>
                </motion.div>
              ))}
            </div>
          </>
        )}
        <div className="flex gap-2 rounded-[2px] bg-accent/[0.08] px-3 py-2.5">
          <Info className="mt-px size-3.5 shrink-0 text-accent" strokeWidth={2} />
          <span className="text-[12px] leading-[17px] text-ink-2">{data.note}</span>
        </div>
      </div>
      <div className="mt-auto flex gap-2 border-t border-line px-[18px] py-4">
        <Link href={`/app/labs/${labSlug}`} className="flex h-8 grow basis-0 items-center justify-center rounded-[4px] border border-line text-[13px] text-ink transition-colors hover:border-line-strong hover:bg-raised">
          Read guide
        </Link>
        {primaryHref ? (
          <Link href={primaryHref} className="flex h-8 grow basis-0 items-center justify-center rounded-[4px] bg-accent text-[13px] font-medium text-on-accent transition-colors hover:bg-accent-hover">
            {primary}
          </Link>
        ) : (
          <button type="button" onClick={onClose} className="flex h-8 grow basis-0 items-center justify-center rounded-[4px] bg-accent text-[13px] font-medium text-on-accent transition-colors hover:bg-accent-hover">
            {primary}
          </button>
        )}
      </div>
    </>
  );

  if (mobile)
    return (
      <AnimatePresence>
        {open && (
          <>
            <motion.div key="s" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 z-50 bg-black/60 lg:hidden" />
            <motion.div
              key="d"
              role="dialog"
              aria-label={data.title}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 380, damping: 36 }}
              drag="y"
              dragControls={dragCtl}
              dragListener={false}
              dragConstraints={{ top: 0, bottom: 0 }}
              dragElastic={{ top: 0, bottom: 0.6 }}
              onDragEnd={(_, info) => {
                if (info.offset.y > 90 || info.velocity.y > 600) onClose();
              }}
              className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85dvh] flex-col rounded-t-[6px] border-t border-line bg-card pb-[env(safe-area-inset-bottom)] lg:hidden"
            >
              <div onPointerDown={(e) => dragCtl.start(e)} className="flex shrink-0 cursor-grab touch-none justify-center pt-2 pb-1 active:cursor-grabbing" aria-hidden>
                <div className="h-1 w-10 rounded-full bg-line-strong" />
              </div>
              {body}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    );

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          key={item?.id ?? "default"}
          data-no-pan
          role="dialog"
          aria-label={data.title}
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ type: "spring", stiffness: 380, damping: 38 }}
          className="absolute inset-y-0 right-0 z-30 flex w-[300px] flex-col border-l border-line bg-card"
        >
          {body}
        </motion.aside>
      )}
    </AnimatePresence>
  );
}

/* --------------------------- Group complete dialog --------------------------- */

export function GroupCompleteDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div key="wrap" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[55] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-frame/70 backdrop-blur-[2px]" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Lab group complete"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="relative flex w-[560px] max-w-full flex-col items-center gap-[18px] rounded-[2px] border border-line bg-card px-5 pt-8 pb-7 shadow-[0_32px_64px_rgb(0_0_0/0.55)] sm:px-6"
          >
            <motion.div
              initial={{ scale: 0, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 16, delay: 0.15 }}
              className="relative flex size-14 items-center justify-center rounded-full bg-success/15"
            >
              <span className="absolute inset-0 animate-ping rounded-full bg-success/10 [animation-iteration-count:2]" />
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="text-success" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <circle cx="12" cy="8" r="6" />
                <path d="M15.5 13 17 22l-5-3-5 3 1.5-9" />
              </svg>
            </motion.div>
            <div className="flex flex-col items-center gap-1.5 text-center">
              <div className="text-[22px] leading-7 font-semibold text-ink">Lab group complete</div>
              <div className="text-[14px] leading-[21px] text-ink-3">{certificate.group} · 25 modules, every lab passed, every exam and interview done.</div>
            </div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.45, ease: EASE }}
              className="flex w-full flex-col gap-2.5 rounded-[2px] border border-line bg-window p-5"
            >
              <div className="flex justify-between font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-3">
                <span>CERTIFICATE</span>
                <span className="tracking-normal">{certificate.id}</span>
              </div>
              <div className="text-[17px] leading-[22px] font-medium text-ink">{certificate.name}</div>
              <div className="text-[13px] leading-4 text-ink-2">{certificate.group}</div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] leading-4 text-ink-3">
                {certificate.stats.map((s) => (
                  <span key={s}>{s}</span>
                ))}
                <span className="text-success">{certificate.coins}</span>
              </div>
            </motion.div>
            <div className="flex w-full flex-col gap-2.5 sm:flex-row">
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://poridhi.io/verify?id=${certificate.id}`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex h-8 grow basis-0 items-center justify-center rounded-[4px] border border-line text-[14px] text-ink transition-colors hover:border-line-strong hover:bg-raised"
              >
                Share on LinkedIn
              </a>
              <Link href={`/verify?id=${certificate.id}`} className="flex h-8 grow basis-0 items-center justify-center rounded-[4px] bg-accent text-[14px] font-medium text-on-accent transition-colors hover:bg-accent-hover">
                View certificate
              </Link>
            </div>
            <div className="text-[12px] leading-4 text-ink-3">Anyone can verify it at poridhi.io/verify</div>
            <button type="button" onClick={onClose} aria-label="Close" className="absolute top-3 right-3 rounded-[4px] p-1 text-ink-4 transition-colors hover:bg-raised hover:text-ink">
              <X className="size-4" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
