"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, ChevronDown, Search, SearchX } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { libraryGroups, libraryLabs, type Level, type LibraryLab } from "@/data/marketing";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { Spotlight } from "@/components/motion";
import { BrandIcon, brandColor, type Brand } from "./BrandIcon";
import { PRow, dotGrid, gutter } from "./primitives";

type Group = "all" | Brand;
const levels: ("Any level" | Level)[] = ["Any level", "Beginner", "Intermediate", "Advanced"];
const sorts = ["Most popular", "Newest", "Shortest first"] as const;

export function LibraryView() {
  const state = useScreenState<"default" | "loading" | "empty">("default");
  const [group, setGroup] = useState<Group>("all");
  // ?q= pre-fills the search (target of the WebSite SearchAction in the home page JSON-LD).
  const initialQuery = useSearchParams().get("q") ?? "";
  const [query, setQuery] = useState(initialQuery);
  const [level, setLevel] = useState<(typeof levels)[number]>("Any level");
  const [sort, setSort] = useState<(typeof sorts)[number]>("Most popular");
  const [shown, setShown] = useState(6);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (state === "empty") setQuery("helm chart rollback");
  }, [state]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = libraryLabs.filter(
      (l) =>
        (group === "all" || l.brand === group) &&
        (level === "Any level" || l.level === level) &&
        (!q || `${l.title} ${l.summary} ${l.group}`.toLowerCase().includes(q)),
    );
    if (sort === "Shortest first") list = [...list].sort((a, b) => a.minutes - b.minutes);
    if (sort === "Newest") list = [...list].reverse();
    return list;
  }, [group, level, query, sort]);

  const visible = filtered.slice(0, shown);

  return (
    <>
      {/* Header */}
      <PRow innerClassName={cn("flex flex-col gap-6 pt-14 pb-12 lg:flex-row lg:items-end lg:justify-between lg:pt-[72px]", gutter, dotGrid)}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }} className="flex flex-col gap-[14px]">
          <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.035em] text-ink sm:text-[52px] sm:leading-[56px]">Lab library</h1>
          <p className="max-w-[520px] text-[17px] leading-[26px] text-ink-3">700+ labs in lab groups and modules. Every guide is free to read. Launch one when you want a real machine.</p>
        </motion.div>
        <motion.label
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="group flex h-10 w-full shrink-0 items-center gap-[10px] rounded-[6px] border border-line-strong bg-raised px-[14px] transition-[border-color,box-shadow] focus-within:border-accent/70 focus-within:shadow-[0_0_0_4px_rgb(176_179_252/0.1)] hover:border-ink-4 lg:w-[380px]"
        >
          <Search className="size-4 text-ink-3 transition-colors group-focus-within:text-accent" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setShown(6);
            }}
            placeholder="Search labs, tools, topics"
            aria-label="Search labs"
            className="min-w-0 grow bg-transparent text-[14px] leading-[18px] text-ink placeholder:text-ink-3 focus:outline-none"
          />
          <kbd className="font-mono text-[12px] leading-4 text-ink-3">⌘K</kbd>
        </motion.label>
      </PRow>

      {/* Filters */}
      <PRow innerClassName={cn("flex flex-col gap-3 py-4 lg:flex-row lg:items-center lg:justify-between", gutter)}>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Lab groups">
          {libraryGroups.map((g) => {
            const active = g.value === group;
            return (
              <button
                key={g.value}
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setGroup(g.value);
                  setShown(6);
                }}
                className={cn(
                  "relative flex h-10 shrink-0 items-center gap-2 rounded-[6px] border px-[14px] text-[14px] leading-[18px] transition-colors active:scale-[0.97]",
                  active ? "border-transparent font-medium text-on-accent" : "border-line-strong bg-raised text-ink hover:border-ink-4",
                )}
              >
                {active && <motion.span layoutId="lib-group" className="absolute inset-0 rounded-[6px] bg-accent" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
                {g.value !== "all" && <BrandIcon brand={g.value} className="relative" />}
                <span className="relative">{g.label}</span>
              </button>
            );
          })}
        </div>
        <div className="flex gap-2">
          <Dropdown value={level} options={levels} onChange={(v) => setLevel(v)} label={level === "Any level" ? "Level" : level} />
          <Dropdown value={sort} options={sorts} onChange={(v) => setSort(v)} label={sort} />
        </div>
      </PRow>

      {/* Grid */}
      <PRow innerClassName="overflow-hidden">
        {state === "loading" ? (
          <div className="-mb-px grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={cellBorder}>
                <div className="skeleton h-32 rounded-[10px]" />
                <div className="flex flex-col gap-2">
                  <div className="skeleton h-5 w-3/4 rounded-[2px]" />
                  <div className="skeleton h-4 w-full rounded-[2px]" />
                </div>
                <div className="skeleton h-4 w-1/2 rounded-[2px]" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center gap-4 px-6 py-24 text-center">
            <span className="flex size-12 items-center justify-center rounded-[10px] border border-line-strong bg-raised">
              <SearchX className="size-5 text-ink-3" />
            </span>
            <div className="text-[20px] leading-6 font-medium text-ink">No labs match “{query}”</div>
            <p className="max-w-[360px] text-[15px] leading-[22px] text-ink-3">Try a tool name like Docker or Terraform, or clear the filters to see all 700+ labs.</p>
            <button
              onClick={() => {
                setQuery("");
                setGroup("all");
                setLevel("Any level");
              }}
              className="mt-1 h-10 rounded-[6px] border border-line-strong bg-raised px-5 text-[15px] text-ink transition-colors hover:border-ink-4"
            >
              Clear filters
            </button>
          </motion.div>
        ) : (
          <motion.div layout className="-mb-px grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.map((lab, i) => (
                <LabCell key={lab.slug} lab={lab} index={i} />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </PRow>

      {/* Load more */}
      <PRow innerClassName="flex flex-col items-center gap-[14px] pt-12 pb-[72px]">
        <div className="font-mono text-[12px] leading-4 text-ink-3">
          Showing {Math.min(shown, filtered.length)} of {group === "all" && !query && level === "Any level" ? "700+" : filtered.length} labs
        </div>
        <button
          disabled={shown >= filtered.length}
          onClick={() => setShown((s) => s + 6)}
          className="flex h-10 items-center rounded-[6px] border border-line-strong bg-raised px-5 text-[15px] leading-[18px] text-ink transition-[border-color,transform] hover:border-ink-4 active:scale-[0.97] disabled:opacity-40"
        >
          Show more labs
        </button>
      </PRow>
    </>
  );
}

