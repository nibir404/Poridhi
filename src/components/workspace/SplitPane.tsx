"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/**
 * Horizontal split for lg+ screens. The left pane width is draggable (pointer) and
 * keyboard adjustable (←/→ 16px, Shift 64px, Home/End). Double-click resets.
 * Below lg both panes fill the width; the caller decides which one is visible.
 */
export function SplitPane({
  left,
  right,
  defaultSize = 500,
  min = 320,
  maxRatio = 0.62,
  expanded = false,
  leftClassName,
  rightClassName,
  className,
  label = "Resize panels",
}: {
  left: React.ReactNode;
  right: React.ReactNode;
  defaultSize?: number;
  min?: number;
  maxRatio?: number;
  /** Left pane takes the full width (e.g. guide "Expand"). */
  expanded?: boolean;
  leftClassName?: string;
  rightClassName?: string;
  className?: string;
  label?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(defaultSize);
  const [dragging, setDragging] = useState(false);

  const clamp = useCallback(
    (v: number) => {
      const w = root.current?.clientWidth ?? 1440;
      return Math.round(Math.min(Math.max(v, min), Math.max(min, w * maxRatio)));
    },
    [min, maxRatio],
  );

  useEffect(() => {
    const onResize = () => setSize((s) => clamp(s));
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [clamp]);

  const onPointerDown = (e: React.PointerEvent) => {
    e.preventDefault();
    const startX = e.clientX;
    const start = size;
    setDragging(true);
    const move = (ev: PointerEvent) => setSize(clamp(start + ev.clientX - startX));
    const up = () => {
      setDragging(false);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 64 : 16;
    if (e.key === "ArrowLeft") setSize((s) => clamp(s - step));
    else if (e.key === "ArrowRight") setSize((s) => clamp(s + step));
    else if (e.key === "Home") setSize(clamp(min));
    else if (e.key === "End") setSize(clamp(99999));
    else if (e.key === "Enter") setSize(clamp(defaultSize));
    else return;
    e.preventDefault();
  };

  return (
    <div ref={root} className={cn("relative flex min-h-0 min-w-0 flex-1", dragging && "cursor-col-resize select-none", className)} style={{ ["--split" as string]: `${size}px` }}>
      <div
        className={cn(
          "relative flex min-h-0 min-w-0 flex-col",
          expanded ? "flex-1" : "flex-1 lg:w-[var(--split)] lg:flex-none lg:shrink-0",
          !dragging && "lg:transition-[width] lg:duration-300 lg:ease-[cubic-bezier(0.22,1,0.36,1)]",
          leftClassName,
        )}
      >
        {left}
        {!expanded && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label={label}
            aria-valuenow={size}
            aria-valuemin={min}
            tabIndex={0}
            onPointerDown={onPointerDown}
            onKeyDown={onKeyDown}
            onDoubleClick={() => setSize(clamp(defaultSize))}
            className="group absolute inset-y-0 -right-[4px] z-30 hidden w-[8px] cursor-col-resize touch-none focus-visible:outline-none lg:block"
          >
            <span className={cn("absolute inset-y-0 left-1/2 w-[2px] -translate-x-1/2 transition-colors duration-150", dragging ? "bg-accent" : "bg-transparent group-hover:bg-accent/60 group-focus-visible:bg-accent")} />
          </div>
        )}
      </div>
      <div className={cn("flex min-h-0 min-w-0 flex-1 flex-col", expanded && "lg:hidden", rightClassName)}>{right}</div>
    </div>
  );
}
