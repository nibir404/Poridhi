"use client";

import { useTheme } from "@/components/providers/Theme";
import { motion } from "framer-motion";
import { Moon, Sun, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { RollingText } from "@/components/motion/micro";
import { cn } from "@/lib/cn";
import { Seg, type SegStatus } from "./parts";

type Action = { label: string; href?: string; onClick?: () => void };

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <div role="radiogroup" aria-label="Theme" className="flex h-8 w-fit items-center justify-center gap-[2px] rounded-[4px] border border-line bg-card p-[2px]">
      {(["light", "dark"] as const).map((t) => {
        const active = theme === t;
        const Icon = t === "light" ? Sun : Moon;
        return (
          <button
            key={t}
            role="radio"
            aria-checked={active}
            aria-label={t === "light" ? "Light theme" : "Dark theme"}
            onClick={() => setTheme(t)}
            className="relative flex h-[26px] w-[28px] items-center justify-center rounded-[4px]"
          >
            {active && <motion.span layoutId="quiz-theme-pill" className="absolute inset-0 rounded-[4px] bg-[var(--c-line)]" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
            <motion.span whileHover={{ rotate: t === "light" ? 45 : -12 }} transition={{ type: "spring", stiffness: 300, damping: 14 }} className="relative z-10">
              <Icon className={cn("size-4 transition-colors", active ? "text-ink" : "text-ink-3")} strokeWidth={2} />
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}

function ActionButton({ action }: { action: Action }) {
  const cls =
    "group flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] border border-line px-2.5 text-[13px] leading-4 text-ink transition-colors hover:border-line-strong hover:bg-raised sm:px-3";
  const inner = (
    <>
      <X className="size-3.5 text-ink-3 sm:hidden" aria-hidden />
      <span className="sr-only sm:not-sr-only">{action.label}</span>
    </>
  );
  return (
    <motion.span whileTap={{ scale: 0.96 }} className="inline-flex">
      {action.href ? (
        <Link href={action.href} className={cls}>
          {inner}
        </Link>
      ) : (
        <button onClick={action.onClick} className={cls}>
          {inner}
        </button>
      )}
    </motion.span>
  );
}

export function QuizTopBar({
  course,
  title,
  segments,
  counter,
  action,
}: {
  course: string;
  title: string;
  segments: SegStatus[];
  counter: string;
  action: Action;
}) {
  const progress = (
    <>
      <div className="flex grow gap-1 md:grow-0" aria-hidden>
        {segments.map((s, i) => (
          <Seg key={i} status={s} className="grow md:w-[28px] md:grow-0" />
        ))}
      </div>
      <div className="shrink-0 font-mono text-[12px] leading-4 text-ink-3 tabular-nums" aria-live="polite">
        <RollingText value={counter} />
      </div>
    </>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-terminal">
      <div className="flex h-11 items-center justify-between gap-3 pr-2 pl-4">
        <div className="flex min-w-0 items-center gap-[14px] lg:w-[420px] lg:shrink-0">
          <Link href="/app" aria-label="Poridhi home" className="shrink-0 transition-opacity hover:opacity-80">
            <Image src="/assets/quiz/logo.png" alt="Poridhi.io" width={96} height={16} priority className="h-4 w-24" />
          </Link>
          <div className="hidden h-5 w-px shrink-0 bg-line xs:block" />
          <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2 text-[13px] leading-4 xs:flex">
            <Link href="/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress" className="hidden whitespace-pre text-ink-3 transition-colors hover:text-ink sm:inline">
              {course}
            </Link>
            <span className="hidden text-[var(--c-ink-4)] sm:inline">/</span>
            <span className="truncate text-ink">{title}</span>
            <span className="shrink-0 rounded-[4px] bg-[var(--c-danger-tint)] px-[6px] py-[2px] font-mono text-[10px] leading-3 tracking-[0.06em] text-danger">QUIZ</span>
          </nav>
        </div>
        <div className="hidden items-center gap-3 md:flex">{progress}</div>
        <div className="flex shrink-0 items-center justify-end gap-2 lg:w-[420px]">
          <ActionButton action={action} />
          <ThemeToggle />
        </div>
      </div>
      <div className="flex items-center gap-3 px-4 pb-2.5 md:hidden">{progress}</div>
    </header>
  );
}
