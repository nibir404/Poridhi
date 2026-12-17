"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Layers3 } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Floating demo control that lists every designed state of a screen and
 * switches between them through ?state=. Lets reviewers see all states with dummy data.
 */
function Inner({ states }: { states: { value: string; label: string }[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const current = params.get("state") ?? states[0]?.value;
  const [open, setOpen] = useState(false);
  // Hidden for normal visitors. Reviewers can still open it with ?states=1 (states themselves keep working via ?state=).
  if (states.length < 2 || (params.get("states") !== "1" && process.env.NEXT_PUBLIC_SHOW_STATES !== "1")) return null;

  return (
    <div className="fixed right-3 bottom-20 z-[60] flex flex-col items-end gap-2 lg:bottom-5">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            data-lenis-prevent
            className="max-h-[60vh] w-56 overflow-y-auto rounded-[2px] border border-line bg-card p-1 shadow-2xl shadow-[var(--c-shadow)]"
          >
            <div className="px-2 pt-1.5 pb-2 font-mono text-[10px] tracking-[0.1em] text-ink-4 uppercase">Screen states</div>
            {states.map((s) => (
              <button
                key={s.value}
                onClick={() => {
                  const q = new URLSearchParams(params.toString());
                  q.set("state", s.value);
                  router.replace(`${path}?${q.toString()}`, { scroll: false });
                }}
                className={cn("flex h-8 w-full items-center rounded-[4px] px-2 text-left text-[12px] transition-colors", current === s.value ? "bg-pill text-ink" : "text-ink-3 hover:bg-raised hover:text-ink-2")}
              >
                {s.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={() => setOpen((v) => !v)}
        className="flex h-8 items-center gap-2 rounded-[4px] border border-line bg-card px-3 text-[12px] text-ink-2 shadow-lg shadow-[var(--c-shadow)] hover:text-ink"
      >
        <Layers3 className="size-3.5" />
        States · {states.findIndex((s) => s.value === current) + 1}/{states.length}
      </motion.button>
    </div>
  );
}

export function StateSwitcher(props: { states: { value: string; label: string }[] }) {
  return (
    <Suspense fallback={null}>
      <Inner {...props} />
    </Suspense>
  );
}

/** Reads ?state= on the client. Wrap the consumer in <Suspense>. */
export function useScreenState<T extends string>(fallback: T): T {
  const params = useSearchParams();
  return (params.get("state") as T) ?? fallback;
}
