"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Bell, BookOpen, Code2, Flame, Layers, LayoutGrid, Menu, Search, Trophy, Activity, Circle, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { user } from "@/data/user";
import { ThemeToggle } from "@/components/providers/Theme";

export type NavKey = "home" | "groups" | "library" | "progress" | "leaderboard" | "practice" | "none";

const NAV: { key: NavKey; label: string; href: string; icon: React.ElementType }[] = [
  { key: "home", label: "Home", href: "/app", icon: LayoutGrid },
  { key: "groups", label: "Lab groups", href: "/app/lab-groups", icon: Layers },
  { key: "library", label: "Lab library", href: "/app/library", icon: BookOpen },
  { key: "progress", label: "Progress", href: "/app/streak", icon: Activity },
  { key: "leaderboard", label: "Leaderboard", href: "/app/leaderboard", icon: Trophy },
];

function activeFromPath(path: string): NavKey {
  if (path === "/app") return "home";
  if (path.startsWith("/app/lab-groups") || path.startsWith("/exam") || path.startsWith("/interview")) return "groups";
  if (path.startsWith("/app/library")) return "library";
  if (path.startsWith("/app/streak")) return "progress";
  if (path.startsWith("/app/leaderboard")) return "leaderboard";
  return "none";
}

/** Machine pill: shows a running lab/exam so the learner can jump back. */
export function MachinePill({ label = "Lab 04 · 1h 12m", href = "/lab/introduction-to-jq?state=terminal", compact }: { label?: string; href?: string; compact?: boolean }) {
  return (
    <Link
      href={href}
      className="group flex h-[30px] items-center gap-2 rounded-full border border-success-line bg-success-tint pr-1.5 pl-3 transition-colors hover:border-success/60"
    >
      <span className="size-1.5 shrink-0 animate-pulse-dot rounded-full bg-success" />
      {!compact && <span className="text-[12px] whitespace-nowrap text-ink-2">{label}</span>}
      <span className="flex h-5 items-center rounded-full bg-success px-2 text-[11px] text-on-success transition-transform group-hover:translate-x-0.5">Back</span>
    </Link>
  );
}

