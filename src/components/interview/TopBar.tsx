"use client";

import { useTheme } from "@/components/providers/Theme";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useId } from "react";
import { cn } from "@/lib/cn";
import { interview } from "@/data/interview";
import { I } from "./parts";

function ThemeToggle() {
  const { theme: mode, setTheme: setMode } = useTheme();
  const id = useId();
  return (
    <div className="hidden h-8 shrink-0 items-center gap-[2px] rounded-[2px] border border-line bg-card p-[2px] sm:flex" role="radiogroup" aria-label="Theme">
      {(["light", "dark"] as const).map((m) => (
        <button key={m} role="radio" aria-checked={mode === m} aria-label={`${m} theme`} onClick={() => setMode(m)} className="relative flex size-[26px] items-center justify-center rounded-[2px]">
          {mode === m && <motion.span layoutId={`theme-${id}`} className="absolute inset-0 rounded-[2px] bg-[var(--c-line)]" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
          <span className="relative">{m === "light" ? <I.Sun color={mode === m ? "var(--c-ink)" : "var(--c-ink-3)"} /> : <I.Moon color={mode === m ? "var(--c-ink)" : "var(--c-ink-3)"} />}</span>
        </button>
      ))}
    </div>
  );
}

/** The full-screen workspace top bar: logo · breadcrumb · AI INTERVIEW tag · right slot. */
export function TopBar({ right, floating, theme = true }: { right?: React.ReactNode; floating?: boolean; theme?: boolean }) {
  return (
    <header
      className={cn(
        "flex shrink-0 items-center gap-3 pr-3 pl-4",
        floating ? "h-12" : "h-11 border-b border-line bg-terminal",
      )}
    >
      <div className="flex min-w-0 items-center gap-[14px]">
        <Link href="/app" aria-label="Poridhi home" className="shrink-0">
          <Image src="/assets/logo.png" alt="Poridhi" width={96} height={16} priority className="h-4 w-24" />
        </Link>
        <span className="hidden h-5 w-px shrink-0 bg-line md:block" />
        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2 text-[13px] leading-4 md:flex">
          <Link href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" className="whitespace-pre text-ink-3 transition-colors hover:text-ink">
            {interview.course}
          </Link>
          <span className="text-[var(--c-ink-4)]">/</span>
          <span className="truncate whitespace-pre text-ink">{interview.title}</span>
          <span className="rounded-[2px] bg-on-accent px-[6px] py-[2px] font-mono text-[10px] leading-3 tracking-[0.06em] whitespace-pre text-accent">AI INTERVIEW</span>
        </nav>
      </div>
      <div className="ml-auto flex items-center gap-2">
        {right}
        {theme && <ThemeToggle />}
      </div>
    </header>
  );
}
