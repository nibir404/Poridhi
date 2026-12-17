"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bell, BookOpen, CalendarClock, CheckCheck, ClipboardCheck, CreditCard, Flame, LifeBuoy, Mic, Settings2, Trophy, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { type AppNotification, type NotificationKind, useNotifications } from "./notifications";

const KIND: Record<NotificationKind, { icon: React.ElementType; tint: string }> = {
  lab: { icon: BookOpen, tint: "bg-success-tint text-success" },
  exam: { icon: ClipboardCheck, tint: "bg-accent-tint text-accent-text" },
  interview: { icon: Mic, tint: "bg-accent-tint text-accent-text" },
  streak: { icon: Flame, tint: "bg-warning-tint text-warning" },
  leaderboard: { icon: Trophy, tint: "bg-warning-tint text-warning" },
  support: { icon: LifeBuoy, tint: "bg-raised text-ink-2" },
  session: { icon: CalendarClock, tint: "bg-raised text-ink-2" },
  billing: { icon: CreditCard, tint: "bg-raised text-ink-2" },
  system: { icon: Settings2, tint: "bg-raised text-ink-2" },
};

export function NotificationRow({ n, onOpen, onRemove, compact }: { n: AppNotification; onOpen?: () => void; onRemove?: () => void; compact?: boolean }) {
  const { markRead } = useNotifications();
  const k = KIND[n.kind];
  const Icon = k.icon;
  return (
    <motion.li layout initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: 24, height: 0 }} transition={{ duration: 0.22 }} className="group relative">
      <Link
        href={n.href}
        onClick={() => {
          markRead(n.id);
          onOpen?.();
        }}
        className={cn("flex items-start gap-3 rounded-[4px] px-3 transition-colors hover:bg-raised", compact ? "py-2.5" : "py-3.5")}
      >
        <span className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-[2px]", k.tint)}>
          <Icon className="size-4" strokeWidth={1.8} />
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5 pr-6">
          <span className={cn("text-[13px] leading-[18px]", n.read ? "text-ink-2" : "font-medium text-ink")}>{n.title}</span>
          <span className="line-clamp-2 text-[12px] leading-[17px] text-ink-3">{n.body}</span>
          <span className="font-mono text-[10px] tracking-[0.04em] text-ink-4">{n.time}</span>
        </span>
        {!n.read && <span aria-label="Unread" className="absolute top-4 right-3 size-2 rounded-full bg-accent group-hover:opacity-0" />}
      </Link>
      {onRemove && (
        <button onClick={onRemove} aria-label={`Remove “${n.title}”`} className="absolute top-2.5 right-1.5 flex size-7 items-center justify-center rounded-[4px] text-ink-4 opacity-0 transition-opacity group-hover:opacity-100 hover:bg-pill hover:text-ink focus-visible:opacity-100">
          <X className="size-3.5" />
        </button>
      )}
    </motion.li>
  );
}

/** Bell button + popover inbox for the app top bar. */
export function NotificationBell() {
  const { items, unread, markAllRead } = useNotifications();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  const prevUnread = useRef(unread);
  const [ring, setRing] = useState(false);

  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (unread > prevUnread.current) {
      setRing(true);
      const t = window.setTimeout(() => setRing(false), 900);
      prevUnread.current = unread;
      return () => window.clearTimeout(t);
    }
    prevUnread.current = unread;
  }, [unread]);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const list = tab === "unread" ? items.filter((n) => !n.read) : items;

  return (
    <div ref={ref} className="relative">
      <button
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
        className={cn("relative flex size-8 items-center justify-center rounded-[4px] text-ink-3 transition-colors hover:bg-raised hover:text-ink", open && "bg-raised text-ink")}
      >
        <motion.span animate={ring ? { rotate: [0, -18, 14, -10, 6, 0] } : { rotate: 0 }} transition={{ duration: 0.8 }} className="flex origin-top">
          <Bell className="size-4" strokeWidth={1.8} />
        </motion.span>
        <AnimatePresence>
          {unread > 0 && (
            <motion.span
              key={unread}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ type: "spring", stiffness: 600, damping: 20 }}
              className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-mono text-[9px] leading-none font-medium text-on-accent"
            >
              {unread > 9 ? "9+" : unread}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Notifications"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "top right" }}
            data-lenis-prevent
            className="fixed inset-x-3 top-[60px] z-50 flex max-h-[min(560px,75vh)] flex-col overflow-hidden rounded-[2px] border border-line bg-card shadow-2xl shadow-[var(--c-shadow)] sm:absolute sm:inset-x-auto sm:top-10 sm:right-0 sm:w-[380px]"
          >
            <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
              <span className="text-[14px] font-medium text-ink">Notifications</span>
              <button onClick={markAllRead} disabled={!unread} className="flex h-7 items-center gap-1.5 rounded-[4px] px-2 text-[12px] text-ink-3 hover:bg-raised hover:text-ink disabled:opacity-40">
                <CheckCheck className="size-3.5" /> Mark all read
              </button>
            </div>
            <div className="flex gap-1 border-b border-line px-3 py-2">
              {(["all", "unread"] as const).map((t) => (
                <button key={t} onClick={() => setTab(t)} className={cn("relative h-7 rounded-[4px] px-2.5 text-[12px] capitalize", tab === t ? "text-ink" : "text-ink-3 hover:text-ink-2")}>
                  {tab === t && <motion.span layoutId="notif-tab" className="absolute inset-0 rounded-[4px] bg-raised" />}
                  <span className="relative">
                    {t}
                    {t === "unread" && unread > 0 ? ` · ${unread}` : ""}
                  </span>
                </button>
              ))}
            </div>
            <ul className="flex-1 overflow-y-auto p-1.5">
              <AnimatePresence initial={false}>
                {list.map((n) => (
                  <NotificationRow key={n.id} n={n} compact onOpen={() => setOpen(false)} />
                ))}
              </AnimatePresence>
              {list.length === 0 && (
                <li className="flex flex-col items-center gap-2 px-6 py-10 text-center">
                  <CheckCheck className="size-5 text-success" />
                  <span className="text-[13px] text-ink">You&apos;re all caught up</span>
                  <span className="text-[12px] text-ink-3">New replies, unlocks and reminders show up here.</span>
                </li>
              )}
            </ul>
            <Link href="/app/notifications" onClick={() => setOpen(false)} className="flex h-10 items-center justify-center border-t border-line text-[12px] text-accent-text hover:bg-raised">
              See all notifications
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
