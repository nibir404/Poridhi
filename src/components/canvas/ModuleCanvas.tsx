"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { type CanvasState, canvasStates, certificate, getGroup, getMilestones, getModule, getModuleItems, moduleItems, type CanvasStateKey, type ContentItem } from "@/data/labgroups";
import { cn } from "@/lib/cn";
import { CanvasShell, NextUpBar, RailNumber, SidebarGroupRow, SidebarHeader } from "./CanvasShell";
import { DrawCheck, ItemIcon } from "./icons";
import { PanZoomViewport, usePanZoom } from "./PanZoom";
import { GroupCompleteDialog, ModuleCard, PreviewDrawer, RoadmapNode } from "./RoadmapParts";

const EASE = [0.22, 1, 0.36, 1] as const;

/* World geometry, measured from the Paper artboard (canvas origin at the card's left edge). */
const ROW = 48;
const GAP = 10;
const LIST_X = 380; // rail x
const NODE_X = 410; // nodes start
const NODE_W = 510;
const CARD_W = 320;
/** Canvas size for a module with `count` roadmap items. */
const worldFor = (count: number) => ({ w: NODE_X + NODE_W, h: count * ROW + (count - 1) * GAP });
const rowCenter = (i: number) => ROW / 2 + i * (ROW + GAP);

function Connectors({ activeIndex, hoverIndex, count }: { activeIndex: number; hoverIndex: number | null; count: number }) {
  const WORLD = worldFor(count);
  const CONNECT_Y = WORLD.h / 2;
  const first = rowCenter(0);
  const last = rowCenter(count - 1);
  const draw = (delay: number) => ({ initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 0.6, ease: EASE, delay } });
  return (
    <svg width={WORLD.w} height={WORLD.h} className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden>
      <motion.path d={`M${CARD_W} ${CONNECT_Y}H${LIST_X}`} stroke="currentColor" className="text-ink-4/60" strokeWidth="1.5" fill="none" {...draw(0.1)} />
      <motion.path d={`M${LIST_X} ${first}V${last}`} stroke="currentColor" className="text-ink-4/60" strokeWidth="1.5" fill="none" {...draw(0.3)} />
      {hoverIndex !== null && (
        <motion.circle key={hoverIndex} cx={LIST_X} cy={rowCenter(hoverIndex)} r={3} className={hoverIndex === activeIndex ? "fill-accent" : "fill-ink-2"} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: "spring", stiffness: 600, damping: 24 }} />
      )}
      {Array.from({ length: count }).map((_, i) => (
        <motion.path
          key={i}
          d={`M${LIST_X} ${rowCenter(i)}H${NODE_X}`}
          stroke="currentColor"
          className={cn("transition-[color,stroke-width] duration-200", i === activeIndex ? "text-accent" : i === hoverIndex ? "text-ink-2" : "text-ink-4/60")}
          strokeWidth={i === hoverIndex ? 2 : 1.5}
          fill="none"
          {...draw(0.5 + i * 0.04)}
        />
      ))}
    </svg>
  );
}

