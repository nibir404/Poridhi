"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Row } from "@/components/marketing/primitives";
import { CellIcons, ProductCell, ProductGrid, firstCellBorder } from "./ProductCard";
import {
  labChecks,
  libraryDefaultCount,
  libraryDefaultQuery,
  libraryLabs,
  type LibraryBrand,
} from "@/data/marketing-home-a";

const EASE = [0.22, 1, 0.36, 1] as const;

/* ---------- Labs: "Check my work" card ---------- */

function CheckMyWork() {
  const [finished, setFinished] = useState(false);
  return (
    <div className="relative flex w-[380px] flex-col gap-[14px] rounded-[12px] border border-line-strong bg-[var(--c-terminal)] p-[20px] shadow-[0_24px_60px_#0A0A1473]">
      <div className="flex items-center justify-between">
        <span className="text-[15px] font-medium leading-[18px] text-ink">Check my work</span>
        <motion.span
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 1.1, duration: 0.4 }}
          className="font-mono text-[12px] leading-[16px] text-success"
        >
          3 / 3 PASSED
        </motion.span>
      </div>
      {labChecks.map((label, i) => (
        <div key={label} className="flex items-center gap-[10px]">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--c-success)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0">
            <circle cx="12" cy="12" r="9" />
            <motion.path
              d="M8 12.5l2.5 2.5L16 9.5"
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, ease: EASE, delay: 0.3 + i * 0.25 }}
            />
          </svg>
          <span className="text-[14px] leading-[18px] text-ink">{label}</span>
        </div>
      ))}
      <button
        type="button"
        onClick={() => setFinished((f) => !f)}
        aria-pressed={finished}
        className="mt-[4px] flex h-[40px] shrink-0 items-center justify-center overflow-hidden rounded-[6px] bg-accent text-[14px] font-medium leading-[18px] text-on-accent transition-[filter] hover:brightness-110 active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={finished ? "done" : "todo"}
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -10, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            {finished ? "Lab finished · 20 coins added" : "Finish lab · +20 coins"}
          </motion.span>
        </AnimatePresence>
      </button>
    </div>
  );
}

/* ---------- Lab library: search + results ---------- */

function BrandIcon({ brand }: { brand: LibraryBrand }) {
  const common = { width: 18, height: 18, viewBox: "0 0 24 24", "aria-hidden": true, className: "shrink-0" };
  switch (brand) {
    case "docker":
      return (
        <svg {...common}>
          <path
            d="M23.763 9.89c-.065-.051-.672-.51-1.954-.51-.338.001-.676.03-1.01.087-.248-1.7-1.653-2.53-1.716-2.566l-.344-.199-.226.327c-.284.438-.49.922-.612 1.43-.23.97-.09 1.882.403 2.661-.595.332-1.55.413-1.744.42H.751a.751.751 0 00-.75.748 11.376 11.376 0 00.692 4.062c.545 1.428 1.355 2.48 2.41 3.124 1.18.723 3.1 1.137 5.275 1.137.983.003 1.963-.086 2.93-.266a12.248 12.248 0 003.823-1.389c.98-.567 1.86-1.288 2.61-2.136 1.252-1.418 1.998-2.997 2.553-4.4h.221c1.372 0 2.215-.549 2.68-1.009.309-.293.55-.65.707-1.046l.098-.288ZM13.983 11.078h2.119a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.119a.185.185 0 00-.185.185v1.888c0 .102.083.185.185.185m-2.954 0h2.118a.186.186 0 00.186-.185V9.006a.186.186 0 00-.186-.186h-2.118a.185.185 0 00-.185.185v1.888c0 .102.082.185.185.185m-2.93 0h2.12a.185.185 0 00.184-.185V9.006a.185.185 0 00-.184-.186h-2.12a.185.185 0 00-.184.185v1.888c0 .102.083.185.185.185"
            fill="#2496ED"
          />
        </svg>
      );
    case "aws":
      return (
        <svg {...common}>
          <path d="M21.698 16.207c-2.626 1.94-6.442 2.969-9.722 2.969-4.598 0-8.74-1.7-11.87-4.526-.247-.223-.024-.527.272-.351 3.384 1.963 7.559 3.153 11.877 3.153 2.914 0 6.114-.607 9.06-1.852.439-.2.814.287.383.607zM22.792 14.961c-.336-.43-2.22-.207-3.074-.103-.255.032-.295-.192-.063-.36 1.5-1.053 3.967-.75 4.254-.399.287.36-.08 2.826-1.485 4.007-.215.184-.423.088-.327-.151.32-.79 1.03-2.57.695-2.994z" fill="#FF9900" />
          <path d="M3 12V5h2.2l1.6 4.6L8.4 5h2.2v7H9V7.6L7.6 12H6L4.6 7.6V12z" fill="var(--c-ink)" />
        </svg>
      );
    case "k8s":
      return (
        <svg {...common}>
          <path d="M23.394 15.317l-5.773 7.181a1.6 1.6 0 0 1-1.248.594l-9.261.003a1.6 1.6 0 0 1-1.247-.596l-5.776-7.18a1.583 1.583 0 0 1-.307-1.34L2.1 5.573c.108-.47.425-.864.863-1.073L11.305.513a1.606 1.606 0 0 1 1.385 0l8.345 3.985c.438.209.755.604.863 1.073l2.062 8.955c.108.47-.005.963-.308 1.34z" fill="#326CE5" />
          <circle cx="12" cy="12" r="4" fill="none" stroke="#FFFFFF" strokeWidth="1.6" />
        </svg>
      );
    case "terraform":
      return (
        <svg {...common}>
          <path d="M1.44 0v7.575l6.561 3.79V3.787zm21.12 4.227l-6.561 3.791v7.574l6.56-3.787zM8.72 4.23v7.575l6.561 3.787V8.018zm0 8.405v7.575L15.28 24v-7.578z" fill="#7B42BC" />
        </svg>
      );
  }
}

