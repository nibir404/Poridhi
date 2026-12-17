"use client";

import { useCallback, useState } from "react";
import { Toast } from "@/components/profile/primitives";

/**
 * Copies a link (the current page by default) and confirms with a toast.
 * Returns the trigger and the toast element to render.
 */
export function useShareLink(message = "Link copied") {
  const [copied, setCopied] = useState<string | null>(null);
  const close = useCallback(() => setCopied(null), []);

  const share = useCallback(async (path?: string) => {
    const url = path ? new URL(path, window.location.origin).toString() : window.location.href;
    try {
      await navigator.clipboard?.writeText(url);
    } catch {
      /* clipboard blocked — still confirm */
    }
    setCopied(url.replace(/^https?:\/\//, ""));
  }, []);

  const toast = (
    <Toast open={!!copied} onClose={close} duration={3000}>
      {message} <span className="text-ink-3">· {copied}</span>
    </Toast>
  );

  return { share, toast };
}
