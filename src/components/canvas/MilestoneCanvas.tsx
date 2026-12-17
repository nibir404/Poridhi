"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { getGroup, milestoneRows, milestones, type MilestoneRow } from "@/data/labgroups";
import { cn } from "@/lib/cn";
import { CanvasShell, NextUpBar, RailNumber, SidebarGroupRow, SidebarHeader } from "./CanvasShell";
import { PanZoomViewport, usePanZoom } from "./PanZoom";

const EASE = [0.22, 1, 0.36, 1] as const;

/* Geometry from L02.1 (card at 56,318 · rows at 470,236 → shifted to origin). */
const CARD_W = 300;
const RAIL_X = 364;
const ROW_X = 414;
const ROW_W = 420;
const ROW_H = 44;
const STEP = 70;
const WORLD = { w: ROW_X + ROW_W, h: STEP * (milestoneRows.length - 1) + ROW_H };
const rowY = (i: number) => ROW_H / 2 + i * STEP;
const MID = WORLD.h / 2;

const rowTone: Record<MilestoneRow["tone"], string> = {
  passed: "border-line bg-card",
  next: "border-accent bg-card shadow-[0_0_0_4px_rgb(176_179_252/0.12)]",
  open: "border-line bg-card",
  interview: "border-accent/40 bg-accent-tint",
};

function Row({ row, index, groupSlug }: { row: MilestoneRow; index: number; groupSlug: string }) {
  const mod = milestones[0].modules[index];
  const href = mod ? `/app/lab-groups/${groupSlug}/${mod.slug}?state=${row.tone === "passed" ? "module-complete" : row.tone === "next" ? "in-progress" : "not-started"}` : undefined;
  const inner = (
    <>
      {row.number ? (
        <span className={cn("w-4 shrink-0 font-mono text-[11px] leading-[14px]", row.tone === "next" ? "text-accent" : "text-ink-3")}>{row.number}</span>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0 text-accent">
          <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
          <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
        </svg>
      )}
      <span className={cn("min-w-0 grow basis-0 truncate text-[13px] leading-4", row.tone === "open" ? "text-ink-3 group-hover:text-ink-2" : "text-ink")}>{row.label}</span>
      <span
        className={cn(
          "shrink-0 rounded-[4px] px-2 py-[3px] font-mono text-[11px] leading-[14px] whitespace-nowrap",
          row.tone === "passed" ? "bg-success-tint text-success" : row.tone === "next" ? "bg-accent text-on-accent" : "text-ink-3",
        )}
      >
        {row.badge}
      </span>
    </>
  );
  const cls = cn("group flex h-11 w-full items-center gap-3 rounded-[2px] border pr-2 pl-3.5 transition-[border-color,background-color] duration-200", rowTone[row.tone], href && row.tone !== "next" && "hover:border-line-strong hover:bg-raised", href && "hover:shadow-[0_10px_24px_-10px_rgba(0,0,0,0.6)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50");
  return (
    <motion.div
      data-no-pan
      initial={{ opacity: 0, x: 14 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, ease: EASE, delay: 0.3 + index * 0.06 }}
      whileTap={href ? { scale: 0.99 } : undefined}
    >
      {href ? (
        <Link href={href} className={cls}>
          {inner}
        </Link>
      ) : (
        <div className={cls}>{inner}</div>
      )}
    </motion.div>
  );
}

function MilestoneCard({ className }: { className?: string }) {
  return (
    <motion.div
      data-no-pan
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: EASE }}
      className={cn("flex flex-col gap-3 rounded-[2px] border border-accent bg-card px-5 py-[18px]", className)}
    >
      <div className="flex items-center justify-between">
        <span className="flex h-6 items-center rounded-[2px] border border-accent px-2 text-[12px] leading-4 text-accent">Milestone 1 of 4</span>
        <span className="font-mono text-[11px] leading-[14px] text-accent">IN PROGRESS</span>
      </div>
      <div className="text-[18px] leading-[22px] font-medium text-ink">Containers and Kubernetes</div>
      <div className="text-[13px] leading-4 text-ink-3">4 modules · 89 labs · AI interview</div>
      <div className="flex flex-col gap-1.5">
        <div className="h-1 overflow-hidden rounded-[2px] bg-line-strong">
          <motion.div className="h-full rounded-[2px] bg-accent" initial={{ width: 0 }} animate={{ width: "38%" }} transition={{ duration: 1, ease: EASE, delay: 0.3 }} />
        </div>
        <div className="text-[12px] leading-4 text-ink-3">1 of 4 modules done · 38%</div>
      </div>
    </motion.div>
  );
}

