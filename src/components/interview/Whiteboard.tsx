"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { boardEdges, boardNodes, type BoardEdge, type BoardNode, type BoardShape } from "@/data/interview";
import { I } from "./parts";

/* ------------------------------------------------------------------ */
/* Geometry                                                            */
/* ------------------------------------------------------------------ */
const WORLD_W = 780;
const WORLD_H = 420;
type Pt = { x: number; y: number };
type Stroke = { id: string; points: Pt[] };
type Snapshot = { nodes: BoardNode[]; edges: BoardEdge[]; strokes: Stroke[] };
type Tool = "hand" | "select" | "rect" | "diamond" | "circle" | "arrow" | "pen" | "text" | "eraser";

const TONES: Record<BoardNode["tone"], string> = {
  accent: "bg-accent-tint border-accent",
  success: "bg-success-tint border-success",
  warning: "bg-[var(--c-warning-tint)] border-warning",
  neutral: "bg-card border-[var(--c-ink-4)]",
};

function chevron(end: Pt, from: Pt) {
  const a = Math.atan2(end.y - from.y, end.x - from.x);
  const back = 8;
  const side = 5;
  const bx = end.x - Math.cos(a) * back;
  const by = end.y - Math.sin(a) * back;
  const p1 = { x: bx + Math.sin(a) * side, y: by - Math.cos(a) * side };
  const p2 = { x: bx - Math.sin(a) * side, y: by + Math.cos(a) * side };
  return `M${p1.x} ${p1.y} L${end.x} ${end.y} L${p2.x} ${p2.y}`;
}

function edgeGeometry(e: BoardEdge, nodes: BoardNode[]) {
  const s = nodes.find((n) => n.id === e.from);
  const t = nodes.find((n) => n.id === e.to);
  if (!s || !t) return null;
  if (e.kind === "return") {
    const start = { x: s.x + 10, y: s.y + s.h };
    const end = { x: t.x + t.w - 40, y: t.y + t.h };
    const d = `M${start.x} ${start.y} C${start.x - 30} ${start.y + 66} ${end.x + 70} ${end.y + 66} ${end.x} ${end.y}`;
    const head = `M${end.x + 6} ${end.y + 8} L${end.x} ${end.y} L${end.x + 10} ${end.y + 1}`;
    return { d, head, label: e.label ? { x: end.x + 10, y: end.y + 62 } : null, dashed: true };
  }
  const scx = s.x + s.w / 2;
  const tcx = t.x + t.w / 2;
  const forward = tcx >= scx;
  const start = { x: forward ? s.x + s.w : s.x, y: s.y + s.h / 2 + (e.dy ?? 0) };
  const end = { x: forward ? t.x : t.x + t.w, y: t.y + t.h / 2 };
  return { d: `M${start.x} ${start.y} L${end.x} ${end.y}`, head: chevron(end, start), label: null, dashed: false };
}

