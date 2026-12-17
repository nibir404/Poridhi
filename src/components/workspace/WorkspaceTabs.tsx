"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useId } from "react";
import { cn } from "@/lib/cn";
import { IconPlus, IconX } from "./icons";

export type WsTab = { id: string; label: string; icon?: React.ReactNode; dot?: "ok" | "err"; closable?: boolean };

/** 44px tab strip: sliding active pill, optional "+" and a right-side status slot. */
export function WorkspaceTabs({
  tabs,
  active,
  onSelect,
  onClose,
  onAdd,
  addOpen,
  status,
  gap = "gap-1",
}: {
  tabs: WsTab[];
  active: string;
  onSelect: (id: string) => void;
  onClose?: (id: string) => void;
  onAdd?: () => void;
  addOpen?: boolean;
  status?: React.ReactNode;
  gap?: string;
}) {
  const id = useId();
  return (
    <div className="flex h-[44px] shrink-0 items-center justify-between gap-3 border-b border-line px-2 sm:px-3">
      <div role="tablist" aria-label="Workspace tabs" className={cn("no-scrollbar flex min-w-0 items-center overflow-x-auto", gap)}>
        <AnimatePresence initial={false}>
          {tabs.map((t) => {
            const on = t.id === active;
            return (
              <motion.div
                key={t.id}
                layout
                initial={{ opacity: 0, width: 0 }}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="group relative flex shrink-0"
              >
                <button
                  role="tab"
                  aria-selected={on}
                  onClick={() => onSelect(t.id)}
                  className={cn("relative flex h-8 items-center gap-2 rounded-[2px] px-3 text-[13px] leading-4 whitespace-nowrap transition-colors", on ? "text-ink" : "text-ink-3 hover:text-ink-2", t.closable && onClose && "pr-7")}
                >
                  {on && <motion.span layoutId={`wstab-${id}`} className="absolute inset-0 rounded-[2px] border border-line bg-card" transition={{ type: "spring", stiffness: 520, damping: 40 }} />}
                  {!on && <span className="absolute inset-0 rounded-[2px] bg-raised opacity-0 transition-opacity group-hover:opacity-60" />}
                  {t.dot && on && <span className={cn("relative size-[6px] shrink-0 rounded-[3px]", t.dot === "ok" ? "bg-success" : "bg-danger")} />}
                  {t.icon && <span className="relative flex">{t.icon}</span>}
                  <span className="relative">{t.label}</span>
                </button>
                {t.closable && onClose && (
                  <button
                    type="button"
                    aria-label={`Close ${t.label}`}
                    onClick={() => onClose(t.id)}
                    className="absolute top-1/2 right-1.5 flex size-5 -translate-y-1/2 items-center justify-center rounded-[2px] text-ink-3 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-pill hover:text-ink focus-visible:opacity-100"
                  >
                    <IconX size={11} />
                  </button>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
        {onAdd && (
          <motion.button
            layout
            type="button"
            aria-label="Open a new tab"
            aria-expanded={addOpen}
            aria-haspopup="menu"
            onClick={onAdd}
            whileTap={{ scale: 0.9 }}
            className={cn("flex size-8 shrink-0 items-center justify-center rounded-[4px] text-ink-3 transition-colors hover:bg-raised hover:text-ink", addOpen && "bg-raised text-ink")}
          >
            <motion.span animate={{ rotate: addOpen ? 45 : 0 }} className="flex">
              <IconPlus color="currentColor" />
            </motion.span>
          </motion.button>
        )}
      </div>
      {status && <div className="hidden shrink-0 items-center gap-2 md:flex">{status}</div>}
    </div>
  );
}

export function StatusDot({ tone = "ok", label, pulse }: { tone?: "ok" | "err" | "warn"; label: string; pulse?: boolean }) {
  return (
    <>
      <span className={cn("size-[6px] shrink-0 rounded-[3px]", tone === "ok" ? "bg-success" : tone === "err" ? "bg-danger" : "bg-warning", pulse && tone === "ok" && "animate-pulse-dot", pulse && tone === "err" && "animate-pulse")} />
      <span className="font-mono text-[12px] leading-4 whitespace-nowrap text-ink-3">{label}</span>
    </>
  );
}
