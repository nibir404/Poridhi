"use client";

import { animate, motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from "framer-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

const MIN = 0.4;
const MAX = 2;
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));
const SPRING = { type: "spring" as const, stiffness: 260, damping: 32 };

export type PanZoomApi = {
  x: MotionValue<number>;
  y: MotionValue<number>;
  s: MotionValue<number>;
  percent: number;
  viewportRef: React.RefObject<HTMLDivElement | null>;
  zoomBy: (factor: number) => void;
  reset: () => void;
  panBy: (dx: number, dy: number) => void;
};

/**
 * Pan/zoom state for the roadmap canvas. Controls live in the top bar, the
 * viewport lives in the canvas, so the state is a hook both can share.
 */
export function usePanZoom(world: { w: number; h: number }, opts: { bottomInset?: number; rightInset?: number } = {}): PanZoomApi {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const s = useMotionValue(1);
  const [percent, setPercent] = useState(100);
  useMotionValueEvent(s, "change", (v) => setPercent(Math.round(v * 100)));
  const { bottomInset = 96, rightInset = 0 } = opts;

  const home = useCallback(() => {
    const el = viewportRef.current;
    if (!el) return { x: 0, y: 0, s: 1 };
    const vw = el.clientWidth - rightInset;
    const vh = el.clientHeight - bottomInset;
    const sc = clamp(Math.min(1, (vw - 48) / world.w, (vh - 48) / world.h));
    return { s: sc, x: (vw - world.w * sc) / 2, y: Math.max(24, (vh - world.h * sc) / 2) };
  }, [world.w, world.h, bottomInset, rightInset]);

  const reset = useCallback(() => {
    const h = home();
    animate(x, h.x, SPRING);
    animate(y, h.y, SPRING);
    animate(s, h.s, SPRING);
  }, [home, x, y, s]);

  // Initial placement + re-center on resize / inset change.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const h = home();
    x.set(h.x);
    y.set(h.y);
    s.set(h.s);
    const ro = new ResizeObserver(() => reset());
    ro.observe(el);
    return () => ro.disconnect();
  }, [home, reset, x, y, s]);

  const zoomAt = useCallback(
    (next: number, cx: number, cy: number, instant = false) => {
      const cur = s.get();
      const ns = clamp(next);
      const wx = (cx - x.get()) / cur;
      const wy = (cy - y.get()) / cur;
      const nx = cx - wx * ns;
      const ny = cy - wy * ns;
      if (instant) {
        s.set(ns);
        x.set(nx);
        y.set(ny);
      } else {
        animate(s, ns, SPRING);
        animate(x, nx, SPRING);
        animate(y, ny, SPRING);
      }
    },
    [s, x, y],
  );

  const zoomBy = useCallback(
    (factor: number) => {
      const el = viewportRef.current;
      if (!el) return;
      zoomAt(s.get() * factor, el.clientWidth / 2, el.clientHeight / 2);
    },
    [zoomAt, s],
  );

  const panBy = useCallback((dx: number, dy: number) => {
    animate(x, x.get() + dx, SPRING);
    animate(y, y.get() + dy, SPRING);
  }, [x, y]);

  // Wheel: ctrl/cmd + wheel (and trackpad pinch) zooms, plain wheel pans.
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) {
        zoomAt(s.get() * Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top, true);
      } else {
        x.set(x.get() - e.deltaX);
        y.set(y.get() - e.deltaY);
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [zoomAt, s, x, y]);

  return { x, y, s, percent, viewportRef, zoomBy, reset, panBy };
}

/** The draggable, dot-grid viewport. Children are positioned in world space. */
export function PanZoomViewport({ api, world, children, overlay, className }: { api: PanZoomApi; world: { w: number; h: number }; children: React.ReactNode; overlay?: React.ReactNode; className?: string }) {
  const { x, y, s, viewportRef } = api;
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; scale: number } | null>(null);
  const [grabbing, setGrabbing] = useState(false);
  const bgSize = useTransform(s, (v) => `${24 * v}px ${24 * v}px`);
  const bgPos = useTransform([x, y], ([a, b]) => `${a}px ${b}px`);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button, a, [data-no-pan]")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    setGrabbing(true);
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale: s.get() };
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const next = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, next);
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      const r = e.currentTarget.getBoundingClientRect();
      const cx = (a.x + b.x) / 2 - r.left;
      const cy = (a.y + b.y) / 2 - r.top;
      const cur = s.get();
      const ns = clamp(pinch.current.scale * (dist / pinch.current.dist));
      const wx = (cx - x.get()) / cur;
      const wy = (cy - y.get()) / cur;
      s.set(ns);
      x.set(cx - wx * ns);
      y.set(cy - wy * ns);
      return;
    }
    x.set(x.get() + next.x - prev.x);
    y.set(y.get() + next.y - prev.y);
  };

  const end = (e: React.PointerEvent<HTMLDivElement>) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
    if (pointers.current.size === 0) setGrabbing(false);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "+" || e.key === "=") api.zoomBy(1.1);
    else if (e.key === "-") api.zoomBy(1 / 1.1);
    else if (e.key === "0") api.reset();
    else if (e.key === "ArrowLeft") api.panBy(60, 0);
    else if (e.key === "ArrowRight") api.panBy(-60, 0);
    else if (e.key === "ArrowUp") api.panBy(0, 60);
    else if (e.key === "ArrowDown") api.panBy(0, -60);
  };

  return (
    <div className={cn("relative min-h-0 flex-1 overflow-hidden", className)}>
      <motion.div
        ref={viewportRef}
        role="application"
        aria-label="Roadmap canvas. Drag to pan, Ctrl plus scroll to zoom, plus and minus keys to zoom."
        tabIndex={0}
        data-lenis-prevent
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={end}
        onPointerCancel={end}
        onKeyDown={onKeyDown}
        onDoubleClick={(e) => {
          if ((e.target as HTMLElement).closest("button, a, [data-no-pan]")) return;
          api.reset();
        }}
        className={cn("absolute inset-0 touch-none select-none focus-visible:outline-none", grabbing ? "cursor-grabbing" : "cursor-grab")}
        style={{
          backgroundImage: "radial-gradient(circle, color-mix(in oklab, var(--color-ink) 9%, transparent) 1px, transparent 1.5px)",
          backgroundSize: bgSize,
          backgroundPosition: bgPos,
        }}
      >
        <motion.div className="absolute top-0 left-0 origin-top-left will-change-transform" style={{ x, y, scale: s, width: world.w, height: world.h }}>
          {children}
        </motion.div>
      </motion.div>
      {overlay}
    </div>
  );
}

export function ZoomControls({ api }: { api: PanZoomApi }) {
  return (
    <div className="flex h-8 items-center rounded-[4px] border border-line bg-card">
      <button type="button" aria-label="Zoom out" onClick={() => api.zoomBy(1 / 1.2)} className="flex h-full w-10 items-center justify-center text-ink-3 transition-colors hover:text-ink">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3M8 11h6" />
        </svg>
      </button>
      <button type="button" aria-label="Reset zoom" onClick={api.reset} className="w-16 text-center font-mono text-[13px] leading-4 text-ink tabular-nums transition-colors hover:text-accent">
        {api.percent}%
      </button>
      <button type="button" aria-label="Zoom in" onClick={() => api.zoomBy(1.2)} className="flex h-full w-10 items-center justify-center text-ink-3 transition-colors hover:text-ink">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3M11 8v6M8 11h6" />
        </svg>
      </button>
    </div>
  );
}
