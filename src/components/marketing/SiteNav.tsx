"use client";

import { useTheme } from "@/components/providers/Theme";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useLenis } from "@/components/providers/SmoothScroll";
import { useDemo } from "@/components/demo/demo";
import { Magnetic } from "@/components/motion";
import { Logo } from "./icons";
import { ExploreMenu, LabsMenu } from "./MegaMenus";

type MenuKey = "explore" | "labs";
const EASE = [0.22, 1, 0.36, 1] as const;

const ChevronDown = ({ open, className }: { open?: boolean; className?: string }) => (
  <motion.svg width="14" height="14" viewBox="0 0 24 24" aria-hidden animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.25, ease: EASE }} className={className}>
    <path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </motion.svg>
);

function ThemeToggle() {
  const { theme: mode, setTheme: setMode } = useTheme();
  return (
    <div role="radiogroup" aria-label="Theme" className="flex h-10 shrink-0 items-center gap-[2px] rounded-[6px] border border-line-strong bg-raised p-[3px]">
      {(["light", "dark"] as const).map((m) => (
        <button
          key={m}
          type="button"
          role="radio"
          aria-checked={mode === m}
          aria-label={m === "light" ? "Light theme" : "Dark theme"}
          onClick={() => setMode(m)}
          className="relative flex size-8 items-center justify-center rounded-[4px] text-ink-3 transition-colors hover:text-ink aria-checked:text-ink"
        >
          {mode === m && <motion.span layoutId="nav-theme-pill" className="absolute inset-0 rounded-[4px] bg-[var(--c-line)]" transition={{ type: "spring", stiffness: 420, damping: 34 }} />}
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="relative" aria-hidden>
            {m === "light" ? (
              <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </>
            ) : (
              <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
            )}
          </svg>
        </button>
      ))}
    </div>
  );
}

function SearchButton({ className }: { className?: string }) {
  return (
    <Link
      href="/library"
      className={cn(
        "group flex h-10 w-[240px] shrink-0 items-center gap-2 rounded-[6px] border border-line-strong bg-raised px-3 text-ink-3 transition-[border-color,background-color] duration-200 hover:border-[var(--c-ink-4)] hover:bg-[#21221E]",
        className,
      )}
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 transition-transform duration-200 group-hover:scale-110" aria-hidden>
        <circle cx="11" cy="11" r="8" />
        <path d="m21 21-4.3-4.3" />
      </svg>
      <span className="grow text-[14px] leading-[18px]">Search 700+ labs</span>
      <kbd className="font-mono text-[12px] leading-4">⌘K</kbd>
    </Link>
  );
}