function LibrarySearch() {
  const [query, setQuery] = useState(libraryDefaultQuery);
  const [active, setActive] = useState(1);

  const results = useMemo(() => {
    const words = query.toLowerCase().split(/\s+/).filter(Boolean);
    return libraryLabs.filter((lab) => {
      const hay = `${lab.title} ${lab.track} ${lab.level}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [query]);

  const count = query.trim().toLowerCase() === libraryDefaultQuery ? libraryDefaultCount : results.length;
  const shown = results.slice(0, 3);
  const activeIndex = Math.min(active, Math.max(shown.length - 1, 0));

  return (
    <div className="relative flex w-[400px] flex-col gap-[10px] shadow-[0_24px_60px_#0A0A1473]">
      <label className="flex h-[44px] shrink-0 items-center gap-[10px] rounded-[6px] border border-line-strong bg-raised px-[14px] transition-colors focus-within:border-accent/60">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--c-ink-3)" strokeWidth="2" strokeLinecap="round" aria-hidden className="shrink-0">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          aria-label="Search labs"
          placeholder="Search 700+ labs"
          className="min-w-0 grow bg-transparent text-[14px] leading-[18px] text-ink outline-none placeholder:text-ink-4"
        />
        <span className="ml-auto shrink-0 text-[12px] leading-[16px] text-ink-3">
          {count} {count === 1 ? "lab" : "labs"}
        </span>
      </label>
      <div className="flex h-[188px] flex-col gap-[10px]">
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.length === 0 && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex h-[56px] items-center rounded-[12px] border border-line-strong bg-raised px-[14px] text-[14px] leading-[18px] text-ink-3"
            >
              No labs match “{query.trim()}” yet.
            </motion.div>
          )}
          {shown.map((lab, i) => {
            const isActive = i === activeIndex;
            return (
              <motion.div
                layout
                key={lab.title}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: EASE }}
                onPointerEnter={() => setActive(i)}
                className={
                  "flex h-[56px] shrink-0 items-center gap-[12px] rounded-[12px] border px-[14px] transition-[background-color,border-color,box-shadow] duration-200 " +
                  (isActive ? "border-accent bg-[var(--c-raised)] shadow-[0_12px_32px_#00000059]" : "border-line-strong bg-raised")
                }
              >
                <BrandIcon brand={lab.brand} />
                <div className="flex min-w-0 grow basis-0 flex-col gap-[2px]">
                  <span className="truncate text-[14px] leading-[18px] text-ink">{lab.title}</span>
                  <span className="truncate text-[12px] leading-[16px] text-ink-3">
                    {lab.track} · {lab.level} · {lab.minutes} min
                  </span>
                </div>
                {isActive ? (
                  <Link
                    href="/lab/introduction-to-jq?state=ready"
                    className="flex h-[40px] shrink-0 items-center rounded-[6px] bg-accent px-[14px] text-[12px] font-medium leading-[16px] text-on-accent transition-[filter] hover:brightness-110"
                  >
                    Launch
                  </Link>
                ) : (
                  <span className="shrink-0 text-[12px] leading-[16px] text-success">Free to read</span>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}

/** "Row · Products 1" — Labs + Lab library. */
export default function ProductsRow1() {
  return (
    <Row>
      <ProductGrid>
        <ProductCell
          className={firstCellBorder}
          backdrop="/assets/cell-labs.png"
          fitWidth={420}
          stage={<CheckMyWork />}
          icon={CellIcons.labs}
          title="Labs"
          body="A real VM with terminal, Puku editor and database. Auto-checked tasks tell you when you got it right."
          primary={{ label: "Start a free lab", href: "/lab/introduction-to-jq?state=ready" }}
          secondary={{ label: "How labs work", href: "/library" }}
        />
        <ProductCell
          backdrop="/assets/cell-library.png"
          fitWidth={440}
          stage={<LibrarySearch />}
          icon={CellIcons.library}
          title="Lab library"
          body="700+ labs across AWS, Docker, Kubernetes, Terraform and CI/CD. Every one is free to read."
          primary={{ label: "Browse labs", href: "/library" }}
          secondary={{ label: "See lab groups", href: "/library?view=groups" }}
        />
      </ProductGrid>
    </Row>
  );
}
