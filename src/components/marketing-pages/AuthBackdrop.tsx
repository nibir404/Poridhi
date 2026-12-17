"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

const RAMP = " .:-=+*#";
const COLS = 160;
const ROWS = 56;

function frame(t: number) {
  let out = "";
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      const v =
        Math.sin(x * 0.045 + t * 0.6) * Math.cos(y * 0.11 - t * 0.4) +
        Math.sin((x + y) * 0.03 + t * 0.3) * 0.6 +
        Math.cos(Math.hypot(x - 110, (y - 10) * 2.4) * 0.06 - t * 0.8) * 0.5;
      const n = Math.max(0, Math.min(RAMP.length - 1, Math.floor(((v + 2.1) / 4.2) * RAMP.length)));
      out += RAMP[n];
    }
    out += "\n";
  }
  return out;
}

const pixels = [
  { l: 192, t: 144, o: 0.5, c: "bg-accent" },
  { l: 200, t: 152, o: 0.25, c: "bg-accent" },
  { l: 1176, t: 216, o: 0.45, c: "bg-accent" },
  { l: 1184, t: 208, o: 0.3, c: "bg-success" },
  { l: 1248, t: 648, o: 0.35, c: "bg-accent" },
  { l: 264, t: 696, o: 0.3, c: "bg-warning" },
  { l: 272, t: 704, o: 0.4, c: "bg-accent" },
  { l: 96, t: 432, o: 0.2, c: "bg-accent" },
  { l: 1336, t: 408, o: 0.25, c: "bg-accent" },
  { l: 720, t: 72, o: 0.2, c: "bg-accent" },
  { l: 648, t: 816, o: 0.25, c: "bg-success" },
];

/** M16 background: animated ASCII field, vignette, accent glow and drifting pixels. */
export function AuthBackdrop({ ascii = true }: { ascii?: boolean }) {
  const pre = useRef<HTMLPreElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    const el = pre.current;
    if (!el || !ascii) return;
    el.textContent = frame(0);
    if (reduce) return;
    let raf = 0;
    let last = 0;
    const start = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (document.hidden || now - last < 110) return;
      last = now;
      el.textContent = frame((now - start) / 1000);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [ascii, reduce]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {ascii && <pre ref={pre} className="absolute inset-0 m-0 overflow-hidden font-mono text-[16px] leading-[18px] whitespace-pre text-accent opacity-[0.09]" />}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_38%_48%_at_50%_50%,var(--color-page)_0%,color-mix(in_oklab,var(--color-page)_90%,transparent)_40%,transparent_100%)] max-sm:bg-[radial-gradient(ellipse_90%_60%_at_50%_50%,var(--color-page)_0%,color-mix(in_oklab,var(--color-page)_90%,transparent)_50%,transparent_100%)]" />
      <div className="absolute top-1/2 left-1/2 h-[540px] w-[600px] max-w-full -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_50%_50%_at_50%_50%,rgb(176_179_252/0.12)_0%,transparent_100%)]" />
      <div className="absolute top-1/2 left-1/2 hidden h-[900px] w-[1440px] -translate-x-1/2 -translate-y-1/2 md:block">
        {pixels.map((p, i) => (
          <motion.span
            key={i}
            className={`absolute size-2 ${p.c}`}
            style={{ left: p.l, top: p.t, opacity: p.o }}
            animate={reduce ? undefined : { y: [0, -10, 0], opacity: [p.o, p.o * 0.4, p.o] }}
            transition={{ duration: 5 + (i % 4), repeat: Infinity, ease: "easeInOut", delay: i * 0.4 }}
          />
        ))}
      </div>
    </div>
  );
}
