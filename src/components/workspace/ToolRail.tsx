"use client";

import { motion } from "framer-motion";
import { useId } from "react";
import { cn } from "@/lib/cn";

export type RailItem = {
  id: string;
  label: string;
  icon: (color: string) => React.ReactNode;
  /** "active" = accent tile, "open" = raised tile (its popover/dialog is open). */
  state?: "active" | "open" | "idle";
  disabled?: boolean;
  onClick?: () => void;
};

/** 52px vertical tool rail with a sliding accent tile and a danger action pinned to the bottom. */
export function ToolRail({ items, end, dim }: { items: RailItem[]; end?: { label: string; icon: React.ReactNode; onClick?: () => void; hidden?: boolean; muted?: boolean }; dim?: boolean }) {
  const id = useId();
  return (
    <nav aria-label="Workspace tools" className="hidden w-[52px] shrink-0 flex-col items-center justify-between border-r border-line bg-terminal py-[10px] lg:flex">
      <div className="flex flex-col gap-1">
        {items.map((it) => {
          const color = it.state === "active" ? "text-accent" : it.state === "open" ? "text-ink" : "text-ink-3";
          return (
            <button
              key={it.id}
              type="button"
              aria-label={it.label}
              title={it.label}
              aria-pressed={it.state === "active" || it.state === "open"}
              disabled={it.disabled}
              onClick={it.onClick}
              className={cn(
                "group relative flex size-[40px] shrink-0 items-center justify-center rounded-[2px] transition-[opacity,background-color] duration-200",
                it.state !== "active" && "hover:bg-raised",
                dim && it.state !== "active" && "opacity-40",
                it.disabled && "cursor-not-allowed",
              )}
            >
              {it.state === "active" && <motion.span layoutId={`rail-${id}`} className="absolute inset-0 rounded-[2px] bg-on-accent" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
              {it.state === "open" && <motion.span initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.16 }} className="absolute inset-0 rounded-[2px] bg-line-strong" />}
              <span className={cn("relative transition-transform duration-200 group-hover:scale-110 group-active:scale-95", color)}>{it.icon("currentColor")}</span>
              <span className="pointer-events-none absolute left-[calc(100%+8px)] z-50 hidden rounded-[2px] border border-line bg-card px-2 py-1 text-[12px] whitespace-nowrap text-ink -translate-x-1 opacity-0 shadow-lg shadow-black/50 transition-[opacity,transform] duration-150 group-hover:translate-x-0 group-hover:opacity-100 xl:block">
                {it.label}
              </span>
            </button>
          );
        })}
      </div>
      {end && !end.hidden && (
        <motion.button
          type="button"
          whileTap={{ scale: 0.92 }}
          aria-label={end.label}
          title={end.label}
          onClick={end.onClick}
          className={cn(
            "flex size-[40px] shrink-0 items-center justify-center rounded-[2px] border transition-colors",
            end.muted ? "border-line opacity-50" : "border-danger/25 hover:border-danger/60 hover:bg-danger-tint",
          )}
        >
          {end.icon}
        </motion.button>
      )}
    </nav>
  );
}
