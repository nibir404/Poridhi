"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Award, Bell, Check, CreditCard, History, LifeBuoy, LogOut, Moon, Settings, Sun, User } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { exitDemo, useDemo } from "@/components/demo/demo";
import { useToast } from "@/components/feedback/Toaster";
import { useNotifications } from "@/components/feedback/notifications";
import { useTheme } from "@/components/providers/Theme";
import { user } from "@/data/user";

const GROUPS: { href: string; label: string; icon: React.ElementType; hint?: string }[][] = [
  [
    { href: "/app/profile", label: "Profile", icon: User },
    { href: "/app/profile/history", label: "Lab history", icon: History },
    { href: "/app/profile/achievements", label: "Achievements", icon: Award },
  ],
  [
    { href: "/app/settings", label: "Settings", icon: Settings },
    { href: "/app/settings/billing", label: "Plan & billing", icon: CreditCard },
    { href: "/app/notifications", label: "Notifications", icon: Bell },
    { href: "/app/help", label: "Help & support", icon: LifeBuoy },
  ],
];

/**
 * Avatar button + account menu: profile links, theme, and Log out.
 * Keyboard: Enter/Space opens, ↑/↓ move, Esc closes and returns focus.
 */
export function ProfileMenu() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const router = useRouter();
  const toast = useToast();
  const demo = useDemo();
  const { unread } = useNotifications();
  const { theme, setTheme } = useTheme();
  const active = path.startsWith("/app/profile") || path.startsWith("/app/settings") || path.startsWith("/app/help") || path.startsWith("/app/notifications");

  useEffect(() => {
    setOpen(false);
    setConfirm(false);
  }, [path]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const items = [...(ref.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
        if (!items.length) return;
        e.preventDefault();
        const i = items.indexOf(document.activeElement as HTMLElement);
        const next = e.key === "ArrowDown" ? (i + 1) % items.length : (i - 1 + items.length) % items.length;
        items[next]?.focus();
      }
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const logout = () => {
    exitDemo();
    setOpen(false);
    toast.success("You're logged out", { description: "See you at the next lab." });
    router.push("/sign-in");
  };

  return (
    <div ref={ref} className="relative">
      <button
        ref={btn}
        aria-label="Account menu"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => {
          setOpen((v) => !v);
          setConfirm(false);
        }}
        className={cn(
          "flex size-7 items-center justify-center rounded-full bg-accent text-[11px] text-on-accent transition-shadow hover:shadow-[0_0_0_3px_color-mix(in_srgb,var(--c-accent)_30%,transparent)]",
          (active || open) && "ring-2 ring-accent ring-offset-2 ring-offset-window",
        )}
      >
        {user.initials}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="menu"
            aria-label="Account"
            initial={{ opacity: 0, y: -6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: "top right" }}
            className="absolute top-10 right-0 z-50 w-[264px] overflow-hidden rounded-[6px] border border-line bg-card shadow-2xl shadow-[var(--c-shadow)]"
          >
            {/* Identity */}
            <div className="flex items-center gap-3 border-b border-line px-3.5 py-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-[12px] font-medium text-on-accent">{user.initials}</span>
              <div className="flex min-w-0 flex-col">
                <span className="truncate text-[13px] font-medium text-ink">{user.name}</span>
                <span className="truncate text-[12px] text-ink-3">{demo ? "demo@poridhi.io · demo" : `@${user.handle}`}</span>
              </div>
            </div>

            {GROUPS.map((g, gi) => (
              <div key={gi} className="flex flex-col border-b border-line p-1">
                {g.map((it) => {
                  const Icon = it.icon;
                  const here = path === it.href;
                  return (
                    <Link
                      key={it.href}
                      href={it.href}
                      role="menuitem"
                      onClick={() => setOpen(false)}
                      className={cn("group/item flex h-8 items-center gap-2.5 rounded-[4px] px-2.5 text-[13px] outline-none transition-colors focus-visible:bg-raised", here ? "bg-raised text-ink" : "text-ink-2 hover:bg-raised hover:text-ink")}
                    >
                      <Icon className="size-[15px] text-ink-3 transition-colors group-hover/item:text-ink-2" strokeWidth={1.8} />
                      <span className="flex-1">{it.label}</span>
                      {it.href === "/app/notifications" && unread > 0 && (
                        <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 font-mono text-[10px] text-on-accent">{unread}</span>
                      )}
                      {here && <Check className="size-3.5 text-ink-3" />}
                    </Link>
                  );
                })}
              </div>
            ))}

            {/* Theme */}
            <div className="flex items-center justify-between gap-2 border-b border-line px-3.5 py-2">
              <span className="text-[12px] text-ink-3">Theme</span>
              <div role="radiogroup" aria-label="Theme" className="inline-flex gap-0.5 rounded-[4px] border border-line bg-raised p-0.5">
                {(["light", "dark"] as const).map((t) => {
                  const Icon = t === "light" ? Sun : Moon;
                  const on = theme === t;
                  return (
                    <button
                      key={t}
                      role="radio"
                      aria-checked={on}
                      onClick={() => setTheme(t)}
                      className={cn("relative flex h-6 items-center gap-1 rounded-[3px] px-2 text-[11px] capitalize", on ? "text-ink" : "text-ink-3 hover:text-ink-2")}
                    >
                      {on && <motion.span layoutId="menu-theme" className="absolute inset-0 rounded-[3px] bg-pill" />}
                      <Icon className="relative size-3" strokeWidth={1.9} />
                      <span className="relative">{t}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Log out (two-step so it can't be hit by accident) */}
            <div className="p-1">
              <AnimatePresence mode="wait" initial={false}>
                {confirm ? (
                  <motion.div key="confirm" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.15 }} className="flex items-center gap-1.5 px-1.5 py-1">
                    <span className="flex-1 text-[12px] text-ink-2">Log out of Poridhi?</span>
                    <button onClick={() => setConfirm(false)} className="flex h-7 items-center rounded-[4px] px-2 text-[12px] text-ink-3 hover:bg-raised hover:text-ink">
                      Cancel
                    </button>
                    <button role="menuitem" onClick={logout} className="flex h-7 items-center rounded-[4px] bg-danger-tint px-2.5 text-[12px] font-medium text-danger hover:brightness-110">
                      Log out
                    </button>
                  </motion.div>
                ) : (
                  <motion.button
                    key="logout"
                    role="menuitem"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={() => setConfirm(true)}
                    className="group/item flex h-8 w-full items-center gap-2.5 rounded-[4px] px-2.5 text-[13px] text-ink-2 outline-none transition-colors hover:bg-danger-tint hover:text-danger focus-visible:bg-raised"
                  >
                    <LogOut className="size-[15px] text-ink-3 transition-colors group-hover/item:text-danger" strokeWidth={1.8} />
                    Log out
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
