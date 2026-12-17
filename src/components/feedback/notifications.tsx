"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useToast } from "./Toaster";

export type NotificationKind = "lab" | "exam" | "interview" | "streak" | "leaderboard" | "support" | "session" | "billing" | "system";

export type AppNotification = {
  id: string;
  kind: NotificationKind;
  title: string;
  body: string;
  time: string; // human label
  href: string;
  read?: boolean;
};

/** Dummy inbox for the demo, newest first. */
const SEED: AppNotification[] = [
  { id: "n1", kind: "support", title: "Nusrat replied to your ticket", body: "“Lab 04 machine won’t start” · We restarted it, try again.", time: "12m ago", href: "/app/help/tickets/1039" },
  { id: "n2", kind: "streak", title: "Your streak is at risk", body: "Pass one check before midnight to keep 6 days.", time: "1h ago", href: "/app/streak" },
  { id: "n3", kind: "exam", title: "AI exam unlocked", body: "Users and groups checkpoint is ready. 30 min, pass mark 70.", time: "3h ago", href: "/exam/users-and-groups" },
  { id: "n4", kind: "session", title: "TA session tomorrow 8:30 PM", body: "With Nusrat Jahan · Linux & Bash · 30 min", time: "5h ago", href: "/app/help/sessions?state=upcoming" },
  { id: "n5", kind: "leaderboard", title: "You moved up 5 places", body: "You’re #14 this week. 40 points to #13.", time: "Yesterday", href: "/app/leaderboard", read: true },
  { id: "n6", kind: "lab", title: "Lab passed: File permissions and umask", body: "+40 coins · 4 of 4 checks", time: "Yesterday", href: "/app/labs/file-permissions", read: true },
  { id: "n7", kind: "billing", title: "Payment received", body: "৳25,000 · Full access, yearly. Receipt #PRD-INV-20871.", time: "Dec 12", href: "/app/settings/billing", read: true },
  { id: "n8", kind: "interview", title: "Interview feedback is ready", body: "Design a URL shortener · 4.2 / 5", time: "Dec 10", href: "/interview/url-shortener?state=passed", read: true },
];

/** One "live" notification that arrives a little after entering the app, to show the toast + bell flow. */
const LIVE: AppNotification = {
  id: "live-1",
  kind: "lab",
  title: "Your machine is ready",
  body: "Introduction To jq · Ubuntu 22.04 booted in 18s",
  time: "Just now",
  href: "/lab/introduction-to-jq?state=terminal",
};

const KEY = "poridhi-notifications-read";

type Ctx = {
  items: AppNotification[];
  unread: number;
  markRead: (id: string) => void;
  markAllRead: () => void;
  remove: (id: string) => void;
};
const NotificationContext = createContext<Ctx | null>(null);

export function useNotifications(): Ctx {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used inside <NotificationProvider>");
  return ctx;
}

export function NotificationProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<AppNotification[]>(SEED);
  const toast = useToast();
  const path = usePathname();
  const delivered = useRef(false);

  // Restore read state.
  useEffect(() => {
    try {
      const read: string[] = JSON.parse(localStorage.getItem(KEY) || "[]");
      if (read.length) setItems((list) => list.map((n) => (read.includes(n.id) ? { ...n, read: true } : n)));
    } catch {}
  }, []);

  const persist = (list: AppNotification[]) => {
    try {
      localStorage.setItem(KEY, JSON.stringify(list.filter((n) => n.read).map((n) => n.id)));
    } catch {}
  };

  // Deliver the live notification once per tab, only inside the product dashboard.
  useEffect(() => {
    if (delivered.current || !path.startsWith("/app")) return;
    delivered.current = true;
    const t = window.setTimeout(() => {
      setItems((list) => (list.some((n) => n.id === LIVE.id) ? list : [LIVE, ...list]));
      toast.success(LIVE.title, { description: LIVE.body, action: { label: "Open", href: LIVE.href } });
    }, 9000);
    return () => window.clearTimeout(t);
  }, [path, toast]);

  const markRead = useCallback((id: string) => {
    setItems((list) => {
      const next = list.map((n) => (n.id === id ? { ...n, read: true } : n));
      persist(next);
      return next;
    });
  }, []);
  const markAllRead = useCallback(() => {
    setItems((list) => {
      const next = list.map((n) => ({ ...n, read: true }));
      persist(next);
      return next;
    });
  }, []);
  const remove = useCallback((id: string) => setItems((list) => list.filter((n) => n.id !== id)), []);

  const value = useMemo(() => ({ items, unread: items.filter((n) => !n.read).length, markRead, markAllRead, remove }), [items, markRead, markAllRead, remove]);
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}