export function ModuleCanvas({ groupSlug, moduleSlug }: { groupSlug: string; moduleSlug: string }) {
  const raw = useScreenState<CanvasStateKey>("in-progress");
  const group = getGroup(groupSlug);
  const mod = getModule(moduleSlug);
  const items = getModuleItems(mod.slug);
  const isTest = mod.slug === "test-labs";
  // The test module has no sample progress: it always starts fresh at its first lab.
  const stateKey: CanvasStateKey = isTest ? "not-started" : raw in canvasStates ? raw : "in-progress";
  const base0 = canvasStates[stateKey];
  const st: CanvasState = isTest
    ? {
        ...base0,
        groupPercent: 0,
        count: `0/${items.length}`,
        card: { ...base0.card, status: "NOT STARTED", percent: 0, note: `0 of ${items.length} labs done · 240h machine time left` },
        nodes: items.map((it, i) =>
          i === 0
            ? { tone: "active" as const, badge: "Start here", badgeTone: "accent" as const, side: "current" as const }
            : { tone: "open" as const, badge: it.meta.replace(/^Lab · /, ""), badgeTone: "plain" as const },
        ),
        next: { label: "NEXT UP", labelTone: "muted" as const, title: `${items[0].title} · ${items[0].meta.replace(/^Lab · /, "")}`, secondary: "Lab details", primary: "Start lab" },
        otherCounts: base0.otherCounts,
        preview: undefined,
        dialog: undefined,
      }
    : base0;
  const size = worldFor(items.length);
  const connectY = size.h / 2;
  const groupMilestones = getMilestones(group.slug);
  const milestone = groupMilestones.find((m) => m.modules.some((x) => x.slug === mod.slug)) ?? groupMilestones[0];

  const [preview, setPreview] = useState<{ open: boolean; item?: ContentItem }>({ open: !!st.preview });
  const [dialog, setDialog] = useState(!!st.dialog);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  useEffect(() => {
    setPreview({ open: !!st.preview });
    setDialog(!!st.dialog);
  }, [st.preview, st.dialog]);

  const api = usePanZoom(size, { bottomInset: st.next ? 96 : 0, rightInset: preview.open ? 300 : 0 });
  const activeIndex = st.nodes.findIndex((n) => n.side === "current");
  const base = `/app/lab-groups/${group.slug}/${mod.slug}`;
  const groupHref = `/app/lab-groups/${group.slug}`;
  const title = mod.slug === "linux-for-devops" ? "Linux For DevOps" : mod.name;
  const summary = mod.slug === "test-labs" ? `${items.length} labs` : "10 items · 4 labs · 2 quizzes · 2 AI exams";
  const cardLabel = isTest ? "Module 1 of 1" : `Module ${mod.number} of 25`;
  const open = (item: ContentItem) => setPreview({ open: true, item });

  const others = milestone.modules.filter((m) => m.slug !== mod.slug).slice(0, 3);
  const sidebar = (
    <div>
      <SidebarHeader percent={st.groupPercent} />
      <div className="flex flex-col border-b border-line pt-2 pb-3">
        <SidebarGroupRow num={String(mod.number).padStart(2, "0")} label={title} count={st.count} active />
        {items.map((it, i) => {
          const n = st.nodes[i];
          const current = n.side === "current";
          const dim = n.tone === "locked" || (stateKey === "no-plan" && i > 5);
          return (
            <button
              key={it.id}
              type="button"
              onClick={() => n.tone !== "locked" && open(it)}
              className={cn("group flex items-center gap-2.5 py-[7px] pr-5 pl-[30px] text-left transition-colors", current ? "bg-raised" : "hover:bg-card/70")}
            >
              <ItemIcon type={it.type} size={14} className={dim ? "text-ink-4" : "text-ink-2"} />
              <span className={cn("min-w-0 grow basis-0 truncate text-[13px] leading-4", current ? "font-medium text-ink" : dim ? "text-ink-3" : "text-ink-2 group-hover:text-ink")}>{it.short}</span>
              {n.side === "done" && <DrawCheck delay={0.2 + i * 0.05} />}
              {current && <motion.span layoutId="side-dot" className="size-1.5 shrink-0 rounded-full bg-accent" />}
            </button>
          );
        })}
      </div>
      <div className="flex flex-col py-2">
        {others.map((m, i) => (
          <SidebarGroupRow key={m.slug} num={String(m.number).padStart(2, "0")} label={m.name} count={st.otherCounts[i]} href={`/app/lab-groups/${group.slug}/${m.slug}?state=in-progress`} />
        ))}
        <Link href={`${groupHref}?state=canvas`} className="px-5 py-2.5 text-[13px] leading-4 text-accent transition-colors hover:text-accent-hover">
          Milestone {milestone.number} · {milestone.modules.length} modules
        </Link>
      </div>
    </div>
  );

  const rail = (
    <div className="flex flex-col items-center gap-1.5">
      {milestone.modules.map((m) => (
        <RailNumber key={m.slug} label={String(m.number).padStart(2, "0")} active={m.slug === mod.slug} href={`/app/lab-groups/${group.slug}/${m.slug}?state=collapsed`} />
      ))}
    </div>
  );

  const NEXT_SECONDARY: Record<string, string> = {
    "Lab details": isTest ? `/app/labs/${items[0].labSlug}` : "/app/labs/managing-sudo-access",
    "Read lab 01": "/app/labs/introduction-to-jq",
    "End session": "/lab/managing-sudo-access?state=end-session",
    "Get a hint": "/lab/managing-sudo-access?state=terminal",
    "See feedback": "/exam/users-and-groups?state=review",
  };
  const NEXT_PRIMARY: Record<string, string> = {
    "Start lab": mod.slug === "test-labs" ? `/lab/${items[0].labSlug}?state=ready` : "/lab/managing-sudo-access?state=ready",
    "Resume lab": "/lab/managing-sudo-access?state=terminal",
    "Retry lab": "/lab/managing-sudo-access?state=terminal",
    "Start exam": "/exam/users-and-groups",
    "Open Docker": `/app/lab-groups/${group.slug}/docker?state=not-started`,
    "View certificate": `/verify?id=${certificate.id}`,
    "See plan": "/pricing",
  };
  const nextProps = st.next
    ? {
        ...st.next,
        secondaryHref: NEXT_SECONDARY[st.next.secondary],
        primaryHref: NEXT_PRIMARY[st.next.primary],
        onSecondary: st.next.secondary === "What's covered" ? () => open(items[stateKey === "final-ready" ? 8 : 4] ?? items[items.length - 1]) : undefined,
      }
    : undefined;

  const world = (
    <div className="relative" style={{ width: size.w, height: size.h }}>
      <Connectors activeIndex={activeIndex} hoverIndex={hoverIndex} count={items.length} />
      <div className="absolute left-0" style={{ top: connectY, width: CARD_W, transform: "translateY(-50%)" }}>
        <ModuleCard state={st} label={cardLabel} title={title} summary={summary} />
      </div>
      <div className="absolute top-0 flex flex-col" style={{ left: NODE_X, width: NODE_W, gap: GAP }}>
        {items.map((it, i) => (
          <RoadmapNode key={it.id + stateKey} item={it} node={st.nodes[i]} index={i} onOpen={open} onHover={setHoverIndex} />
        ))}
      </div>
    </div>
  );

  const mobile = (
    <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
      <ModuleCard state={st} label={cardLabel} title={title} summary={summary} />
      <div className="relative flex flex-col gap-2.5 pl-6">
        <motion.span
          aria-hidden
          className="absolute top-6 bottom-6 left-[7px] w-[1.5px] origin-top bg-ink-4/60"
          initial={{ scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={{ duration: 0.8, ease: EASE, delay: 0.2 }}
        />
        {items.map((it, i) => (
          <div key={it.id + stateKey} className="relative">
            <span aria-hidden className={cn("absolute top-1/2 -left-[17px] h-[1.5px] w-[17px]", i === activeIndex ? "bg-accent" : "bg-ink-4/60")} />
            <RoadmapNode item={it} node={st.nodes[i]} index={i} onOpen={open} />
          </div>
        ))}
      </div>
      <div className="h-2" />
    </div>
  );

  return (
    <>
      <CanvasShell
        key={st.collapsed ? "c" : "e"}
        sidebar={sidebar}
        rail={rail}
        collapsedInitial={!!st.collapsed}
        title={title}
        crumbs={[{ label: "Lab groups", href: "/app/lab-groups" }, { label: group.name, href: groupHref }, { label: `Milestone ${milestone.number} · Module ${mod.number}`, current: true }]}
        backHref={groupHref}
        gridHref={`${base}?state=grid`}
        canvasHref={`${base}?state=in-progress`}
        api={api}
        desktopCanvas={
          <PanZoomViewport
            api={api}
            world={size}
            overlay={
              <>
                {nextProps && !preview.open && <NextUpBar {...nextProps} floating />}
                <PreviewDrawer open={preview.open} item={preview.item} onClose={() => setPreview({ open: false })} />
              </>
            }
          >
            {world}
          </PanZoomViewport>
        }
        mobileContent={mobile}
        nextUp={nextProps && <NextUpBar {...nextProps} />}
        overlays={
          <>
            <div className="lg:hidden">
              <PreviewDrawer mobile open={preview.open} item={preview.item} onClose={() => setPreview({ open: false })} />
            </div>
            <GroupCompleteDialog open={dialog} onClose={() => setDialog(false)} />
          </>
        }
      />
    </>
  );
}