export function TabNavbar({
  active,
  machine = true,
  machineLabel,
  machineHref,
  streak = user.streak,
  coins = user.coins,
}: {
  active?: NavKey;
  machine?: boolean;
  machineLabel?: string;
  machineHref?: string;
  streak?: number;
  coins?: number;
}) {
  const path = usePathname();
  const current = active ?? activeFromPath(path);
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [path]);

  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center gap-1 border-b border-line-soft bg-window/90 px-3 backdrop-blur-md sm:px-4 md:rounded-t-[2px]">
      <Link href="/app" className="mr-2 ml-1 shrink-0 sm:mr-4 sm:ml-2" aria-label="Poridhi home">
        <Image src="/assets/logo.png" alt="Poridhi" width={86} height={14} priority className="h-[14px] w-auto" />
      </Link>

      <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
        {NAV.map((n) => {
          const on = n.key === current;
          const Icon = n.icon;
          return (
            <Link key={n.key} href={n.href} title={n.label} aria-label={n.label} className={cn("relative flex h-8 items-center gap-[9px] rounded-[4px] px-2.5 text-[13px] whitespace-nowrap transition-colors xl:px-3", on ? "text-ink" : "text-ink-3 hover:text-ink-2")}>
              {on && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-[4px] bg-raised" transition={{ type: "spring", stiffness: 500, damping: 40 }} />}
              <Icon className="relative size-[15px]" strokeWidth={1.8} />
              <span className="relative hidden xl:inline">{n.label}</span>
            </Link>
          );
        })}
        <span className="mx-1.5 h-[18px] w-px bg-line-soft" />
        <span className="flex h-8 items-center gap-[9px] rounded-[4px] px-2.5 text-[13px] whitespace-nowrap text-ink-4 xl:px-3" title="Practice · coming soon">
          <Code2 className="size-[15px]" strokeWidth={1.8} />
          <span className="hidden xl:inline">Practice</span>
        </span>
      </nav>

      <div className="flex-1" />

      <div className="flex items-center gap-2.5 pr-1 sm:gap-[14px] sm:pr-2">
        {machine && (
          <>
            <span className="hidden sm:block lg:hidden 2xl:block">
              <MachinePill label={machineLabel} href={machineHref} />
            </span>
            <span className="sm:hidden lg:block 2xl:hidden">
              <MachinePill compact href={machineHref} />
            </span>
          </>
        )}
        <button aria-label="Search" className="hidden size-8 items-center justify-center rounded-[4px] text-ink-3 transition-colors hover:bg-raised hover:text-ink md:flex">
          <Search className="size-4" strokeWidth={2} />
        </button>
        <Link href="/app/streak" className="hidden items-center gap-[5px] rounded-[4px] px-1 transition-colors hover:bg-raised md:flex">
          <Flame className="size-3.5 text-warning" strokeWidth={2} />
          <span className="font-mono text-[12px] text-ink">{streak}</span>
        </Link>
        <span className="hidden items-center gap-[5px] md:flex">
          <Circle className="size-3.5 text-warning" strokeWidth={2} />
          <span className="font-mono text-[12px] text-ink">{coins.toLocaleString("en-US")}</span>
        </span>
        <ThemeToggle />
        <button aria-label="Notifications" className="relative hidden size-8 items-center justify-center rounded-[4px] text-ink-3 transition-colors hover:bg-raised hover:text-ink sm:flex">
          <Bell className="size-4" strokeWidth={1.8} />
          <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-accent" />
        </button>
        <Link href="/app/profile" aria-label="Profile" className={cn("flex size-7 items-center justify-center rounded-full bg-accent text-[11px] text-on-accent transition-shadow btn-sheen", path.startsWith("/app/profile") || path.startsWith("/app/settings") || path.startsWith("/app/help") ? "ring-2 ring-accent ring-offset-2 ring-offset-window" : "")}>
          {user.initials}
        </Link>
        <button aria-label="Menu" onClick={() => setOpen((v) => !v)} className="flex size-8 items-center justify-center rounded-[4px] text-ink-2 hover:bg-raised lg:hidden">
          {open ? <X className="size-4" /> : <Menu className="size-4" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-14 z-50 border-b border-line-soft bg-window p-3 lg:hidden"
          >
            {[...NAV, { key: "help" as NavKey, label: "Help", href: "/app/help", icon: Bell }].map((n, i) => {
              const Icon = n.icon;
              return (
                <motion.div key={n.href} initial={{ opacity: 0, x: -6 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                  <Link href={n.href} className={cn("flex h-11 items-center gap-3 rounded-[4px] px-3 text-[14px]", n.key === current ? "bg-raised text-ink" : "text-ink-2")}>
                    <Icon className="size-4" strokeWidth={1.8} />
                    {n.label}
                  </Link>
                </motion.div>
              );
            })}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

const SHORT: Partial<Record<NavKey, string>> = { home: "Home", groups: "Groups", library: "Library", progress: "Progress", leaderboard: "Ranks" };

/** Mobile bottom tab bar (below lg). */
function BottomBar() {
  const path = usePathname();
  const current = activeFromPath(path);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex h-16 items-stretch border-t border-line-soft bg-window/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden" aria-label="Primary mobile">
      {NAV.map((n) => {
        const on = n.key === current;
        const Icon = n.icon;
        return (
          <Link key={n.key} href={n.href} className={cn("relative flex flex-1 flex-col items-center justify-center gap-1 text-[10px]", on ? "text-ink" : "text-ink-4")}>
            {on && <motion.span layoutId="bottom-pill" className="absolute top-0 h-0.5 w-8 rounded-full bg-accent" />}
            <Icon className="size-[18px]" strokeWidth={1.8} />
            {SHORT[n.key] ?? n.label}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * The approved app shell: a 12px dark frame, one window with the tab navbar
 * on top (hairline under it) and the main panel below. Full-bleed on phones.
 */
export function AppShell({
  children,
  active,
  machine = true,
  machineLabel,
  machineHref,
  className,
  bottomBar = true,
  streak,
  coins,
}: {
  children: React.ReactNode;
  active?: NavKey;
  machine?: boolean;
  machineLabel?: string;
  machineHref?: string;
  className?: string;
  bottomBar?: boolean;
  streak?: number;
  coins?: number;
}) {
  return (
    <div className="min-h-dvh bg-frame md:p-3">
      <div className="mx-auto flex min-h-dvh max-w-[1920px] flex-col md:min-h-[calc(100dvh-24px)]">
        <TabNavbar active={active} machine={machine} machineLabel={machineLabel} machineHref={machineHref} streak={streak} coins={coins} />
        <main id="main" className={cn("flex-1 bg-window px-4 pt-6 pb-24 sm:px-6 md:rounded-b-[2px] md:px-8 md:pt-9 lg:pb-10", className)}>{children}</main>
      </div>
      {bottomBar && <BottomBar />}
    </div>
  );
}
