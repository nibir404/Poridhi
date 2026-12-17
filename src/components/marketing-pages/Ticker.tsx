"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

/** Number ticker with custom formatting (decimals, no grouping) — e.g. "1.2M", "2021". */
export function Ticker({ value, decimals = 0, prefix = "", suffix = "", group = false, from = 0, className }: { value: number; decimals?: number; prefix?: string; suffix?: string; group?: boolean; from?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  const [v, setV] = useState(reduce ? value : from);
  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(from, value, { duration: 1.4, ease: [0.22, 1, 0.36, 1], onUpdate: setV });
    return () => c.stop();
  }, [inView, value, from, reduce]);
  const text = group ? v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : v.toFixed(decimals);
  return (
    <span ref={ref} className={`tabular-nums ${className ?? ""}`}>
      {prefix}
      {text}
      {suffix}
    </span>
  );
}