export function SiteNav() {
  const [open, setOpen] = useState<MenuKey | null>(null);
  const [mobile, setMobile] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const lenis = useLenis();
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const demo = useDemo();

  const close = useCallback(() => setOpen(null), []);
  const closeAll = useCallback(() => {
    setOpen(null);
    setMobile(false);
  }, []);

  // Close menus on route change.
  useEffect(() => {
    closeAll();
  }, [pathname, closeAll]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Esc closes; ⌘K / Ctrl+K opens the library search.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        router.push("/library");
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [closeAll, router]);

  // Click outside closes the desktop mega menu.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    if (!mobile) return;
    lenis?.stop();
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = prev;
    };
  }, [mobile, lenis]);

  const enter = (k: MenuKey) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpen(k);
  };
  const leave = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpen(null), 160);
  };

  const trigger = (k: MenuKey, label: string) => (
    <button
      type="button"
      aria-expanded={open === k}
      aria-controls={`mega-${k}`}
      onPointerEnter={(e) => e.pointerType === "mouse" && enter(k)}
      onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
      onClick={() => setOpen((o) => (o === k ? null : k))}
      className={cn("relative flex items-center gap-[6px] py-2 text-[14px] leading-[18px] transition-colors duration-150 hover:text-ink", open === k ? "text-ink" : "text-ink-3")}
    >
      {label}
      <ChevronDown open={open === k} />
      {open === k && <motion.span layoutId="nav-underline" className="absolute inset-x-0 -bottom-[14px] h-px bg-accent" />}
    </button>
  );

  return (
    <>
      <header
        ref={navRef}
        className={cn(
          "sticky top-0 z-50 border-b border-line-strong transition-[background-color,backdrop-filter] duration-300",
          scrolled || open || mobile ? "bg-page/85 backdrop-blur-[16px]" : "bg-page",
        )}
      >
        <nav aria-label="Main" className="mx-auto flex h-16 max-w-[1920px] items-center justify-between px-5 md:px-8 xl:px-[48px]">
          <div className="flex items-center gap-[40px]">
            <Logo />
            <div className="hidden items-center gap-[28px] lg:flex">
              {trigger("explore", "Explore")}
              {trigger("labs", "Labs")}
              <Link href="/pricing" className={cn("text-[14px] leading-[18px] transition-colors hover:text-ink", pathname === "/pricing" ? "text-ink" : "text-ink-3")}>
                Pricing
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <SearchButton className="hidden xl:flex" />
            <Link href="/library" aria-label="Search labs" className="hidden size-10 items-center justify-center rounded-[6px] border border-line-strong bg-raised text-ink-3 transition-colors hover:text-ink lg:flex xl:hidden">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </Link>
            <div className="hidden lg:block">
              <ThemeToggle />
            </div>
            {demo ? (
              <Magnetic strength={0.2} className="hidden sm:inline-flex">
                <Link
                  href="/app"
                  className="flex h-10 items-center rounded-[6px] bg-accent px-4 text-[14px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow] duration-200 hover:bg-accent-hover btn-sheen"
                >
                  Open dashboard
                </Link>
              </Magnetic>
            ) : (
              <>
                <Link href="/sign-in" className="hidden px-2 text-[14px] leading-[18px] text-ink-3 transition-colors hover:text-ink md:block">
                  Try the demo
                </Link>
                <Link href="/sign-in" className="hidden px-2 text-[14px] leading-[18px] text-ink transition-opacity hover:opacity-80 sm:block">
                  Sign in
                </Link>
                <Magnetic strength={0.2} className="hidden sm:inline-flex">
                  <Link
                    href="/start"
                    className="flex h-10 items-center rounded-[6px] bg-accent px-4 text-[14px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow] duration-200 hover:bg-accent-hover btn-sheen"
                  >
                    Start free
                  </Link>
                </Magnetic>
              </>
            )}
            <button
              type="button"
              aria-label={mobile ? "Close menu" : "Open menu"}
              aria-expanded={mobile}
              aria-controls="mobile-menu"
              onClick={() => setMobile((m) => !m)}
              className="relative flex size-10 items-center justify-center rounded-[6px] border border-line-strong bg-raised lg:hidden"
            >
              <span className="relative block h-3 w-4">
                <motion.span className="absolute left-0 h-[1.5px] w-4 rounded bg-ink" animate={mobile ? { top: 5, rotate: 45 } : { top: 0, rotate: 0 }} transition={{ duration: 0.25, ease: EASE }} />
                <motion.span className="absolute top-[5px] left-0 h-[1.5px] w-4 rounded bg-ink" animate={{ opacity: mobile ? 0 : 1 }} />
                <motion.span className="absolute left-0 h-[1.5px] w-4 rounded bg-ink" animate={mobile ? { top: 5, rotate: -45 } : { top: 10, rotate: 0 }} transition={{ duration: 0.25, ease: EASE }} />
              </span>
            </button>
          </div>
        </nav>

        {/* Desktop mega menus (M02 / M03): 1344 wide, 48px from the edges, 8px under the nav. */}
        <AnimatePresence>
          {open && (
            <motion.div
              key={open}
              id={`mega-${open}`}
              role="region"
              aria-label={open === "explore" ? "Explore" : "Labs"}
              onPointerEnter={(e) => e.pointerType === "mouse" && enter(open)}
              onPointerLeave={(e) => e.pointerType === "mouse" && leave()}
              initial={{ opacity: 0, y: -8, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.99, transition: { duration: 0.15 } }}
              transition={{ duration: 0.28, ease: EASE }}
              className="absolute inset-x-8 top-[72px] z-50 mx-auto hidden max-w-[1344px] origin-top lg:block xl:inset-x-[48px]"
              data-lenis-prevent
            >
              <div className="rounded-[16px] border border-line-strong bg-[var(--c-terminal)] shadow-[0_2px_4px_#0000004D,0_24px_64px_#00000099]">
                {open === "explore" ? <ExploreMenu onNavigate={close} /> : <LabsMenu onNavigate={close} />}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Dim the page under an open mega menu. */}
      <AnimatePresence>
        {open && (
          <motion.div
            aria-hidden
            className="fixed inset-0 top-16 z-40 hidden bg-[var(--c-frame)]/50 lg:block"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={close}
          />
        )}
      </AnimatePresence>

      <MobileMenu open={mobile} onClose={closeAll} />
    </>
  );
}

