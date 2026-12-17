"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, Download, Flame, Lock, NotebookText, Sparkle, SquareTerminal, Check } from "lucide-react";
import { useCallback, useState } from "react";
import { Stagger, StaggerItem } from "@/components/motion";
import { certificates, earnedBadges, lockedBadges, type BadgeIcon } from "@/data/profile";
import { CourseTile } from "./logos";
import { Toast } from "./primitives";

const badgeIcon: Record<BadgeIcon, React.ElementType> = { terminal: SquareTerminal, flame: Flame, sparkle: Sparkle, notebook: NotebookText, clock: Clock };

function SectionTitle({ title, meta }: { title: string; meta: string }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <h2 className="text-[15px] leading-5 font-medium text-ink">{title}</h2>
      <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-4">{meta}</span>
    </div>
  );
}

/** Earned badge: tilts toward the cursor. */
function EarnedBadge({ title, date, icon }: { title: string; date: string; icon: BadgeIcon }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const Icon = badgeIcon[icon];
  return (
    <motion.div
      onPointerMove={(e) => {
        if (e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        setTilt({ x: ((e.clientY - r.top) / r.height - 0.5) * -10, y: ((e.clientX - r.left) / r.width - 0.5) * 10 });
      }}
      onPointerLeave={() => setTilt({ x: 0, y: 0 })}
      animate={{ rotateX: tilt.x, rotateY: tilt.y }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      style={{ transformPerspective: 600 }}
      className="group flex h-full flex-col items-center gap-3 rounded-[2px] border border-line bg-card px-3 pt-6 pb-5 text-center transition-colors hover:border-line-strong"
    >
      <span className="flex size-11 items-center justify-center rounded-full border border-line text-ink-2 transition-[color,border-color,box-shadow] duration-300 group-hover:border-accent/40 group-hover:text-accent group- btn-sheen">
        <Icon className="size-5" strokeWidth={1.8} />
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-[13px] leading-4 font-medium text-ink">{title}</span>
        <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-4">{date}</span>
      </span>
    </motion.div>
  );
}

function LockedBadge({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="relative flex h-full flex-col items-center gap-3 overflow-hidden rounded-[2px] border border-line bg-card px-3 pt-6 pb-5 text-center">
      {/* shimmer sweep */}
      <span aria-hidden className="pointer-events-none absolute inset-0 animate-shimmer bg-[linear-gradient(110deg,transparent_35%,rgb(238_238_229/0.04)_50%,transparent_65%)] bg-[length:200%_100%]" />
      <div className="flex flex-col items-center gap-3 opacity-55">
        <span className="flex size-11 items-center justify-center rounded-full border border-dashed border-line text-ink-3">
          <Lock className="size-[18px]" strokeWidth={1.8} />
        </span>
        <span className="flex flex-col gap-1">
          <span className="text-[13px] leading-4 font-medium text-ink-2">{title}</span>
          <span className="text-[12px] leading-4 text-ink-3">{hint}</span>
        </span>
      </div>
    </div>
  );
}

export function Achievements() {
  const [downloaded, setDownloaded] = useState<string | null>(null);
  const close = useCallback(() => setDownloaded(null), []);
  return (
    <div className="flex flex-col gap-4 pt-8">
      <SectionTitle title="Badges" meta={`${earnedBadges.length} OF ${earnedBadges.length + lockedBadges.length} EARNED`} />
      <Stagger className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {earnedBadges.map((b) => (
          <StaggerItem key={b.title}>
            <EarnedBadge {...b} />
          </StaggerItem>
        ))}
      </Stagger>
      <Stagger className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
        {lockedBadges.map((b) => (
          <StaggerItem key={b.title}>
            <LockedBadge {...b} />
          </StaggerItem>
        ))}
      </Stagger>

      <div className="pt-6">
        <SectionTitle title="Certificates" meta={`${certificates.length} ISSUED`} />
      </div>
      <Stagger className="rounded-[2px] border border-line bg-card">
        {certificates.map((c, i) => (
          <StaggerItem key={c.title} className={i < certificates.length - 1 ? "border-b border-line" : ""}>
            <div className="group flex flex-wrap items-center gap-4 px-4 py-4 sm:flex-nowrap sm:px-5">
              <CourseTile course="linux" w={56} h={40} mark={24} className="transition-transform duration-300 group-hover:-rotate-2" />
              <div className="flex min-w-0 flex-1 basis-[180px] flex-col gap-[2px]">
                <Link href={`/verify?id=${c.id}`} className="text-[14px] leading-5 font-medium text-ink transition-colors hover:text-accent">
                  {c.title}
                </Link>
                <span className="text-[13px] leading-4 text-ink-3">{c.issued}</span>
              </div>
              <motion.button
                whileTap={{ scale: 0.97 }}
                onClick={() => setDownloaded(c.title)}
                className="group/dl flex h-8 w-full shrink-0 items-center justify-center gap-2 rounded-[4px] border border-line px-3 text-[13px] text-ink transition-colors hover:border-line-strong hover:bg-raised sm:w-auto"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.span key={downloaded === c.title ? "y" : "n"} className="flex" initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.5 }} transition={{ type: "spring", stiffness: 600, damping: 30 }}>
                    {downloaded === c.title ? <Check className="size-3.5 text-success" /> : <Download className="size-3.5 text-ink-2 transition-transform duration-150 group-hover/dl:translate-y-px" strokeWidth={1.8} />}
                  </motion.span>
                </AnimatePresence>
                Download
              </motion.button>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      <Toast open={!!downloaded} onClose={close} duration={3000}>
        Certificate downloaded <span className="text-ink-3">· PDF</span>
      </Toast>
    </div>
  );
}
