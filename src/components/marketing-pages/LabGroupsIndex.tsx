"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ThumbArt } from "@/components/browse/logos";
import { ChipRow, EmptyState, SearchField } from "@/components/browse/parts";
import { labGroups, TOPICS, type LabGroup, type Topic } from "@/data/labgroups";
import { groupMeta, topicLabel } from "@/data/labgroups-public";
import { cn } from "@/lib/cn";
import { PRow, dotGrid, gutter } from "./primitives";

const EASE = [0.22, 1, 0.36, 1] as const;

function parseTopic(raw: string | null): Topic | "all" {
  return TOPICS.find((t) => t.value === raw)?.value ?? "all";
}

/* No hover movement: border and shadow only. The card uses a named group so the
   ThumbArt logo scale (bound to the unnamed `group`) stays still. */
function PublicGroupCard({ g, index }: { g: LabGroup; index: number }) {
  return (
    <motion.div layout initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE, delay: Math.min(index, 8) * 0.04 }} className="h-full">
      <Link
        href={`/lab-groups/${g.slug}`}
        className="group/card flex h-full flex-col overflow-hidden rounded-[2px] border border-line bg-card transition-[border-color,box-shadow] duration-300 hover:border-line-strong hover:shadow-[0_16px_40px_-20px_rgb(0_0_0/0.6)] focus-visible:outline-offset-4"
      >
        <ThumbArt thumb={g.thumb} className="h-[132px]" textSize={36} />
        <div className="flex grow flex-col justify-between gap-4 p-[18px]">
          <div className="flex flex-col gap-1.5">
            <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-4 uppercase">{topicLabel(g.topic)}</span>
            <h2 className="text-[16px] leading-[22px] font-medium text-ink">{g.name}</h2>
            <div className="font-mono text-[12px] leading-4 text-ink-3">{groupMeta(g)}</div>
          </div>
          <span className="flex h-8 shrink-0 items-center justify-center rounded-[4px] border border-line text-[14px] leading-[18px] text-ink transition-[background-color,border-color] duration-200 group-hover/card:border-line-strong group-hover/card:bg-raised">
            See modules
          </span>
        </div>
      </Link>
    </motion.div>
  );
}

export function LabGroupsIndex() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const topic = parseTopic(params.get("topic"));
  const [query, setQuery] = useState("");

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: labGroups.length };
    labGroups.forEach((g) => (c[g.topic] = (c[g.topic] ?? 0) + 1));
    return c;
  }, []);

  const setTopic = (t: Topic | "all") => router.replace(t === "all" ? pathname : `${pathname}?topic=${t}`, { scroll: false });

  const q = query.trim().toLowerCase();
  const list = labGroups.filter((g) => (topic === "all" || g.topic === topic) && (!q || `${g.name} ${topicLabel(g.topic)}`.toLowerCase().includes(q)));
  const items = TOPICS.map((t) => ({ value: t.value, label: t.label, count: counts[t.value] ?? 0 }));

  return (
    <>
      <PRow innerClassName={cn("flex flex-col gap-6 pt-14 pb-12 lg:flex-row lg:items-end lg:justify-between lg:pt-[72px]", gutter, dotGrid)}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE }} className="flex flex-col gap-[14px]">
          <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.035em] text-ink sm:text-[52px] sm:leading-[56px]">Lab groups</h1>
          <p className="max-w-[560px] text-[17px] leading-[26px] text-ink-3">
            {labGroups.length} lab groups, each split into modules. Every module has hands-on labs, an AI exam and an AI interview. Guides are free to read.
          </p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08, ease: EASE }} className="w-full lg:w-[360px]">
          <SearchField value={query} onChange={setQuery} placeholder="Search lab groups" className="w-full" />
        </motion.div>
      </PRow>

      <PRow innerClassName={cn("py-4", gutter)}>
        <ChipRow items={items} value={topic} onSelect={setTopic} />
      </PRow>

      <PRow innerClassName={cn("py-8 sm:py-10", gutter)}>
        {list.length === 0 ? (
          <EmptyState
            title={`No lab groups match “${query || topicLabel(topic as Topic)}”`}
            body={`Try a shorter word, or clear the filters to see all ${labGroups.length} groups.`}
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery("");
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
            <div className="mb-5 font-mono text-[12px] leading-4 text-ink-3">
              {list.length} {list.length === 1 ? "group" : "groups"}
              {topic !== "all" && ` in ${topicLabel(topic)}`}
            </div>
            <motion.div layout className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {list.map((g, i) => (
                  <PublicGroupCard key={g.slug} g={g} index={i} />
                ))}
              </AnimatePresence>
            </motion.div>
          </>
        )}
      </PRow>
    </>
  );
}
