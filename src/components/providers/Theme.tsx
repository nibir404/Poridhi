"use client";

import { motion } from "framer-motion";
import { Moon, Sun } from "lucide-react";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { cn } from "@/lib/cn";

export type Theme = "dark" | "light";
const KEY = "poridhi-theme";

/**
 * Inline script for <head>: applies the saved theme (or the OS preference)
 * before first paint so there is no flash of the wrong theme.
 */
export const themeScript = `(function(){try{var t=localStorage.getItem('${KEY}');if(t!=='light'&&t!=='dark'){t=window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme='dark'}})()`;

const ThemeContext = createContext<{ theme: Theme; setTheme: (t: Theme) => void; toggle: () => void }>({
  theme: "dark",
  setTheme: () => {},
  toggle: () => {},
});
export const useTheme = () => useContext(ThemeContext);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<Theme>("dark");

  useEffect(() => {
    setThemeState((document.documentElement.dataset.theme as Theme) || "dark");
  }, []);

  const setTheme = useCallback((t: Theme) => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduce) root.classList.add("theme-transition");
    root.dataset.theme = t;
    try {
      localStorage.setItem(KEY, t);
    } catch {}
    setThemeState(t);
    if (!reduce) window.setTimeout(() => root.classList.remove("theme-transition"), 300);
  }, []);

  const toggle = useCallback(() => setTheme(theme === "dark" ? "light" : "dark"), [theme, setTheme]);

  return <ThemeContext.Provider value={{ theme, setTheme, toggle }}>{children}</ThemeContext.Provider>;
}

/** Icon button: sun/moon swap with a small rotate. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggle } = useTheme();
  const light = theme === "light";
  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={light ? "Switch to dark theme" : "Switch to light theme"}
      title={light ? "Dark theme" : "Light theme"}
      className={cn("relative flex size-8 items-center justify-center overflow-hidden rounded-[4px] text-ink-3 transition-colors hover:bg-raised hover:text-ink", className)}
    >
      <motion.span key={theme} initial={{ rotate: -90, opacity: 0, scale: 0.6 }} animate={{ rotate: 0, opacity: 1, scale: 1 }} transition={{ type: "spring", stiffness: 420, damping: 24 }} className="flex">
        {light ? <Moon className="size-4" strokeWidth={1.8} /> : <Sun className="size-4" strokeWidth={1.8} />}
      </motion.span>
    </button>
  );
}

/** Two-segment control (matches the theme toggle drawn in some Paper screens). */
export function ThemeSegmented({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  return (
    <div role="radiogroup" aria-label="Theme" className={cn("inline-flex items-center gap-0.5 rounded-[4px] border border-line bg-card p-0.5", className)}>
      {(["light", "dark"] as const).map((t) => {
        const on = theme === t;
        const Icon = t === "light" ? Sun : Moon;
        return (
          <button key={t} role="radio" aria-checked={on} aria-label={`${t} theme`} onClick={() => setTheme(t)} className={cn("relative flex h-6 w-7 items-center justify-center rounded-[3px]", on ? "text-ink" : "text-ink-4 hover:text-ink-2")}>
            {on && <motion.span layoutId="theme-seg" className="absolute inset-0 rounded-[3px] bg-pill" />}
            <Icon className="relative size-3.5" strokeWidth={1.8} />
          </button>
        );
      })}
    </div>
  );
}
