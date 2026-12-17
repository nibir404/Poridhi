"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Spotlight } from "@/components/motion";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { labGroups, TOPICS, type LabGroup, type Topic } from "@/data/labgroups";
import { cn } from "@/lib/cn";
import { ThumbArt } from "./logos";
import { ChipRow, EmptyState, SearchField, SideRail, ThinBar } from "./parts";

const EASE = [0.22, 1, 0.36, 1] as const;
const MotionLink = motion.create(Link);

export type GroupsState = "default" | "new-learner" | "no-results";

function GroupCard({ g, index, enrolled }: { g: LabGroup; index: number; enrolled: boolean }) {
  const href = `/app/lab-groups/${g.slug}`;
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.45, ease: EASE, delay: Math.min(index, 8) * 0.05 }}
      className="h-full"
    >
      <MotionLink href={href} whileTap={{ scale: 0.99 }} transition={{ type: "spring", stiffness: 500, damping: 34 }} className="group block h-full rounded-[2px] focus-visible:outline-offset-4">
        <Spotlight className="flex h-full flex-col rounded-[2px] border border-line bg-card transition-[border-color,box-shadow] duration-300 group-hover:border-line-strong group-hover:shadow-[0_16px_40px_-20px_rgb(0_0_0/0.8)]">
          <ThumbArt thumb={g.thumb} className={enrolled ? "h-[140px]" : "h-[120px]"} />
          <div className="flex grow flex-col justify-between gap-[14px] p-[18px]">
            <div className="flex flex-col gap-1.5">
              <div className={cn("text-[16px] font-medium text-ink", enrolled ? "leading-[22px]" : "leading-5")}>{g.name}</div>
              <div className="font-mono text-[12px] leading-4 text-ink-3">
                {g.modules} {g.modules === 1 ? "module" : "modules"} · {g.labs} labs
              </div>
            </div>
            {g.progress && (
              <div className="flex flex-col gap-2">
                <ThinBar value={g.progress.percent} />
                <div className="text-[12px] leading-4 text-ink-3">
                  {g.progress.percent}% · Module {g.progress.module} of {g.modules}
                </div>
              </div>
            )}
            <span
              className={cn(
                "flex h-8 shrink-0 items-center justify-center rounded-[4px] text-[14px] leading-[18px] transition-[background-color,border-color,box-shadow] duration-200",
                g.progress
                  ? "bg-accent font-medium text-on-accent group-hover:bg-accent-hover group- btn-sheen"
                  : "border border-line text-ink group-hover:border-line-strong group-hover:bg-raised",
              )}
            >
              {g.progress ? "Continue" : "See modules"}
            </span>
          </div>
        </Spotlight>
      </MotionLink>
    </motion.div>
  );
}

function SectionHead({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="flex items-center justify-between pt-2">
      <h2 className="text-[18px] leading-[22px] font-medium text-ink">{title}</h2>
      <span className="text-[13px] leading-4 text-ink-3">{meta}</span>
    </div>
  );
}

const grid = "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4";

