"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BellOff, CheckCheck } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { AppShell } from "@/components/app/AppShell";
import { NotificationRow } from "./NotificationCenter";
import { type NotificationKind, useNotifications } from "./notifications";
import { useToast } from "./Toaster";

const FILTERS: { value: "all" | "unread" | NotificationKind; label: string }[] = [
  { value: "all", label: "All" },
  { value: "unread", label: "Unread" },
  { value: "lab", label: "Labs" },
  { value: "exam", label: "Exams" },
  { value: "support", label: "Support" },
  { value: "streak", label: "Streak" },
];

/** Dedicated inbox page: filters, mark all read, swipe-free remove with undo toast. */
export function NotificationsPage() {
  const { items, unread, markAllRead, remove } = useNotifications();
  const toast = useToast();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("all");
  const list = items.filter((n) => (filter === "all" ? true : filter === "unread" ? !n.read : n.kind === filter));

  return (
    <AppShell>
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-5 md:pt-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-1">
            <h1 className="text-[26px] leading-8 font-medium tracking-[-0.02em] text-ink">Notifications</h1>
            <p className="text-[14px] text-ink-3">{unread ? `${unread} unread` : "You're all caught up"}</p>
          </div>
          <button
            onClick={() => {
              markAllRead();
              toast.success("All notifications marked as read");
            }}
            disabled={!unread}
            className="flex h-8 items-center gap-2 rounded-[4px] border border-line bg-card px-3 text-[13px] text-ink-2 hover:bg-raised hover:text-ink disabled:opacity-40"
          >
            <CheckCheck className="size-3.5" /> Mark all read
          </button>
        </div>

        <div role="tablist" aria-label="Filter notifications" className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              role="tab"
              aria-selected={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={cn("relative h-8 shrink-0 rounded-[4px] border px-3 text-[12px] transition-colors", filter === f.value ? "border-transparent text-ink" : "border-line text-ink-3 hover:text-ink-2")}
            >
              {filter === f.value && <motion.span layoutId="notif-page-filter" className="absolute inset-0 rounded-[4px] bg-pill" />}
              <span className="relative">{f.label}</span>
            </button>
          ))}
        </div>

        <div className="rounded-[2px] border border-line bg-card">
          <ul className="flex flex-col p-1.5">
            <AnimatePresence initial={false}>
              {list.map((n) => (
                <NotificationRow
                  key={n.id}
                  n={n}
                  onRemove={() => {
                    remove(n.id);
                    toast.info("Notification removed", { description: n.title });
                  }}
                />
              ))}
            </AnimatePresence>
          </ul>
          {list.length === 0 && (
            <div className="flex flex-col items-center gap-2 px-6 py-14 text-center">
              <BellOff className="size-5 text-ink-4" />
              <span className="text-[14px] text-ink">Nothing here</span>
              <span className="text-[13px] text-ink-3">Try another filter.</span>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