/* ------------------------------------------------------------------ */
/* Toolbar                                                             */
/* ------------------------------------------------------------------ */
const TOOLS: { key: Tool; label: string; icon: React.ReactNode }[] = [
  { key: "hand", label: "Hand (H)", icon: <path d="M18 11V6a2 2 0 0 0-4 0v5M14 10V4a2 2 0 0 0-4 0v6M10 10.5V6a2 2 0 0 0-4 0v8a8 8 0 0 0 16 0v-3a2 2 0 0 0-4 0" /> },
  { key: "select", label: "Select (V)", icon: <path d="m4 4 7 16 2-7 7-2Z" /> },
  { key: "rect", label: "Box (R)", icon: <rect width="16" height="16" x="4" y="4" rx="2" /> },
  { key: "diamond", label: "Decision (D)", icon: <path d="M12 3 21 12 12 21 3 12Z" /> },
  { key: "circle", label: "Store (O)", icon: <circle cx="12" cy="12" r="8" /> },
  { key: "arrow", label: "Arrow (A)", icon: <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" /> },
  { key: "pen", label: "Pen (P)", icon: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" strokeLinecap="round" /> },
  { key: "text", label: "Text (T)", icon: <path d="M4 7V4h16v3M9 20h6M12 4v16" strokeLinecap="round" /> },
  { key: "eraser", label: "Eraser (E)", icon: <path d="m7 21-4-4L15 5l4 4ZM12 21h9" strokeLinecap="round" /> },
];
const KEYS: Record<string, Tool> = { h: "hand", v: "select", r: "rect", d: "diamond", o: "circle", a: "arrow", p: "pen", t: "text", e: "eraser" };

const PRESETS: { label: string; sub: string; tone: BoardNode["tone"] }[] = [
  { label: "Load balancer", sub: "round robin", tone: "accent" },
  { label: "Service", sub: "stateless", tone: "success" },
  { label: "Queue", sub: "async jobs", tone: "neutral" },
  { label: "Cache", sub: "Redis", tone: "warning" },
  { label: "Database", sub: "Postgres", tone: "warning" },
];

let uid = 0;
const nid = (p: string) => `${p}-${Date.now().toString(36)}-${uid++}`;

/* ------------------------------------------------------------------ */
/* Whiteboard                                                          */
/* ------------------------------------------------------------------ */
export function Whiteboard({ floating, terminalButton = true, onTerminal, dimmed }: { floating?: boolean; terminalButton?: boolean; onTerminal?: () => void; dimmed?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: 1020, h: 812 });
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<Pt>({ x: 0, y: 0 });
  const [tool, setTool] = useState<Tool>("select");
  const [doc, setDoc] = useState<Snapshot>({ nodes: boardNodes, edges: boardEdges, strokes: [] });
  const [past, setPast] = useState<Snapshot[]>([]);
  const [future, setFuture] = useState<Snapshot[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  /** Node currently being dragged — lifts with a shadow, settles with a spring on drop. */
  const [dragId, setDragId] = useState<string | null>(null);
  const [entered, setEntered] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 1200);
    return () => clearTimeout(t);
  }, []);
  const [arrowFrom, setArrowFrom] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Pt[] | null>(null);
  const [library, setLibrary] = useState(false);
  const drag = useRef<{ kind: "node" | "pan" | "pen"; id?: string; start: Pt; origin: Pt; moved: boolean; before: Snapshot } | null>(null);

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fit = Math.min(1, (size.w - 24) / 820, (size.h - 110) / 460);
  const scale = Math.max(0.25, fit * zoom);
  const offset = {
    x: (size.w - WORLD_W * scale) / 2 - 40 * scale + pan.x,
    y: (size.h - WORLD_H * scale) / 2 - 26 * scale + pan.y,
  };

  const commit = useCallback(
    (next: Snapshot, before?: Snapshot) => {
      setPast((p) => [...p.slice(-40), before ?? doc]);
      setFuture([]);
      setDoc(next);
    },
    [doc],
  );
  const undo = useCallback(() => {
    if (!past.length) return;
    setFuture([doc, ...future]);
    setDoc(past[past.length - 1]);
    setPast(past.slice(0, -1));
  }, [doc, past, future]);
  const redo = useCallback(() => {
    if (!future.length) return;
    setPast([...past, doc]);
    setDoc(future[0]);
    setFuture(future.slice(1));
  }, [doc, past, future]);

  const removeNode = useCallback(
    (id: string) => {
      commit({ ...doc, nodes: doc.nodes.filter((n) => n.id !== id), edges: doc.edges.filter((e) => e.from !== id && e.to !== id) });
      setSelected(null);
    },
    [commit, doc],
  );

  // Keyboard shortcuts (ignored while typing)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, [contenteditable=true]")) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.key === "Delete" || e.key === "Backspace") && selected) {
        e.preventDefault();
        removeNode(selected);
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = KEYS[e.key.toLowerCase()];
      if (t) setTool(t);
      if (e.key === "Escape") {
        setSelected(null);
        setArrowFrom(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [redo, undo, removeNode, selected]);

  // Ctrl/⌘ + wheel zoom, plain wheel pans
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.ctrlKey || e.metaKey) setZoom((z) => Math.min(2.5, Math.max(0.4, z * (e.deltaY > 0 ? 0.92 : 1.08))));
      else setPan((p) => ({ x: p.x - e.deltaX, y: p.y - e.deltaY }));
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  const toWorld = (clientX: number, clientY: number): Pt => {
    const r = wrap.current!.getBoundingClientRect();
    return { x: (clientX - r.left - offset.x) / scale, y: (clientY - r.top - offset.y) / scale };
  };

  const addNode = (shape: BoardShape, at: Pt, preset?: (typeof PRESETS)[number]) => {
    const w = shape === "text" ? 120 : shape === "circle" ? 96 : 150;
    const h = shape === "text" ? 28 : shape === "circle" ? 96 : 64;
    const node: BoardNode = {
      id: nid("n"),
      x: Math.round(at.x - w / 2),
      y: Math.round(at.y - h / 2),
      w,
      h,
      shape,
      tone: preset?.tone ?? "neutral",
      label: preset?.label ?? (shape === "text" ? "Label" : shape === "diamond" ? "Decision" : shape === "circle" ? "Store" : "New box"),
      sub: preset?.sub,
    };
    commit({ ...doc, nodes: [...doc.nodes, node] });
    setSelected(node.id);
    setTool("select");
    if (!preset) setEditing(node.id);
  };

  /* ------------------------------ pointer ------------------------------ */
  const onBgDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.button !== 1) return;
    const w = toWorld(e.clientX, e.clientY);
    setLibrary(false);
    if (["rect", "diamond", "circle", "text"].includes(tool)) {
      addNode(tool as BoardShape, w);
      return;
    }
    setSelected(null);
    setEditing(null);
    setArrowFrom(null);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    if (tool === "pen") {
      drag.current = { kind: "pen", start: w, origin: w, moved: false, before: doc };
      setDraft([w]);
      return;
    }
    drag.current = { kind: "pan", start: { x: e.clientX, y: e.clientY }, origin: pan, moved: false, before: doc };
  };

  const onNodeDown = (e: React.PointerEvent, n: BoardNode) => {
    e.stopPropagation();
    if (tool === "eraser") return removeNode(n.id);
    if (tool === "arrow") {
      if (!arrowFrom) setArrowFrom(n.id);
      else if (arrowFrom !== n.id) {
        commit({ ...doc, edges: [...doc.edges, { from: arrowFrom, to: n.id }] });
        setArrowFrom(null);
      }
      return;
    }
    if (tool === "hand") return onBgDown(e);
    setSelected(n.id);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    drag.current = { kind: "node", id: n.id, start: { x: e.clientX, y: e.clientY }, origin: { x: n.x, y: n.y }, moved: false, before: doc };
    setDragId(n.id);
  };

  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    if (d.kind === "pen") {
      const w = toWorld(e.clientX, e.clientY);
      setDraft((p) => (p ? [...p, w] : p));
      return;
    }
    const dx = e.clientX - d.start.x;
    const dy = e.clientY - d.start.y;
    if (Math.abs(dx) + Math.abs(dy) > 2) d.moved = true;
    if (d.kind === "pan") setPan({ x: d.origin.x + dx, y: d.origin.y + dy });
    else if (d.id) {
      const x = Math.round(d.origin.x + dx / scale);
      const y = Math.round(d.origin.y + dy / scale);
      setDoc((cur) => ({ ...cur, nodes: cur.nodes.map((n) => (n.id === d.id ? { ...n, x, y } : n)) }));
    }
  };

  const onUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    if (d.kind === "pen" && draft && draft.length > 2) {
      commit({ ...doc, strokes: [...doc.strokes, { id: nid("s"), points: draft }] }, d.before);
    }
    if (d.kind === "pen") setDraft(null);
    if (d.kind === "node") setDragId(null);
    if (d.kind === "node" && d.moved) {
      /* Snap to the half-grid (11px) so boxes line up; the spring settle is the feedback. */
      const snap = (v: number) => Math.round(v / 11) * 11;
      setDoc((cur) => ({ ...cur, nodes: cur.nodes.map((n) => (n.id === d.id ? { ...n, x: snap(n.x), y: snap(n.y) } : n)) }));
      setPast((p) => [...p.slice(-40), d.before]);
      setFuture([]);
    }
  };

  const updateLabel = (id: string, label: string) => {
    commit({ ...doc, nodes: doc.nodes.map((n) => (n.id === id ? { ...n, label: label.trim() || n.label } : n)) });
    setEditing(null);
  };

  const cursor = tool === "hand" ? "cursor-grab active:cursor-grabbing" : tool === "select" ? "cursor-default" : tool === "eraser" ? "cursor-not-allowed" : "cursor-crosshair";

  return (
    <div
      ref={wrap}
      data-lenis-prevent
      className={cn("relative min-h-0 grow basis-0 touch-none overflow-hidden bg-[var(--c-page)] select-none", cursor)}
      style={{ backgroundImage: "radial-gradient(circle, rgba(238,238,229,0.08) 1px, transparent 1.5px)", backgroundSize: "22px 22px" }}
      onPointerDown={onBgDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {/* World */}
      <div className="absolute top-0 left-0 origin-top-left will-change-transform" style={{ width: WORLD_W, height: WORLD_H, transform: `translate(${offset.x}px, ${offset.y}px) scale(${scale})` }}>
      <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: dimmed ? 0.35 : 1 }} transition={{ duration: 0.4 }}>
        <svg width={WORLD_W} height={WORLD_H} className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden>
          {doc.edges.map((e, i) => {
            const g = edgeGeometry(e, doc.nodes);
            if (!g) return null;
            const stroke = g.dashed ? "var(--c-success)" : "var(--c-ink-3)";
            return (
              <g key={`${e.from}-${e.to}-${i}`}>
                <motion.path
                  d={g.d}
                  stroke={stroke}
                  strokeWidth={1.5}
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={g.dashed ? "4 4" : undefined}
                  initial={g.dashed ? { opacity: 0 } : { pathLength: 0 }}
                  animate={g.dashed ? { opacity: 1, strokeDashoffset: [0, -16] } : { pathLength: 1 }}
                  transition={g.dashed ? { opacity: { delay: 0.6 }, strokeDashoffset: { duration: 1.2, repeat: Infinity, ease: "linear" } } : { duration: 0.6, delay: 0.15 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                />
                <motion.path d={g.head} stroke={stroke} strokeWidth={1.5} strokeLinecap="round" fill="none" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 + i * 0.12 }} />
              </g>
            );
          })}
          {doc.strokes.map((s) => (
            <polyline key={s.id} points={s.points.map((p) => `${p.x},${p.y}`).join(" ")} stroke="var(--c-ink-2)" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          ))}
          {draft && <polyline points={draft.map((p) => `${p.x},${p.y}`).join(" ")} stroke="var(--c-accent)" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
        </svg>

        {/* Erasable strokes hit-area */}
        {tool === "eraser" &&
          doc.strokes.map((s) => (
            <svg key={`hit-${s.id}`} width={WORLD_W} height={WORLD_H} className="pointer-events-none absolute inset-0 overflow-visible">
              <polyline
                points={s.points.map((p) => `${p.x},${p.y}`).join(" ")}
                stroke="transparent"
                strokeWidth={14}
                fill="none"
                className="pointer-events-auto cursor-not-allowed"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  commit({ ...doc, strokes: doc.strokes.filter((x) => x.id !== s.id) });
                }}
              />
            </svg>
          ))}

        {/* Edge labels */}
        {doc.edges.map((e, i) => {
          const g = edgeGeometry(e, doc.nodes);
          if (!g?.label) return null;
          return (
            <motion.span
              key={`label-${i}`}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="pointer-events-none absolute font-mono text-[12px] leading-4 whitespace-pre text-success"
              style={{ left: g.label.x, top: g.label.y }}
            >
              {e.label}
            </motion.span>
          );
        })}

        {/* Nodes */}
        {doc.nodes.map((n, i) => {
          const isSel = selected === n.id;
          const isFrom = arrowFrom === n.id;
          const shape = n.shape ?? "rect";
          return (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: dragId === n.id ? 1.03 : 1, boxShadow: dragId === n.id ? "0 14px 32px rgba(0,0,0,0.45)" : "0 0 0 rgba(0,0,0,0)" }}
              transition={{ delay: i < boardNodes.length && !entered ? 0.05 + i * 0.08 : 0, type: "spring", stiffness: 420, damping: dragId === n.id ? 30 : 18 }}
              onPointerDown={(e) => onNodeDown(e, n)}
              onDoubleClick={(e) => {
                e.stopPropagation();
                setEditing(n.id);
              }}
              className={cn(
                "group absolute flex flex-col items-center justify-center gap-[3px] text-center transition-shadow",
                shape === "text" ? "rounded-[2px]" : shape === "circle" ? "rounded-full border-[1.5px] border-solid" : shape === "diamond" ? "" : "rounded-[2px] border-[1.5px] border-solid",
                shape !== "text" && shape !== "diamond" && TONES[n.tone],
                tool === "select" && "cursor-move",
                tool === "arrow" && "cursor-pointer hover:ring-2 hover:ring-accent/40",
                tool === "eraser" && "hover:opacity-50",
                isSel && "ring-2 ring-accent/70 ring-offset-2 ring-offset-[var(--c-page)]",
                isFrom && "ring-2 ring-success ring-offset-2 ring-offset-[var(--c-page)]",
              )}
              style={{ left: n.x, top: n.y, width: n.w, height: n.h }}
            >
              {shape === "diamond" && (
                <svg viewBox={`0 0 ${n.w} ${n.h}`} className="absolute inset-0 size-full overflow-visible" aria-hidden>
                  <path d={`M${n.w / 2} 1 L${n.w - 1} ${n.h / 2} L${n.w / 2} ${n.h - 1} L1 ${n.h / 2} Z`} fill="var(--c-card)" stroke="var(--c-ink-4)" strokeWidth={1.5} />
                </svg>
              )}
              {editing === n.id ? (
                <input
                  autoFocus
                  defaultValue={n.label}
                  onPointerDown={(e) => e.stopPropagation()}
                  onBlur={(e) => updateLabel(n.id, e.currentTarget.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") updateLabel(n.id, e.currentTarget.value);
                    if (e.key === "Escape") setEditing(null);
                  }}
                  className="relative w-[90%] bg-transparent text-center text-[13px] leading-4 text-ink outline-none"
                />
              ) : (
                <span className={cn("relative text-[13px] leading-4 text-ink", shape === "text" && "text-ink-2")}>{n.label}</span>
              )}
              {n.sub && <span className={cn("relative text-[11px] leading-[14px] text-ink-3", n.mono && "font-mono")}>{n.sub}</span>}
              {isSel && shape !== "text" && (
                <>
                  {["-top-[5px] -left-[5px]", "-top-[5px] -right-[5px]", "-bottom-[5px] -left-[5px]", "-bottom-[5px] -right-[5px]"].map((p) => (
                    <span key={p} className={cn("absolute size-2 rounded-[1px] border border-accent bg-window", p)} />
                  ))}
                </>
              )}
            </motion.div>
          );
        })}
      </motion.div>
      </div>

      {/* Toolbar */}
      <div
        className="absolute top-[14px] left-1/2 flex h-10 w-[380px] max-w-[calc(100%-24px)] -translate-x-1/2 items-center justify-around overflow-x-auto rounded-[2px] border border-line bg-card px-2 no-scrollbar"
        onPointerDown={(e) => e.stopPropagation()}
        role="toolbar"
        aria-label="Whiteboard tools"
      >
        {TOOLS.map((t) => {
          const on = tool === t.key;
          return (
            <button
              key={t.key}
              title={t.label}
              aria-label={t.label}
              aria-pressed={on}
              onClick={() => {
                setTool(t.key);
                setArrowFrom(null);
              }}
              className="relative flex size-7 shrink-0 items-center justify-center rounded-[2px] transition-colors hover:bg-raised"
            >
              {on && <motion.span layoutId="wb-tool" className="absolute inset-0 rounded-[2px] bg-on-accent" transition={{ type: "spring", stiffness: 500, damping: 36 }} />}
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke={on ? "var(--c-accent)" : "var(--c-ink-2)"} strokeWidth="2" className="relative">
                {t.icon}
              </svg>
            </button>
          );
        })}
      </div>

      {/* Tool hint */}
      <AnimatePresence>
        {(tool === "arrow" || tool === "pen" || ["rect", "diamond", "circle", "text"].includes(tool)) && (
          <motion.div
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="pointer-events-none absolute top-[62px] left-1/2 -translate-x-1/2 rounded-[2px] bg-raised px-2 py-1 font-mono text-[11px] whitespace-nowrap text-ink-3"
          >
            {tool === "arrow" ? (arrowFrom ? "Now click the box it points to" : "Click the box the arrow starts from") : tool === "pen" ? "Drag to draw" : "Click anywhere to place it"}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shapes library */}
      {!floating && (
        <div className="absolute top-[14px] right-[14px] hidden md:block" onPointerDown={(e) => e.stopPropagation()}>
          <button
            onClick={() => setLibrary((v) => !v)}
            aria-expanded={library}
            className="flex h-8 items-center gap-[6px] rounded-[4px] border border-line bg-card px-3 text-[12px] leading-4 text-ink transition-colors hover:border-line-strong hover:bg-raised"
          >
            <I.Book />
            Shapes
          </button>
          <AnimatePresence>
            {library && (
              <motion.div
                initial={{ opacity: 0, y: -6, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: 0.16 }}
                className="absolute right-0 mt-1.5 w-52 rounded-[2px] border border-line bg-card p-1 shadow-2xl shadow-black/60"
              >
                <div className="px-2 pt-1.5 pb-2 font-mono text-[10px] tracking-[0.1em] text-ink-4 uppercase">Common parts</div>
                {PRESETS.map((p) => (
                  <button
                    key={p.label}
                    onClick={() => {
                      addNode("rect", { x: WORLD_W / 2 + (Math.random() - 0.5) * 120, y: WORLD_H - 40 }, p);
                      setLibrary(false);
                    }}
                    className="flex h-9 w-full items-center gap-2 rounded-[2px] px-2 text-left text-[12px] text-ink-2 hover:bg-raised hover:text-ink"
                  >
                    <span className={cn("size-3 rounded-[2px] border-[1.5px]", TONES[p.tone])} />
                    <span className="grow">{p.label}</span>
                    <span className="text-[11px] text-ink-4">{p.sub}</span>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Zoom + history */}
      <div className="absolute bottom-[14px] left-[14px] flex h-8 items-center gap-[10px] rounded-[2px] border border-line bg-card px-[10px]" onPointerDown={(e) => e.stopPropagation()}>
        <button aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.4, +(z - 0.1).toFixed(2)))} className="text-[13px] leading-4 text-ink-2 hover:text-ink">
          −
        </button>
        <button aria-label="Reset zoom" onClick={() => (setZoom(1), setPan({ x: 0, y: 0 }))} className="w-9 font-mono text-[11px] leading-[14px] text-ink-2 tabular-nums hover:text-ink">
          {Math.round(zoom * 100)}%
        </button>
        <button aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.1).toFixed(2)))} className="text-[13px] leading-4 text-ink-2 hover:text-ink">
          +
        </button>
        <span className="h-[14px] w-px shrink-0 bg-line" />
        <button aria-label="Undo" disabled={!past.length} onClick={undo} className="text-[12px] leading-4 text-ink-2 hover:text-ink disabled:opacity-40">
          ↶
        </button>
        <button aria-label="Redo" disabled={!future.length} onClick={redo} className="text-[12px] leading-4 text-ink-2 hover:text-ink disabled:opacity-40">
          ↷
        </button>
      </div>

      {/* Open terminal */}
      {terminalButton && (
        <button
          onPointerDown={(e) => e.stopPropagation()}
          onClick={onTerminal}
          className="absolute right-[14px] bottom-[14px] flex h-8 items-center gap-2 rounded-[4px] border border-line bg-card px-3 transition-colors hover:border-line-strong hover:bg-raised"
        >
          <I.Terminal />
          <span className="text-[12px] leading-4 text-ink">Terminal</span>
          <span className="hidden font-mono text-[10px] leading-3 text-ink-3 sm:inline">⌃`</span>
        </button>
      )}
    </div>
  );
}