export function LabGroupsView({ variant = "groups" }: { variant?: "groups" | "library" }) {
  const state = useScreenState<GroupsState>("default");
  const [topic, setTopic] = useState<Topic | "all">("all");
  const [typed, setTyped] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const query = typed ?? (state === "no-results" ? "rust" : "");

  const pool = useMemo(() => (state === "new-learner" ? labGroups.map((g) => ({ ...g, progress: undefined })) : labGroups), [state]);
  const counts = useMemo(() => {
    const c: Record<string, number> = { all: pool.length };
    pool.forEach((g) => (c[g.topic] = (c[g.topic] ?? 0) + 1));
    return c;
  }, [pool]);

  const q = query.trim().toLowerCase();
  const matches = (g: LabGroup) => (topic === "all" || g.topic === topic) && (!q || g.name.toLowerCase().includes(q));
  const mine = pool.filter((g) => g.progress && matches(g));
  const explore = pool.filter((g) => !g.progress && matches(g));
  const filtering = topic !== "all" || !!q;
  const visibleExplore = showAll || filtering ? explore : explore.slice(0, 6);
  const nothing = mine.length === 0 && explore.length === 0;

  const railItems = TOPICS.map((t) => ({ value: t.value, label: t.label, count: counts[t.value] ?? 0 }));
  const library = variant === "library";

  return (
    <div className="lg:px-4 lg:pt-1">
      {/* Header */}
      <div className="flex flex-col gap-5 pb-5 lg:flex-row lg:items-end lg:justify-between">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="flex flex-col gap-2">
          <h1 className="text-[28px] leading-[34px] font-medium tracking-[-0.03em] text-ink sm:text-[36px] sm:leading-[42px]">{library ? "Lab library" : "Lab groups"}</h1>
          <p className="text-[15px] leading-[18px] text-ink-3">
            {library ? "Every lab group in one place. Pick a topic or search by name." : "Each group is split into modules. Every module has labs, an AI exam and an AI interview."}
          </p>
        </motion.div>
        <SearchField value={query} onChange={setTyped} placeholder="Search lab groups" className="w-full lg:w-[360px]" />
      </div>

      <ChipRow items={railItems} value={topic} onSelect={setTopic} className="mb-5 lg:hidden" />

      <div className="flex gap-8 pt-2 pb-8">
        <div className="flex min-w-0 grow basis-0 flex-col gap-5">
          {nothing ? (
            <EmptyState
              title={`No lab groups match “${query || TOPICS.find((t) => t.value === topic)?.label}”`}
              body={`Try a shorter word, or clear the filters to see all ${pool.length} groups.`}
              action={
                <button
                  type="button"
                  onClick={() => {
                    setTyped("");
                    setTopic("all");
                  }}
                  className="h-8 rounded-[4px] border border-line px-3.5 text-[13px] text-ink transition-colors hover:border-line-strong hover:bg-raised"
                >
                  Clear filters
                </button>
              }
            />
          ) : (
            <>
              {state !== "new-learner" && mine.length > 0 && (
                <>
                  <SectionHead title="My lab groups" meta={`${mine.length} ${mine.length === 1 ? "group" : "groups"}`} />
                  <div className={grid}>
                    <AnimatePresence mode="popLayout">
                      {mine.map((g, i) => (
                        <GroupCard key={g.slug} g={g} index={i} enrolled />
                      ))}
                    </AnimatePresence>
                  </div>
                </>
              )}
              {state === "new-learner" && !filtering && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex flex-col items-start justify-between gap-4 rounded-[2px] border border-line bg-card p-5 sm:flex-row sm:items-center"
                  style={{ backgroundImage: "radial-gradient(ellipse 60% 120% at 100% 0%, color-mix(in srgb, var(--c-accent) 10%, transparent) 0%, color-mix(in srgb, var(--c-accent) 0%, transparent) 100%)" }}
                >
                  <div className="flex flex-col gap-1">
                    <div className="text-[16px] leading-5 font-medium text-ink">You haven’t joined a lab group yet</div>
                    <div className="text-[13px] leading-[19px] text-ink-3">Start with Kubernetes and AWS for DevOps Engineers. Most learners begin there.</div>
                  </div>
                  <Link href="/app/lab-groups/kubernetes-aws-devops" className="flex h-8 shrink-0 items-center rounded-[4px] bg-accent px-3.5 text-[14px] font-medium text-on-accent transition-colors hover:bg-accent-hover">
                    Start learning
                  </Link>
                </motion.div>
              )}
              {explore.length > 0 && (
                <>
                  <div className={cn(state !== "new-learner" && mine.length > 0 && "pt-3")}>
                    <SectionHead title="Explore" meta={`${filtering ? explore.length : pool.length} groups`} />
                  </div>
                  <div className={grid}>
                    <AnimatePresence mode="popLayout">
                      {visibleExplore.map((g, i) => (
                        <GroupCard key={g.slug} g={g} index={i} enrolled={false} />
                      ))}
                    </AnimatePresence>
                  </div>
                  {!filtering && explore.length > 6 && (
                    <button
                      type="button"
                      onClick={() => setShowAll((v) => !v)}
                      className="mx-auto mt-2 flex h-8 items-center rounded-[4px] border border-line px-4 text-[13px] text-ink-2 transition-colors hover:border-line-strong hover:bg-raised hover:text-ink"
                    >
                      {showAll ? "Show less" : `Show all ${explore.length} groups`}
                    </button>
                  )}
                </>
              )}
            </>
          )}
        </div>

        <aside className="hidden w-[260px] shrink-0 self-start lg:sticky lg:top-20 lg:mt-11 lg:block">
          <SideRail title="TOPIC" items={railItems} value={topic} onSelect={setTopic} />
        </aside>
      </div>
    </div>
  );
}
