"use client";

import { motion } from "framer-motion";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { CourseTile } from "@/components/profile/logos";
import { StatusPill } from "@/components/profile/primitives";
import type { Ticket } from "@/data/help";
import { cn } from "@/lib/cn";

const statusLabel = { open: "Open", progress: "In progress", solved: "Solved" } as const;

export function TicketRow({ t, index }: { t: Ticket; index: number }) {
  const solved = t.status === "solved";
  return (
    <motion.li
      layout
      initial={t.isNew ? { opacity: 0, height: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0, height: "auto", transition: { delay: t.isNew ? 0.1 : index * 0.05, duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
      exit={{ opacity: 0 }}
      className="border-t border-line first:border-t-0"
    >
      <Link
        href={`/app/help/tickets/${t.id}`}
        className={cn(
          "group relative grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-2 px-4 py-3 transition-colors hover:bg-raised/60 md:flex md:h-14 md:gap-4 md:py-0",
          t.isNew && "bg-[#191A22]",
        )}
      >
        {t.isNew && (
          <motion.span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-accent/10"
            initial={{ opacity: 1 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 1.6, delay: 0.4 }}
          />
        )}
        <span className="flex md:w-24 md:shrink-0">
          <StatusPill tone={t.status}>{statusLabel[t.status]}</StatusPill>
        </span>
        <span className="text-right font-mono text-[11px] leading-[14px] text-ink-4 md:order-4 md:w-[110px] md:shrink-0">{t.updated}</span>
        <span className={cn("col-span-2 min-w-0 truncate text-[14px] leading-5 md:order-2 md:flex-1", solved ? "text-ink-3" : "text-ink")}>{t.title}</span>
        <span className="col-span-2 flex items-center gap-2 md:order-3 md:w-[150px] md:shrink-0">
          <CourseTile course={t.course} mark={t.course === "linux" ? 13 : t.course === "docker" ? 14 : 12} />
          <span className={cn("truncate text-[12px] leading-4", solved ? "text-ink-4" : "text-ink-3")}>{t.context}</span>
        </span>
        <ChevronRight className={cn("hidden size-4 shrink-0 transition-transform group-hover:translate-x-0.5 md:order-5 md:block", solved ? "text-ink-4" : "text-ink-2")} strokeWidth={1.8} />
      </Link>
    </motion.li>
  );
}
