"use client";

import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

/** Route-level error screen. A stale deploy (missing JS chunk) reloads once automatically. */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    const chunk = /ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module|Importing a module script failed/i.test(`${error?.name} ${error?.message}`);
    const key = "poridhi-reloaded";
    if (chunk && !sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      window.location.reload();
      return;
    }
    sessionStorage.removeItem(key);
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="flex min-h-dvh items-center justify-center bg-window p-6">
      <div className="flex w-full max-w-[420px] flex-col items-center gap-4 rounded-[2px] border border-line bg-card p-8 text-center">
        <span className="font-mono text-[11px] tracking-[0.1em] text-ink-4 uppercase">Something broke</span>
        <h1 className="text-[22px] leading-7 font-medium text-ink">This page hit an error</h1>
        <p className="text-[14px] leading-[21px] text-ink-3">Try again. If it keeps happening, reload the page or go back home.</p>
        <div className="flex gap-2">
          <button onClick={reset} className="btn-sheen flex h-8 items-center gap-2 rounded-[4px] bg-accent px-3 text-[13px] font-medium text-on-accent hover:bg-accent-hover">
            <RotateCcw className="size-3.5" /> Try again
          </button>
          <Link href="/app" className="flex h-8 items-center rounded-[4px] border border-line bg-card px-3 text-[13px] text-ink-2 hover:bg-raised hover:text-ink">
            Go home
          </Link>
        </div>
      </div>
    </main>
  );
}
