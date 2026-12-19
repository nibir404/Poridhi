"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CircleCheck } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Spotlight } from "@/components/motion";
import { getGroup, getMilestones, type Module } from "@/data/labgroups";
import { cn } from "@/lib/cn";
import { ThumbArt } from "./logos";
import { BackCrumb, ChipRow, EmptyState, HeaderStrip, SearchField, SideRail, ThinBar, ViewToggle } from "./parts";

const MotionLink = motion.create(Link);
const EASE = [0.22, 1, 0.36, 1] as const;

function ModuleCardView({ m, groupSlug, index }: { m: Module; groupSlug: string; index: number }) {
  const now = m.status === "now";
  const href = `/app/lab-groups/${groupSlug}/${m.slug}${now ? "?state=in-progress" : ""}`;
  return (
    <motion.div layout initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.45, ease: EASE, delay: Math.min(index, 8) * 0.05 }}>
      <MotionLink href={href} whileTap={{ scale: 0.99 }} transition={{ type: "spring", stiffness: 500, damping: 34 }} className="group block h-full rounded-[2px] focus-visible:outline-offset-4">
        <Spotlight
          className={cn(
            "flex h-full flex-col rounded-[2px] border bg-card transition-[border-color,transform,box-shadow] duration-300 group-hover:shadow-[0_16px_40px_-20px_rgb(0_0_0/0.8)]",
            now ? "border-accent" : "border-line group-hover:border-line-strong",
          )}
        >
          <ThumbArt thumb={m.thumb} className="h-[120px]" textSize={28}>
            <span className={cn("absolute top-3 left-3 font-mono text-[11px] leading-[14px]", now ? "text-accent" : "text-ink-3")}>
              MODULE {String(m.number).padStart(2, "0")}
              {now && " · NOW"}
            </span>
          </ThumbArt>
          <div className="flex grow flex-col justify-between gap-3 p-4">
            <div className="flex flex-col gap-1.5">
              <div className="text-[15px] leading-[18px] font-medium text-ink">{m.name}</div>
              <div className="font-mono text-[12px] leading-4 text-ink-3">{m.labs} labs · AI exam · AI interview</div>
            </div>
            {m.status === "passed" && (
              <div className="flex items-center gap-1.5 text-[12px] leading-4 text-success">
                <CircleCheck className="size-3.5" strokeWidth={2} />
                Passed · badge earned
              </div>
            )}
            {now && (
              <div className="flex flex-col gap-1.5">
                <ThinBar value={Math.round(((m.done ?? 0) / m.labs) * 100)} />
                <div className="text-[12px] leading-4 text-ink-3">
                  {m.done} of {m.labs} labs
                </div>
              </div>
            )}
            {m.status === "not-started" && (
              <div className="flex items-center gap-1.5 text-[12px] leading-4 text-ink-3">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <circle cx="12" cy="12" r="10" />
                </svg>
                Not started
              </div>
            )}
            <span
              className={cn(
                "flex h-8 items-center justify-center rounded-[4px] text-[14px] leading-[18px] transition-[background-color,border-color,box-shadow] duration-200",
                now ? "bg-accent font-medium text-on-accent group-hover:bg-accent-hover group- btn-sheen" : "border border-line text-ink group-hover:border-line-strong group-hover:bg-raised",
              )}
            >
              {now ? "Continue" : "See all labs"}
            </span>
          </div>
        </Spotlight>
      </MotionLink>
    </motion.div>
  );
}

export function ModulesView({ groupSlug }: { groupSlug: string }) {
  const group = getGroup(groupSlug);
  const params = useSearchParams();
  const initial = params.get("milestone") ?? "1";
  const [sel, setSel] = useState<string>(initial);
  const [q, setQ] = useState("");
  const base = `/app/lab-groups/${group.slug}`;
  const percent = group.progress?.percent ?? 0;
  const milestones = getMilestones(group.slug);

  const query = q.trim().toLowerCase();
  const shown = milestones
    .filter((m) => sel === "all" || String(m.number) === sel)
    .map((m) => ({ ...m, modules: m.modules.filter((x) => !query || x.name.toLowerCase().includes(query)) }))
    .filter((m) => m.modules.length > 0);

  const rail = [
    { value: "all", label: "All modules", count: milestones.reduce((n, m) => n + m.modules.length, 0) },
    ...milestones.map((m) => ({ value: String(m.number), label: `${m.number} · ${m.name}`, count: m.modules.length })),
  ];

  return (
    <div>
      <HeaderStrip>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="flex min-w-0 flex-col gap-[14px]">
            <BackCrumb items={[{ label: "Lab groups", href: "/app/lab-groups" }]} />
            <h1 className="text-[26px] leading-[32px] font-medium tracking-[-0.025em] text-ink sm:text-[32px] sm:leading-[38px]">{group.name}</h1>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] leading-[18px]">
              <span className="text-ink-3">{group.modules} modules</span>
              <span className="text-ink-3">{group.labs} labs</span>
              <span className="flex items-center gap-2.5">
                <ThinBar value={percent} className="w-[120px] sm:w-[160px]" />
                <span className="text-ink">{percent}% done</span>
              </span>
            </div>
          </motion.div>
          <div className="flex items-center gap-3">
            <SearchField value={q} onChange={setQ} placeholder="Search labs in this module" className="min-w-0 flex-1 lg:w-[300px] lg:flex-none" />
            <ViewToggle value="grid" gridHref={`${base}?state=grid`} canvasHref={`${base}?state=canvas`} compact />
          </div>
        </div>
      </HeaderStrip>

      <ChipRow items={rail} value={sel} onSelect={setSel} className="mt-5 lg:hidden" />

      <div className="flex items-start gap-8 pt-6 pb-8 lg:px-4">
        <div className="flex min-w-0 grow basis-0 flex-col gap-8">
          {shown.length === 0 && <EmptyState title={`No modules match “${q}”`} body="Try another word or pick All modules." />}
          <AnimatePresence mode="popLayout">
            {shown.map((m) => (
              <motion.section key={m.number} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col gap-5">
                <div className="flex items-center justify-between gap-3 pt-2">
                  <h2 className="text-[18px] leading-[22px] font-medium text-ink">
                    Milestone {m.number} · {m.name}
                  </h2>
                  <span className="shrink-0 text-[13px] leading-4 text-ink-3">
                    {m.modules.length} modules · {m.percent}% done
                  </span>
                </div>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4 3xl:grid-cols-5">
                  {m.modules.map((mod, i) => (
                    <ModuleCardView key={mod.slug} m={mod} groupSlug={group.slug} index={i} />
                  ))}
                </div>
              </motion.section>
            ))}
          </AnimatePresence>
        </div>
        <aside className="hidden w-[260px] shrink-0 lg:sticky lg:top-20 lg:mt-12 lg:block">
          <SideRail title="MILESTONES" items={rail} value={sel} onSelect={setSel} />
        </aside>
      </div>
    </div>
  );
}