export function MilestoneCanvas({ groupSlug }: { groupSlug: string }) {
  const group = getGroup(groupSlug);
  const api = usePanZoom(WORLD);
  const base = `/app/lab-groups/${group.slug}`;
  const ms = milestones[0];

  const sidebar = (
    <div>
      <SidebarHeader percent={27} />
      <div className="flex flex-col border-b border-line pt-2 pb-3">
        <SidebarGroupRow num="M1" label={ms.name} count="38%" active />
        {[...ms.modules.map((m) => ({ label: m.name, slug: m.slug as string | undefined, s: m.status })), { label: "Milestone AI interview", slug: undefined, s: "not-started" as const }].map((m, i) => (
          <Link
            key={m.label}
            href={m.slug ? `${base}/${m.slug}?state=${m.s === "passed" ? "module-complete" : m.s === "now" ? "in-progress" : "not-started"}` : `${base}?state=canvas`}
            className={cn("group flex items-center gap-2.5 py-[7px] pr-5 pl-[34px] transition-colors", m.s === "now" ? "bg-card" : "hover:bg-card/60")}
          >
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 400, damping: 20, delay: 0.2 + i * 0.05 }}
              className={cn("size-2 shrink-0 rounded-full", m.s === "passed" ? "bg-success" : m.s === "now" ? "border-2 border-accent" : "border-[1.5px] border-ink-4/60")}
            />
            <span className={cn("min-w-0 grow basis-0 truncate text-[13px] leading-4", m.s === "now" ? "text-ink" : m.s === "passed" ? "text-ink-2" : "text-ink-3 group-hover:text-ink-2")}>{m.label}</span>
          </Link>
        ))}
      </div>
      <div className="flex flex-col py-2">
        {milestones.slice(1).map((m) => (
          <SidebarGroupRow key={m.number} num={`M${m.number}`} label={m.name} count={`0/${m.modules.length}`} href={`${base}?state=grid&milestone=${m.number}`} />
        ))}
        <span className="px-5 py-2.5 text-[13px] leading-4 text-accent">4 milestones · 25 modules</span>
      </div>
    </div>
  );

  const rail = (
    <div className="flex flex-col items-center gap-1.5">
      {milestones.map((m) => (
        <RailNumber key={m.number} label={`M${m.number}`} active={m.number === 1} />
      ))}
    </div>
  );

  const next = { label: "NEXT UP", labelTone: "muted" as const, title: "Docker · Lab 13 · Multi-stage builds", secondary: "Open module", primary: "Continue", secondaryHref: `${base}/docker?state=grid`, primaryHref: `${base}/docker?state=in-progress` };

  const draw = (delay: number) => ({ initial: { pathLength: 0 }, animate: { pathLength: 1 }, transition: { duration: 0.6, ease: EASE, delay } });
  const world = (
    <div className="relative" style={{ width: WORLD.w, height: WORLD.h }}>
      <svg width={WORLD.w} height={WORLD.h} className="pointer-events-none absolute inset-0 overflow-visible" aria-hidden>
        <motion.path d={`M${CARD_W} ${MID}H${RAIL_X}`} stroke="currentColor" className="text-ink-4/60" strokeWidth="1.5" fill="none" {...draw(0.1)} />
        <motion.path d={`M${RAIL_X} ${rowY(0)}V${rowY(milestoneRows.length - 1)}`} stroke="currentColor" className="text-ink-4/60" strokeWidth="1.5" fill="none" {...draw(0.25)} />
        {milestoneRows.map((r, i) => (
          <motion.path key={i} d={`M${RAIL_X} ${rowY(i)}H${ROW_X}`} stroke="currentColor" className={r.tone === "next" ? "text-accent" : "text-ink-4/60"} strokeWidth="1.5" fill="none" {...draw(0.45 + i * 0.05)} />
        ))}
      </svg>
      <div className="absolute left-0" style={{ top: MID, width: CARD_W, transform: "translateY(-50%)" }}>
        <MilestoneCard />
      </div>
      <div className="absolute top-0 flex flex-col" style={{ left: ROW_X, width: ROW_W, gap: STEP - ROW_H }}>
        {milestoneRows.map((r, i) => (
          <Row key={r.label} row={r} index={i} groupSlug={group.slug} />
        ))}
      </div>
    </div>
  );

  const mobile = (
    <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
      <MilestoneCard />
      <div className="relative flex flex-col gap-2.5 pl-6">
        <motion.span aria-hidden className="absolute top-5 bottom-5 left-[7px] w-[1.5px] origin-top bg-ink-4/60" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.7, ease: EASE }} />
        {milestoneRows.map((r, i) => (
          <div key={r.label} className="relative">
            <span aria-hidden className={cn("absolute top-1/2 -left-[17px] h-[1.5px] w-[17px]", r.tone === "next" ? "bg-accent" : "bg-ink-4/60")} />
            <Row row={r} index={i} groupSlug={group.slug} />
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <CanvasShell
      sidebar={sidebar}
      rail={rail}
      title="Containers and Kubernetes"
      crumbs={[{ label: "Lab groups", href: "/app/lab-groups" }, { label: group.name, href: `${base}?state=grid` }, { label: "Milestone 1", current: true }]}
      backHref="/app/lab-groups"
      gridHref={`${base}?state=grid`}
      canvasHref={`${base}?state=canvas`}
      api={api}
      desktopCanvas={
        <PanZoomViewport api={api} world={WORLD} overlay={<NextUpBar {...next} floating />}>
          {world}
        </PanZoomViewport>
      }
      mobileContent={mobile}
      nextUp={<NextUpBar {...next} />}
    />
  );
}