const borders = "border-b border-line-strong md:border-r md:[&:nth-child(2n)]:border-r-0 lg:[&:nth-child(2n)]:border-r lg:[&:nth-child(3n)]:border-r-0";
const cellBorder = `flex flex-col justify-between gap-5 px-4 py-7 sm:px-6 ${borders}`;

function LabCell({ lab, index }: { lab: LibraryLab; index: number }) {
  const color = brandColor[lab.brand];
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0, transition: { delay: (index % 6) * 0.05, duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.15 } }}
      className={cn("min-w-0", borders)}
    >
      <Spotlight className="group/lab flex h-full flex-col justify-between gap-5 px-4 py-7 sm:px-6">
        <Link href={`/app/labs/${lab.slug}`} className="absolute inset-0 z-10" aria-label={lab.title} />
        <div
          className="flex h-32 w-full items-center justify-center overflow-hidden rounded-[10px] border border-line-strong bg-page transition-[border-color] duration-300 group-hover/lab:border-ink-4"
          style={{ backgroundImage: `radial-gradient(ellipse 80% 90% at 50% 100%, ${color}2E 0%, ${color}00 100%)` }}
        >
          <BrandIcon brand={lab.brand} size={48} className="transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/lab:-translate-y-1 group-hover/lab:scale-110" />
        </div>
        <div className="flex flex-col gap-[6px]">
          <h3 className="text-[17px] leading-[22px] font-medium text-ink">{lab.title}</h3>
          <p className="text-[14px] leading-5 text-ink-3">{lab.summary}</p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[12px] leading-4 text-ink-3">
            {lab.group} · {lab.level} · {lab.minutes} min
          </span>
          <span className="flex shrink-0 items-center gap-[6px] text-[13px] leading-4 text-success">
            Read free
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover/lab:translate-x-0.5" />
          </span>
        </div>
      </Spotlight>
    </motion.div>
  );
}

function Dropdown<T extends string>({ value, options, onChange, label }: { value: T; options: readonly T[]; onChange: (v: T) => void; label: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-10 items-center gap-2 rounded-[6px] border border-line-strong bg-raised px-[14px] text-[14px] leading-[18px] whitespace-nowrap text-ink transition-colors hover:border-ink-4"
      >
        {label}
        <ChevronDown className={cn("size-3.5 text-ink-3 transition-transform duration-200", open && "rotate-180")} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15 }}
            className="absolute top-12 left-0 z-30 w-48 rounded-[8px] border border-line-strong bg-raised p-1 shadow-2xl shadow-black/50 lg:right-0 lg:left-auto"
          >
            {options.map((o) => (
              <button
                key={o}
                onClick={() => {
                  onChange(o);
                  setOpen(false);
                }}
                className="flex h-9 w-full items-center justify-between rounded-[6px] px-3 text-left text-[14px] text-ink-2 transition-colors hover:bg-pill hover:text-ink"
              >
                {o}
                {o === value && <Check className="size-3.5 text-accent" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
