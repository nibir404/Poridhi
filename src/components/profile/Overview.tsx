"use client";

import { ClipboardCheck, ListChecks, SquareTerminal } from "lucide-react";
import { Button, Progress } from "@/components/ui";
import { CountUp, Stagger, StaggerItem } from "@/components/motion";
import { inProgress, profileStats, recentActivity, type ActivityKind } from "@/data/profile";
import { cn } from "@/lib/cn";
import { CourseMark, CourseTile } from "./logos";

const activityIcon: Record<ActivityKind, React.ElementType> = { lab: SquareTerminal, exam: ClipboardCheck, quiz: ListChecks };

export function Overview() {
  return (
    <div className="flex flex-col gap-4 pt-8">
      <Stagger className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {profileStats.map((s) => (
          <StaggerItem key={s.label} className="group flex flex-col gap-3 rounded-[2px] border border-line bg-card p-4 transition-colors hover:border-line-strong sm:p-5">
            <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-4 uppercase">{s.label}</span>
            <span className="flex items-baseline gap-1.5">
              <CountUp value={s.value} suffix={"suffix" in s ? s.suffix : ""} className="text-[24px] leading-8 font-medium tracking-[-0.02em] text-ink sm:text-[28px]" />
              {"unit" in s && <span className="text-[13px] leading-4 text-ink-3">{s.unit}</span>}
            </span>
          </StaggerItem>
        ))}
      </Stagger>

      <div className="flex flex-col items-start gap-4 lg:flex-row">
        {/* In progress */}
        <section className="w-full rounded-[2px] border border-line bg-card lg:flex-[3]">
          <header className="flex items-center justify-between border-b border-line px-4 py-4 sm:px-5">
            <h2 className="text-[14px] leading-5 font-medium text-ink">In progress</h2>
            <span className="font-mono text-[11px] leading-[14px] tracking-[0.06em] text-ink-4">{inProgress.length}</span>
          </header>
          <Stagger>
            {inProgress.map((c, i) => (
              <StaggerItem key={c.title} className={cn("group flex flex-wrap items-center gap-4 p-4 sm:flex-nowrap sm:gap-5 sm:p-5", i < inProgress.length - 1 && "border-b border-line")}>
                <CourseTile course={c.course} w={72} h={48} mark={28} className="transition-transform duration-300 group-hover:scale-[1.04]" />
                <div className="flex min-w-0 flex-1 flex-col gap-[10px]">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="truncate text-[14px] leading-5 font-medium text-ink">{c.title}</span>
                    <span className="font-mono text-[12px] leading-4 text-ink-2">{c.pct}%</span>
                  </div>
                  <Progress value={c.pct} />
                  <span className="text-[12px] leading-4 text-ink-3">{c.module}</span>
                </div>
                <div className="w-full sm:w-auto [&>span]:flex [&>span>a]:flex-1">
                  <Button href={c.href} variant={c.primary ? "primary" : "secondary"} className={cn(!c.primary && "text-ink")}>
                    Continue
                  </Button>
                </div>
              </StaggerItem>
            ))}
          </Stagger>
        </section>

        {/* Recent activity */}
        <section className="w-full rounded-[2px] border border-line bg-card lg:flex-[2]">
          <header className="flex items-center border-b border-line px-4 py-4 sm:px-5">
            <h2 className="text-[14px] leading-5 font-medium text-ink">Recent activity</h2>
          </header>
          <Stagger className="flex flex-col py-2" gap={0.05}>
            {recentActivity.map((a) => {
              const Icon = activityIcon[a.kind];
              return (
                <StaggerItem key={a.title} className="flex items-center gap-3 px-4 py-[10px] transition-colors hover:bg-raised/50 sm:px-5">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-[2px] bg-raised text-ink-2">
                    <Icon className="size-4" strokeWidth={2} />
                  </span>
                  <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
                    <span className="truncate text-[13px] leading-[18px] text-ink">{a.title}</span>
                    <span className="flex items-center gap-1.5 text-[12px] leading-4 text-ink-3">
                      <CourseMark course={a.course} size={a.course === "linux" ? 16 : 16} />
                      <span className="truncate">{a.meta}</span>
                    </span>
                  </div>
                  <span className="shrink-0 font-mono text-[11px] leading-[14px] text-ink-4">{a.when}</span>
                </StaggerItem>
              );
            })}
          </Stagger>
        </section>
      </div>
    </div>
  );
}
