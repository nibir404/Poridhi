"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "@/components/feedback/Toaster";
import { cn } from "@/lib/cn";
import { IconCheck, IconCopy } from "./icons";

/** Copies text and flips to a "Copied" state for 1.6s. */
export function useCopy(timeout = 1600, toastTitle: string | false = "Copied to clipboard") {
  const [copied, setCopied] = useState(false);
  const toast = useToast();
  const t = useRef<ReturnType<typeof setTimeout>>(null);
  useEffect(() => () => void (t.current && clearTimeout(t.current)), []);
  const copy = useCallback(
    (text: string) => {
      try {
        void navigator.clipboard?.writeText(text);
      } catch {
        /* clipboard may be blocked; still show feedback */
      }
      setCopied(true);
      if (toastTitle) toast.success(toastTitle, { duration: 2000 });
      if (t.current) clearTimeout(t.current);
      t.current = setTimeout(() => setCopied(false), timeout);
    },
    [timeout, toast, toastTitle],
  );
  return { copied, copy };
}

const swap = { initial: { opacity: 0, y: 4 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -4 }, transition: { duration: 0.14 } };

/** Text-only "Copy → Copied" used in code block headers. */
export function CopyText({ text, className }: { text: string; className?: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(text)}
      aria-label={copied ? "Copied" : "Copy code"}
      className={cn("relative inline-flex h-[14px] min-w-[44px] items-center justify-end overflow-hidden font-mono text-[11px] leading-[14px] transition-colors", copied ? "text-success" : "text-ink-3 hover:text-ink", className)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={copied ? "y" : "n"} {...swap} className="inline-flex items-center gap-1">
          {copied && <IconCheck size={11} strokeWidth={2.4} />}
          {copied ? "Copied" : "Copy"}
        </motion.span>
      </AnimatePresence>
    </button>
  );
}

/** Icon-only copy (14px icon) that turns into a green check. */
export function CopyIcon({ text, size = 14, label = "Copy", className }: { text: string; size?: number; label?: string; className?: string }) {
  const { copied, copy } = useCopy();
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.9 }}
      onClick={() => copy(text)}
      aria-label={copied ? "Copied" : label}
      className={cn("relative -m-1.5 inline-flex shrink-0 items-center justify-center rounded-[4px] p-1.5 text-ink-3 transition-colors hover:bg-raised hover:text-ink", className)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={copied ? "y" : "n"} className="inline-flex" initial={{ scale: 0.5, opacity: 0, rotate: copied ? -45 : 0 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} exit={{ scale: 0.5, opacity: 0 }} transition={{ type: "spring", stiffness: 600, damping: 30 }}>
          {copied ? <IconCheck size={size} strokeWidth={2.4} className="text-success" /> : <IconCopy size={size} />}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}

/** Bordered "Copy" button with icon that becomes a green "Copied" pill (Machine details dialog). */
export function CopyPill({ text, initialCopied = false }: { text: string; initialCopied?: boolean }) {
  const { copied, copy } = useCopy(2200);
  const [shown, setShown] = useState(initialCopied);
  useEffect(() => {
    if (!initialCopied) return;
    const t = setTimeout(() => setShown(false), 2400);
    return () => clearTimeout(t);
  }, [initialCopied]);
  const on = copied || shown;
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.96 }}
      onClick={() => copy(text)}
      aria-label={on ? "Copied" : "Copy"}
      className={cn(
        "flex h-8 shrink-0 items-center gap-1.5 rounded-[4px] px-2.5 text-[12px] leading-4 transition-colors",
        on ? "bg-success/12 text-success" : "border border-line text-ink-2 hover:border-line-strong hover:text-ink",
      )}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={on ? "y" : "n"} className="inline-flex items-center gap-1.5" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.14 }}>
          {on ? <IconCheck size={13} strokeWidth={2.2} /> : <IconCopy size={13} />}
          {on ? "Copied" : "Copy"}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  );
}
