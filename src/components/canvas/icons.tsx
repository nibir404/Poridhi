"use client";

import { motion } from "framer-motion";
import type { ItemType } from "@/data/labgroups";
import { cn } from "@/lib/cn";

/* Content-type glyphs copied from the Paper roadmap nodes. */
export function ItemIcon({ type, className, size = 16 }: { type: ItemType; className?: string; size?: number }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden className={cn("shrink-0", className)}>
      {type === "lab" && (
        <>
          <rect width="18" height="16" x="3" y="4" rx="2" {...common} />
          <path d="m7 10 3 2-3 2M12 15h5" {...common} />
        </>
      )}
      {type === "class" && (
        <>
          <rect width="18" height="14" x="3" y="5" rx="2" {...common} />
          <path d="m10 9 5 3-5 3z" {...common} />
        </>
      )}
      {type === "quiz" && <path d="M11 6h10M11 12h10M11 18h10M3 6l1.5 1.5L7 5M3 12l1.5 1.5L7 11M3 18l1.5 1.5L7 17" {...common} />}
      {type === "exam" && (
        <>
          <rect width="14" height="17" x="5" y="4" rx="2" {...common} />
          <path d="M9 3h6v3H9zM9 13l2 2 4-4" {...common} />
        </>
      )}
      {type === "interview" && (
        <>
          <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" {...common} />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" {...common} />
        </>
      )}
    </svg>
  );
}

/** Window-panel icon used for the sidebar collapse / expand toggle. */
export function PanelIcon({ collapsed, className }: { collapsed?: boolean; className?: string }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <path d={collapsed ? "M9 3v18M13 9l3 3-3 3" : "M9 3v18M15 9l-3 3 3 3"} />
    </svg>
  );
}

export function DrawCheck({ className, delay = 0 }: { className?: string; delay?: number }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden className={cn("shrink-0 text-success", className)}>
      <motion.path
        d="M20 6 9 17l-5-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay }}
      />
    </svg>
  );
}
