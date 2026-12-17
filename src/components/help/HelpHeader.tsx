"use client";

import { AnimatePresence, motion } from "framer-motion";
import { RouteSegmented } from "@/components/profile/primitives";

export function HelpHeader({ tab, nextSession }: { tab: "tickets" | "sessions"; nextSession?: string | null }) {
  return (
    <div className="flex flex-wrap items-end gap-x-5 gap-y-3">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} className="flex min-w-0 flex-1 basis-[240px] flex-col gap-1.5">
        <h1 className="text-[22px] leading-[28px] font-medium tracking-[-0.015em] text-ink sm:text-[24px] sm:leading-[30px]">Help</h1>
        <p className="text-[13px] leading-4 text-ink-3">{tab === "tickets" ? "Stuck on a lab? We reply in about 4 hours." : "Get unstuck with a ticket or a 30 min TA session."}</p>
      </motion.div>
      <AnimatePresence>
        {nextSession && (
          <motion.div initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }} className="order-last flex w-full items-center gap-2 self-center sm:order-none sm:w-auto">
            <span className="size-1.5 shrink-0 animate-pulse rounded-full bg-accent" />
            <span className="text-[13px] leading-4 text-ink-3">
              Next session: <span className="text-ink-2">{nextSession}</span>
            </span>
          </motion.div>
        )}
      </AnimatePresence>
      <RouteSegmented
        active={tab}
        options={[
          { key: "tickets", href: "/app/help", label: "Tickets" },
          { key: "sessions", href: "/app/help/sessions", label: "TA sessions" },
        ]}
      />
    </div>
  );
}
