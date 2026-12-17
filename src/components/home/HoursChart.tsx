"use client";

import { AnimatePresence, motion, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { hoursChart } from "@/data/progress";

const W = 600;
const H = 190;

/** Sample a path into a monotonic x→y lookup so hover can read values. */
function sample(path: SVGPathElement, n = 240) {
  const len = path.getTotalLength();
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const p = path.getPointAtLength((i / n) * len);
    pts.push([p.x, p.y]);
  }
  return pts;
}
function yAt(pts: [number, number][], x: number) {
  for (let i = 1; i < pts.length; i++) {
    if (pts[i][0] >= x) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      const t = x1 === x0 ? 0 : (x - x0) / (x1 - x0);
      return y0 + (y1 - y0) * t;
    }
  }
  return pts[pts.length - 1]?.[1] ?? 0;
}
const toHours = (y: number) => Math.max(0, (hoursChart.baseline - y) / hoursChart.unitsPerHour);
const fmt = (h: number) => {
  const hh = Math.floor(h);
  const mm = Math.round((h - hh) * 60);
  return mm === 60 ? `${hh + 1}h 0m` : `${hh}h ${mm}m`;
};

export function HoursChart() {
  const id = useId().replace(/:/g, "");
  const wrap = useRef<HTMLDivElement>(null);
  const youRef = useRef<SVGPathElement>(null);
  const groupRef = useRef<SVGPathElement>(null);
  const lookup = useRef<{ you: [number, number][]; group: [number, number][] } | null>(null);
  const inView = useInView(wrap, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    if (youRef.current && groupRef.current) lookup.current = { you: sample(youRef.current), group: sample(groupRef.current) };
  }, []);

  const onMove = (e: React.PointerEvent) => {
    const el = wrap.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    setHover(Math.min(6, Math.max(0, Math.round(x / 100))));
  };

  const hx = hover !== null ? hover * 100 : 0;
  const yYou = hover !== null && lookup.current ? yAt(lookup.current.you, hx) : 0;
  const yGroup = hover !== null && lookup.current ? yAt(lookup.current.group, hx) : 0;
  const pct = (v: number, of: number) => `${(v / of) * 100}%`;

  return (
    <div className="flex flex-col gap-[14px]">
      <div
        ref={wrap}
        className="relative h-[190px] w-full touch-pan-y"
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setHover(null)}
        role="img"
        aria-label="Hands-on hours this week, you versus group average"
      >
        <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block overflow-visible">
          <defs>
            <pattern id={`hatch-${id}`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="6" stroke="var(--c-line-strong)" strokeWidth="1.5" />
            </pattern>
            <clipPath id={`reveal-${id}`}>
              <motion.rect x="0" y="0" height={H} initial={{ width: reduce ? W : 0 }} animate={{ width: inView ? W : reduce ? W : 0 }} transition={{ duration: 1.6, ease: [0.65, 0, 0.35, 1] }} />
            </clipPath>
          </defs>
          {[20, 70, 120, 170].map((y) => (
            <line key={y} x1="0" y1={y} x2={W} y2={y} stroke="var(--c-line)" vectorEffect="non-scaling-stroke" />
          ))}
          <g clipPath={`url(#reveal-${id})`}>
            <motion.path d={hoursChart.area} fill={`url(#hatch-${id})`} initial={{ opacity: 0 }} animate={{ opacity: inView ? 1 : 0 }} transition={{ duration: 0.8, delay: 0.5 }} />
            <path ref={groupRef} d={hoursChart.group} fill="none" stroke="var(--c-ink-4)" strokeWidth="2" strokeDasharray="5 5" vectorEffect="non-scaling-stroke" />
            <path ref={youRef} d={hoursChart.you} fill="none" stroke="var(--c-ink)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
          </g>
        </svg>

        <AnimatePresence>
          {hover !== null && (
            <motion.div className="pointer-events-none absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
              <motion.div className="absolute top-0 bottom-0 w-px bg-line-strong" animate={{ left: pct(hx, W) }} transition={{ type: "spring", stiffness: 500, damping: 40 }} />
              <motion.span className="absolute -mt-[3.5px] -ml-[3.5px] size-[7px] rounded-full border border-[var(--c-ink-4)] bg-window" animate={{ left: pct(hx, W), top: pct(yGroup, H) }} transition={{ type: "spring", stiffness: 500, damping: 40 }} />
              <motion.span className="absolute -mt-1 -ml-1 size-2 rounded-full bg-ink shadow-[0_0_0_3px_rgb(238_238_229/0.15)]" animate={{ left: pct(hx, W), top: pct(yYou, H) }} transition={{ type: "spring", stiffness: 500, damping: 40 }} />
              <motion.div
                className="absolute top-1 w-[132px] rounded-[2px] border border-line bg-raised px-2.5 py-2 shadow-[0_8px_24px_#00000080]"
                animate={{ left: hover > 3 ? `calc(${pct(hx, W)} - 144px)` : `calc(${pct(hx, W)} + 12px)` }}
                transition={{ type: "spring", stiffness: 500, damping: 40 }}
              >
                <div className="mb-1.5 font-mono text-[10px] tracking-[0.06em] text-ink-4">{hoursChart.days[hover]}</div>
                <div className="flex items-center justify-between text-[12px] leading-4">
                  <span className="flex items-center gap-1.5 text-ink-3"><span className="h-0.5 w-2.5 bg-ink" />You</span>
                  <span className="font-mono text-ink">{fmt(toHours(yYou))}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-[12px] leading-4">
                  <span className="flex items-center gap-1.5 text-ink-3"><span className="w-2.5 border-t-2 border-dashed border-ink-4" />Group</span>
                  <span className="font-mono text-ink-2">{fmt(toHours(yGroup))}</span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <div className="flex justify-between">
        {hoursChart.days.map((d, i) => (
          <span key={d} className={`font-mono text-[10px] leading-3 transition-colors ${hover === i ? "text-ink-2" : "text-ink-4"}`}>
            {d}
          </span>
        ))}
      </div>
    </div>
  );
}