/* --------------------------------- Mobile menu -------------------------------- */

const mobileLinks = [
  { href: "/pricing", label: "Pricing" },
  { href: "/library", label: "Lab library" },
  { href: "/leaderboard", label: "Leaderboard" },
  { href: "/verify", label: "Verify a certificate" },
  { href: "/about", label: "About us" },
  { href: "/faq", label: "FAQ" },
  { href: "/contact", label: "Contact" },
];

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [section, setSection] = useState<MenuKey | null>(null);
  const demo = useDemo();
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className="fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col overflow-y-auto overscroll-contain bg-page lg:hidden"
          data-lenis-prevent
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8, transition: { duration: 0.18 } }}
          transition={{ duration: 0.3, ease: EASE }}
        >
          <div className="flex flex-col px-5 pt-2 pb-6 md:px-8">
            {(["explore", "labs"] as const).map((k, i) => (
              <motion.div key={k} className="border-b border-line-strong" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
                <button
                  type="button"
                  aria-expanded={section === k}
                  onClick={() => setSection((s) => (s === k ? null : k))}
                  className="flex h-14 w-full items-center justify-between text-[17px] text-ink"
                >
                  {k === "explore" ? "Explore" : "Labs"}
                  <ChevronDown open={section === k} className="text-ink-3" />
                </button>
                <AnimatePresence initial={false}>
                  {section === k && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: EASE }} className="overflow-hidden">
                      <div className="pb-6">{k === "explore" ? <ExploreMenu compact onNavigate={onClose} /> : <LabsMenu compact onNavigate={onClose} />}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
            {mobileLinks.map((l, i) => (
              <motion.div key={l.href} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.13 + i * 0.03 }}>
                <Link href={l.href} onClick={onClose} className="flex h-14 items-center justify-between border-b border-line-strong text-[17px] text-ink">
                  {l.label}
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--c-ink-3)" strokeWidth="2" strokeLinecap="round" aria-hidden>
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </Link>
              </motion.div>
            ))}
          </div>
          {demo ? (
            <div className="sticky bottom-0 mt-auto grid grid-cols-1 gap-3 border-t border-line-strong bg-page px-5 py-4 md:px-8">
              <Link href="/app" onClick={onClose} className="flex h-11 items-center justify-center rounded-[6px] bg-accent text-[15px] font-medium text-on-accent">
                Open dashboard
              </Link>
            </div>
          ) : (
            <div className="sticky bottom-0 mt-auto flex flex-col gap-3 border-t border-line-strong bg-page px-5 py-4 md:px-8">
              <div className="grid grid-cols-2 gap-3">
                <Link href="/sign-in" onClick={onClose} className="flex h-11 items-center justify-center rounded-[6px] border border-line-strong bg-raised text-[15px] text-ink">
                  Sign in
                </Link>
                <Link href="/start" onClick={onClose} className="flex h-11 items-center justify-center rounded-[6px] bg-accent text-[15px] font-medium text-on-accent">
                  Start free
                </Link>
              </div>
              <Link href="/sign-in" onClick={onClose} className="text-center text-[14px] leading-[18px] text-ink-3 transition-colors hover:text-ink">
                Try the demo
              </Link>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
