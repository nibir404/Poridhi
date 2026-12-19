"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check, Lock, Play } from "lucide-react";
import Link from "next/link";
import { useScreenState } from "@/components/dev/StateSwitcher";
import { MachinePill } from "@/components/app/AppShell";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { getGroup, getLabDetail, getModule } from "@/data/labgroups";
import { cn } from "@/lib/cn";
import { glowStyle } from "./logos";
import { BackCrumb } from "./parts";

const EASE = [0.22, 1, 0.36, 1] as const;
export type LabDetailState = "ready" | "running" | "no-plan";

export function LabDetails({ slug }: { slug: string }) {
  const lab = getLabDetail(slug);
  const state = useScreenState<LabDetailState>("ready");
  const group = getGroup(lab.groupSlug ?? "kubernetes-aws-devops");
  const moduleHref = `/app/lab-groups/${group.slug}/${lab.moduleSlug}?state=grid`;

  return (
    <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-8 pb-10 lg:grid-cols-[minmax(0,1fr)_400px] lg:pt-1 lg:pb-[72px]">
      <div className="flex min-w-0 flex-col gap-7">
        <BackCrumb items={[{ label: "Lab groups", href: "/app/lab-groups" }, { label: group.name, href: `/app/lab-groups/${group.slug}` }, { label: lab.module || getModule(lab.moduleSlug).name, href: moduleHref }, { label: `Lab ${String(lab.number).padStart(2, "0")}` }]} />
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, ease: EASE }} className="flex flex-col gap-[14px]">
          <h1 className="text-[30px] leading-9 font-medium tracking-[-0.03em] text-ink sm:text-[40px] sm:leading-[46px]">{lab.title}</h1>
          <div className="flex flex-wrap gap-2 text-[12px] leading-4">
            <span className="rounded-[2px] border border-success/40 px-2.5 py-1 text-success">{lab.level}</span>
            <span className="rounded-[2px] border border-line px-2.5 py-1 text-ink-3">{lab.minutes} min per lab</span>
            <span className="rounded-[2px] border border-line px-2.5 py-1 text-ink-3">{lab.tasks.length} tasks</span>
          </div>
        </motion.div>

        {/* Mobile: put the action card right under the title */}
        <div className="lg:hidden">
          <ActionColumn state={state} lab={lab} />
        </div>

        <Reveal className="flex flex-col gap-2.5">
          <h2 className="text-[18px] leading-[22px] font-medium text-ink">What happens in this lab</h2>
          <p className="text-[16px] leading-[26px] text-ink-3">{lab.summary}</p>
        </Reveal>

        <div className="flex flex-col gap-3">
          <h2 className="text-[18px] leading-[22px] font-medium text-ink">What you’ll be able to do</h2>
          <Stagger className="flex flex-col gap-3">
            {lab.outcomes.map((o) => (
              <StaggerItem key={o} className="flex gap-3">
                <Check className="mt-0.5 size-[18px] shrink-0 text-success" strokeWidth={2} />
                <span className="text-[15px] leading-[22px] text-ink">{o}</span>
              </StaggerItem>
            ))}
          </Stagger>
        </div>

        <Reveal className="overflow-hidden rounded-[2px] border border-line bg-card">
          <div className="border-b border-line px-[18px] py-[14px] font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3">TASKS · CHECKED AUTOMATICALLY</div>
          {lab.tasks.map((t, i) => (
            <motion.div
              key={t}
              initial={{ opacity: 0, x: -8 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06, duration: 0.4, ease: EASE }}
              className={cn("group flex items-center gap-[14px] px-[18px] py-[14px] transition-colors hover:bg-raised", i < lab.tasks.length - 1 && "border-b border-line")}
            >
              <span className="w-5 shrink-0 font-mono text-[12px] leading-4 text-ink-3 group-hover:text-accent">{i + 1}</span>
              <span className="text-[14px] leading-[18px] text-ink">{t}</span>
            </motion.div>
          ))}
        </Reveal>
      </div>

      <div className="hidden lg:block">
        <div className="sticky top-20">
          <ActionColumn state={state} lab={lab} />
        </div>
      </div>
    </div>
  );
}

