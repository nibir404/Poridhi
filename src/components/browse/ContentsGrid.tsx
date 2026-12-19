"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlarmClock, CircleCheck, ClipboardCheck, Lock, Mic } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Spotlight } from "@/components/motion";
import { allModules, getGridLabs, getGroup, getModule, TEST_GROUP, testModule, type GridLab } from "@/data/labgroups";
import { cn } from "@/lib/cn";
import { BrandLogo, ThumbArt } from "./logos";
import { BackCrumb, ChipRow, HeaderStrip, SearchField, SideRail, ThinBar, ViewToggle } from "./parts";

const EASE = [0.22, 1, 0.36, 1] as const;
const item = (i: number) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, scale: 0.98 }, transition: { duration: 0.45, ease: EASE, delay: Math.min(i, 10) * 0.045 } });

function LabCard({ lab, index }: { lab: GridLab; index: number }) {
  const next = lab.status === "next";
  const passed = lab.status === "passed";
  const details = `/app/labs/${lab.slug}`;
  return (
    <motion.div layout {...item(index)}>
      <Spotlight
        className={cn(
          "group flex h-full flex-col rounded-[2px] border bg-card transition-[border-color,transform,box-shadow] duration-300 hover:shadow-[0_16px_40px_-20px_rgb(0_0_0/0.8)]",
          next ? "border-accent" : "border-line hover:border-line-strong",
        )}
      >
        <ThumbArt thumb={lab.thumb} className="h-[110px]" scale={0.9}>
          <span className={cn("absolute top-3 left-3 font-mono text-[11px] leading-[14px]", next ? "text-accent" : "text-ink-3")}>
            {String(lab.number).padStart(2, "0")}
            {next && " · NEXT"}
          </span>
          <span className="absolute top-3 right-3 font-mono text-[11px] leading-[14px] text-ink-3">{lab.minutes} min</span>
        </ThumbArt>
        <div className="flex grow flex-col justify-between gap-3 p-4">
          <div className="flex flex-col gap-2">
            <Link href={details} className="text-[15px] leading-[21px] font-medium text-ink transition-colors hover:text-accent">
              {lab.title}
            </Link>
            <div className="flex items-center gap-2">
              <span className={cn("rounded-[4px] border px-2 py-0.5 text-[11px] leading-[14px]", lab.level === "Beginner" ? "border-success/40 text-success" : "border-warning/40 text-warning")}>{lab.level}</span>
              {passed && (
                <span className="flex items-center gap-1 text-[11px] leading-[14px] text-success">
                  <CircleCheck className="size-3" strokeWidth={2} />
                  Passed
                </span>
              )}
            </div>
          </div>
          <div className="flex justify-between border-t border-line pt-2.5">
            {[
              ["Lab time", lab.labTime],
              ["Left", lab.left],
              ["Launches", lab.launches],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col gap-0.5">
                <span className="text-[11px] leading-[14px] text-ink-3">{k}</span>
                <span className="font-mono text-[12px] leading-4 text-ink">{v}</span>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <Link href={details} className="flex h-8 grow basis-0 items-center justify-center rounded-[4px] border border-line text-[13px] leading-4 text-ink transition-colors hover:border-line-strong hover:bg-raised">
              Details
            </Link>
            <Link
              href={`/lab/${lab.slug}?state=ready`}
              className={cn(
                "flex h-8 grow basis-0 items-center justify-center rounded-[4px] text-[13px] leading-4 transition-[background-color,border-color,box-shadow]",
                next ? "bg-accent font-medium text-on-accent hover:bg-accent-hover btn-sheen" : "border border-line text-ink hover:border-line-strong hover:bg-raised",
              )}
            >
              {passed ? "Redo" : "Start lab"}
            </Link>
          </div>
        </div>
      </Spotlight>
    </motion.div>
  );
}

function AssessmentCard({ kind, tag, title, body, lock, action, index, href }: { kind: "exam" | "interview"; tag: string; title: string; body: string; lock: string; action: string; index: number; href: string }) {
  const Icon = kind === "exam" ? ClipboardCheck : Mic;
  return (
    <motion.div layout {...item(index)}>
      <div
        className="group flex h-full flex-col gap-[14px] rounded-[2px] border border-dashed border-accent/50 bg-card p-5 transition-[border-color,transform] duration-300 hover:border-accent hover:shadow-[0_16px_40px_-20px_rgb(0_0_0/0.8)]"
        style={{ backgroundImage: "radial-gradient(ellipse 90% 70% at 100% 0%, color-mix(in srgb, var(--c-accent) 12%, transparent) 0%, color-mix(in srgb, var(--c-accent) 0%, transparent) 100%)" }}
      >
        <div className="flex items-center justify-between">
          <span className="flex size-10 items-center justify-center rounded-[2px] bg-on-accent text-accent transition-transform duration-300 group-hover:scale-105">
            <Icon className="size-5" strokeWidth={2} />
          </span>
          <span className="font-mono text-[11px] leading-[14px] text-accent">{tag}</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="text-[16px] leading-5 font-medium text-ink">{title}</div>
          <div className="text-[13px] leading-[19px] text-ink-3">{body}</div>
        </div>
        <div className="grow" />
        <div className="flex items-center gap-1.5 text-[12px] leading-4 text-ink-3">
          <Lock className="size-[13px]" strokeWidth={2} />
          {lock}
        </div>
        <Link href={href} className="flex h-8 items-center justify-center rounded-[4px] border border-line text-[13px] leading-4 text-ink-3 transition-colors hover:border-line-strong hover:bg-raised hover:text-ink">
          {action}
        </Link>
      </div>
    </motion.div>
  );
}

export function ContentsGrid({ groupSlug, moduleSlug }: { groupSlug: string; moduleSlug: string }) {
  const group = getGroup(groupSlug);
  const mod = getModule(moduleSlug);
  const [all, setAll] = useState(false);
  const [q, setQ] = useState("");
  const base = `/app/lab-groups/${group.slug}/${mod.slug}`;
  const query = q.trim().toLowerCase();
  const gridLabs = getGridLabs(mod.slug);
  const labs = gridLabs.filter((l) => !query || l.title.toLowerCase().includes(query));
  const searching = !!query;
  // The test module is labs only: no checkpoint, final exam or interview cards.
  const assessments = !searching && group.slug !== TEST_GROUP;

  const railItems = group.slug === TEST_GROUP ? [{ value: testModule.slug, label: testModule.name, count: `0/${gridLabs.length}`, href: `${base}?state=grid` }] : [
    ...allModules.slice(0, 10).map((m) => ({
      value: m.slug,
      label: m.name,
      count: m.slug === "linux-for-devops" ? "1/11" : m.slug === "docker" ? "12/30" : undefined,
      href: `/app/lab-groups/${group.slug}/${m.slug}?state=grid`,
    })),
    { value: "more", label: "+ 15 more", href: `/app/lab-groups/${group.slug}?state=grid&milestone=all` },
  ];

  const first = labs.slice(0, 3);
  const mid = labs.slice(3, 5);
  const rest = labs.slice(5);
  let i = 0;

  return (
    <div>
      <HeaderStrip>
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE }} className="flex min-w-0 flex-col gap-[14px]">
            <BackCrumb items={[{ label: "Lab groups", href: "/app/lab-groups" }, { label: group.name, href: `/app/lab-groups/${group.slug}?state=grid` }, { label: `Module ${String(mod.number).padStart(2, "0")}` }]} />
            <div className="flex items-center gap-4">
              {mod.thumb.kind === "logos" ? <BrandLogo name={mod.thumb.logos[0].key} size={36} /> : <span className="font-mono text-[18px] font-bold text-ink">{mod.thumb.text}</span>}
              <h1 className="text-[26px] leading-[32px] font-medium tracking-[-0.025em] text-ink sm:text-[32px] sm:leading-[38px]">{mod.name}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-[14px] leading-[18px]">
              <span className="text-ink-3">{gridLabs.length} labs</span>
              {group.slug !== TEST_GROUP && (
                <>
                  <span className="text-ink-3">AI exam</span>
                  <span className="text-ink-3">AI interview</span>
                </>
              )}
              <span className="flex items-center gap-2.5">
                <ThinBar value={9} className="w-[120px] sm:w-[160px]" />
                <span className="text-ink">1 of {gridLabs.length} labs</span>
              </span>
              <span className="flex items-center gap-2 border-l border-line pl-4 text-[13px]">
                <AlarmClock className="size-3.5 text-success" strokeWidth={2} />
                <span className="text-ink">
                  186h <span className="text-ink-3">of 240h machine time left</span>
                </span>
              </span>
            </div>
          </motion.div>
          <div className="flex items-center gap-3">
            <SearchField value={q} onChange={setQ} placeholder="Search labs in this module" className="min-w-0 flex-1 lg:w-[300px] lg:flex-none" />
            <ViewToggle value="grid" gridHref={`${base}?state=grid`} canvasHref={`${base}?state=in-progress`} compact />
          </div>
        </div>
      </HeaderStrip>

      <ChipRow items={railItems} value={mod.slug} className="mt-5 lg:hidden" />

      <div className="flex items-start gap-8 pt-6 pb-8 lg:px-4">
        <div className="grid min-w-0 grow basis-0 grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 3xl:grid-cols-4">
          <AnimatePresence mode="popLayout">
            {first.map((l) => (
              <LabCard key={l.slug} lab={l} index={i++} />
            ))}
            {assessments && (
              <AssessmentCard
                key="checkpoint"
                kind="exam"
                tag="CHECKPOINT"
                title="AI exam · Shell basics"
                body="Covers labs 01–03. Fix a broken script on a VM, then explain it. 30 min."
                lock="Opens after lab 03"
                action="See what's covered"
                index={i++}
                href="/exam/users-and-groups"
              />
            )}
            {mid.map((l) => (
              <LabCard key={l.slug} lab={l} index={i++} />
            ))}
            {all || searching
              ? rest.map((l) => <LabCard key={l.slug} lab={l} index={i++} />)
              : rest.length > 0 && (
                  <motion.div key="more" layout {...item(i++)}>
                    <div className="flex h-full min-h-[200px] flex-col items-center justify-center gap-2 rounded-[2px] border border-line bg-card p-5 text-center">
                      <div className="text-[16px] leading-5 font-medium text-ink">
                        Labs {String(rest[0].number).padStart(2, "0")}–{String(rest[rest.length - 1].number).padStart(2, "0")}
                      </div>
                      <div className="text-[13px] leading-4 text-ink-3">{rest.length} more labs</div>
                      <button type="button" onClick={() => setAll(true)} className="mt-1.5 flex h-8 items-center rounded-[4px] border border-line px-[18px] text-[13px] text-ink transition-colors hover:border-line-strong hover:bg-raised">
                        Show all
                      </button>
                    </div>
                  </motion.div>
                )}
            {assessments && (
              <AssessmentCard key="final" kind="exam" tag="FINAL" title={`AI exam · ${mod.name}`} body={`Covers all ${gridLabs.length} labs. 45 min.`} lock={`Opens after lab ${gridLabs.length}`} action="See what's covered" index={i++} href="/exam/users-and-groups" />
            )}
            {assessments && (
              <AssessmentCard key="interview" kind="interview" tag="FINAL" title={`AI interview · ${mod.name}`} body="Talk through your work out loud. 15 min." lock="Opens after the final exam" action="See what we score" index={i++} href="/interview/url-shortener" />
            )}
          </AnimatePresence>
          {searching && labs.length === 0 && <div className="col-span-full py-12 text-center text-[13px] text-ink-3">No labs match “{q}”.</div>}
        </div>
        <aside className="hidden w-[260px] shrink-0 lg:sticky lg:top-20 lg:block">
          <SideRail title="MODULES" items={railItems} value={mod.slug} indicator dense />
        </aside>
      </div>
    </div>
  );
}