function ActionColumn({ state, lab }: { state: LabDetailState; lab: ReturnType<typeof getLabDetail> }) {
  return (
    <div className="flex flex-col gap-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: EASE }}
        className="group relative flex h-[180px] items-center justify-center overflow-hidden rounded-[2px] border border-line bg-terminal sm:h-[200px]"
        style={glowStyle("var(--c-accent)", 0.12)}
      >
        <span className="font-mono text-[52px] leading-[78px] font-bold tracking-[-0.04em] text-ink transition-transform duration-500 group-hover:scale-105 sm:text-[64px]">{lab.thumbText}</span>
        <motion.span aria-hidden className="ml-1 h-12 w-[3px] bg-accent" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1.1, repeat: Infinity }} />
      </motion.div>

      <div className="flex justify-between rounded-[2px] border border-line bg-card px-5 py-4">
        {[
          ["Lab time", lab.labTime],
          ["Left", state === "running" ? "28h" : lab.left],
          ["Launches", state === "running" ? "1/20" : lab.launches],
        ].map(([k, v]) => (
          <div key={k} className="flex flex-col gap-1">
            <span className="text-[12px] leading-4 text-ink-3">{k}</span>
            <span className="font-mono text-[18px] leading-[22px] text-ink">{v}</span>
          </div>
        ))}
      </div>

      {state === "no-plan" ? (
        <>
          <Link href="/pricing" className="flex h-8 items-center justify-center gap-2 rounded-[4px] bg-accent text-[15px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow] hover:bg-accent-hover btn-sheen">
            <Lock className="size-[15px]" strokeWidth={2} />
            See plans to start this lab
          </Link>
          <p className="text-center text-[12px] leading-[18px] text-ink-3">The guide is free. Machines need a plan.</p>
        </>
      ) : state === "running" ? (
        <>
          <div className="flex justify-center">
            <MachinePill label="This lab · 42m left" href={`/lab/${lab.slug}?state=terminal`} />
          </div>
          <Link href={`/lab/${lab.slug}?state=terminal`} className="flex h-8 items-center justify-center gap-2 rounded-[4px] bg-success text-[15px] leading-[18px] font-medium text-on-accent transition hover:brightness-110">
            Resume lab
            <ArrowRight className="size-[15px]" strokeWidth={2} />
          </Link>
          <p className="text-center text-[12px] leading-[18px] text-ink-3">Your machine is still on. Lab time only counts while it runs.</p>
        </>
      ) : (
        <>
          <Link
            href={`/lab/${lab.slug}?state=ready`}
            className="group flex h-8 items-center justify-center gap-2 rounded-[4px] bg-accent text-[15px] leading-[18px] font-medium text-on-accent transition-[background-color,box-shadow] hover:bg-accent-hover btn-sheen"
          >
            Start lab
            <ArrowRight className="size-[15px] transition-transform group-hover:translate-x-0.5" strokeWidth={2} />
          </Link>
          <p className="text-center text-[12px] leading-[18px] text-ink-3">Lab time only counts while the VM is running.</p>
        </>
      )}

      <div className="flex flex-col gap-3 rounded-[2px] border border-line bg-card px-5 py-[18px]">
        <span className="font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3">ON THE MACHINE</span>
        <div className="flex flex-wrap gap-2">
          {lab.machine.map((m, i) => (
            <motion.span key={m} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 + i * 0.05 }} className="rounded-[2px] bg-pill px-2.5 py-1 text-[12px] leading-4 text-ink">
              {m}
            </motion.span>
          ))}
        </div>
      </div>

      <Link href={`/app/lab-groups/${lab.groupSlug ?? "kubernetes-aws-devops"}/${lab.moduleSlug}?state=lab-preview`} className="group flex items-center gap-3 rounded-[2px] border border-line bg-card px-[18px] py-[14px] text-left transition-colors hover:border-line-strong">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-[2px] bg-pill transition-colors group-hover:bg-accent group-hover:text-on-accent">
          <Play className="size-3.5 fill-current" />
        </span>
        <span className="grow basis-0 text-[14px] leading-[18px] text-ink">Walkthrough video</span>
        <span className="font-mono text-[12px] leading-4 text-ink-3">{lab.video}</span>
      </Link>
    </div>
  );
}
