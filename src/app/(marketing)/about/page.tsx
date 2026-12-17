import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DemoStage } from "@/components/marketing-pages/DemoStage";
import { CtaBand, PRow, SectionHead, dotGrid } from "@/components/marketing-pages/primitives";
import { Ticker } from "@/components/marketing-pages/Ticker";
import { Reveal, Spotlight, Stagger, StaggerItem } from "@/components/motion";
import { aboutStats, audiences, positioning, principles, team, timeline } from "@/data/marketing";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMeta({ title: "About", description: "Infrastructure, learned on a real machine. Poridhi is a hands-on lab platform from Dhaka for DevOps, cloud and systems engineers.", path: "/about" });

export default function AboutPage() {
  return (
    <>
      {/* Header */}
      <PRow innerClassName={cn("flex flex-col gap-5 px-4 pt-16 pb-14 sm:px-6 lg:px-14 lg:pt-24 lg:pb-[72px]", dotGrid)}>
        <Reveal className="flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <span className="size-[6px] bg-accent" />
            <span className="font-mono text-[12px] leading-4 tracking-[0.08em] text-ink-3">ABOUT PORIDHI</span>
          </div>
          <h1 className="max-w-[860px] text-[38px] leading-[44px] font-medium tracking-[-0.03em] text-balance text-ink sm:text-[48px] sm:leading-[54px] lg:text-[56px] lg:leading-[62px]">
            Infrastructure, learned on a real machine.
          </h1>
          <p className="max-w-[640px] text-[17px] leading-[26px] text-ink-3">A hands-on lab platform from Dhaka. Read free. Launch a VM when you&apos;re ready.</p>
        </Reveal>
      </PRow>

      {/* Stats */}
      <PRow innerClassName="grid grid-cols-2 lg:grid-cols-4">
        {aboutStats.map((s, i) => (
          <Reveal
            key={s.label}
            delay={i * 0.06}
            className={cn("flex flex-col gap-[6px] border-line-strong px-4 py-8 sm:px-10", i % 2 === 0 && "border-r", i < 2 && "border-b lg:border-b-0", i === 1 && "lg:border-r", i === 3 && "lg:border-r-0")}
          >
            <Ticker value={s.value} decimals={s.decimals} suffix={s.suffix} from={s.from} className={cn("text-[28px] leading-[34px] font-medium tracking-[-0.02em] sm:text-[32px] sm:leading-[38px]", s.accent ? "text-accent" : "text-ink")} />
            <span className="text-[13px] leading-[18px] text-ink-3">{s.label}</span>
          </Reveal>
        ))}
      </PRow>

      {/* Product visual */}
      <PRow innerClassName="flex flex-col gap-5 px-3 py-12 sm:px-10" innerStyle={{ backgroundImage: "radial-gradient(ellipse 60% 50% at 50% 0%, color-mix(in srgb, var(--c-accent) 12%, transparent) 0%, #00000000 100%)" }}>
        <div className="flex items-center justify-between gap-4 px-1 sm:px-4">
          <span className="text-[15px] leading-[18px] text-ink-2">One screen: guide, machine, editor.</span>
          <Link href="/library" className="group flex shrink-0 items-center gap-1 text-[14px] leading-[18px] text-accent">
            Try a free lab <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <DemoStage backdrop="/assets/marketing-pages/about-backdrop.png" color="#C9CBFF" shadow="#14143C66" className="rounded-[20px]! sm:py-14! lg:h-auto! lg:py-14!">
          <Image src="/assets/marketing-pages/about-workspace.webp" alt="Poridhi lab workspace: guide, terminal and editor on one screen" width={1006} height={620} className="h-[620px] w-[1000px] object-cover object-left" />
        </DemoStage>
      </PRow>

      {/* Positioning */}
      <PRow innerClassName="flex flex-col pb-12 lg:pb-0">
        <SectionHead eyebrow="Where we fit" title="Not a course. Not a sandbox." size="lg" className="lg:pb-8" />
        <Stagger className="mx-4 grid grid-cols-1 overflow-hidden rounded-[16px] border border-line-strong sm:mx-6 md:grid-cols-3 xl:mx-0">
          {positioning.map((p, i) => (
            <StaggerItem key={p.k} className={cn("group flex flex-col gap-[10px] p-6 transition-colors sm:p-7", i < 2 && "border-b border-line-strong md:border-r md:border-b-0", p.us ? "bg-accent-tint" : "hover:bg-raised/60")}>
              <span className={cn("font-mono text-[11px] leading-[14px] tracking-[0.08em]", p.us ? "text-accent" : "text-ink-4")}>{p.k}</span>
              <span className={cn("text-[22px] leading-7 tracking-[-0.01em]", p.us ? "text-ink" : "text-ink-3")}>{p.v}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </PRow>

      {/* Principles */}
      <PRow innerClassName="flex flex-col">
        <SectionHead eyebrow="What we believe" title="Four rules." />
        <Stagger className="grid grid-cols-1 border-t border-line-strong sm:grid-cols-2 lg:grid-cols-4">
          {principles.map((p, i) => (
            <StaggerItem
              key={p.t}
              className={cn(
                "group flex flex-col gap-[10px] border-line-strong px-4 pt-8 pb-10 transition-colors hover:bg-raised/50 sm:px-7",
                "border-b sm:[&:nth-child(odd)]:border-r lg:border-b-0 lg:border-r lg:last:border-r-0",
                i >= 2 && "sm:border-b-0",
              )}
            >
              <span className="font-mono text-[12px] leading-4 text-accent">{String(i + 1).padStart(2, "0")}</span>
              <span className="text-[17px] leading-[22px] font-medium text-ink">{p.t}</span>
              <span className="text-[14px] leading-[21px] text-ink-3">{p.b}</span>
            </StaggerItem>
          ))}
        </Stagger>
      </PRow>

      {/* Who it's for */}
      <PRow innerClassName="flex flex-col">
        <SectionHead eyebrow="Who it's for" title="Built for people who get paged." className="lg:pb-6" />
        <Stagger className="grid grid-cols-1 gap-5 px-4 pb-14 sm:grid-cols-3 sm:px-6 lg:px-14">
          {audiences.map((a) => (
            <StaggerItem key={a.t}>
              <Link href={a.href} className="group block">
                <Spotlight className="flex flex-col gap-[14px] rounded-[12px] border border-line-strong bg-raised p-6 transition-[border-color,transform] duration-300 group-hover:-translate-y-1 group-hover:border-ink-4">
                  <div className="relative h-[120px] overflow-hidden rounded-[8px] border border-line-strong">
                    <Image src={a.img} alt="" fill sizes="(min-width: 640px) 33vw, 100vw" className="object-cover transition-transform duration-700 ease-out group-hover:scale-110" />
                  </div>
                  <span className="text-[17px] leading-[22px] font-medium text-ink">{a.t}</span>
                  <span className={cn("flex items-center gap-1 font-mono text-[11px] leading-[14px]", a.tone)}>
                    {a.cta}
                    <ArrowRight className="size-3 -translate-x-1 opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100" />
                  </span>
                </Spotlight>
              </Link>
            </StaggerItem>
          ))}
        </Stagger>
      </PRow>

      {/* Timeline */}
      <PRow innerClassName="flex flex-col">
        <SectionHead eyebrow="How we got here" title="Five years, one idea." className="lg:pb-10" />
        <div className="no-scrollbar overflow-x-auto px-4 pb-16 sm:px-6 lg:px-14">
          <Stagger gap={0.12} className="relative flex min-w-[640px]">
            <div aria-hidden className="absolute top-[6px] right-0 left-0 h-px bg-line-strong" />
            {timeline.map((t) => (
              <StaggerItem key={t.y} className="relative flex grow basis-0 flex-col gap-[10px] pr-5 last:pr-0">
                <span className={cn("size-[13px] rounded-[7px] border-2", t.now ? "border-accent bg-accent shadow-[0_0_0_5px_#B0B3FC40]" : "border-ink-3 bg-page")}>
                  {t.now && <span className="block size-full animate-ping rounded-full bg-accent/60" />}
                </span>
                <span className={cn("font-mono text-[13px] leading-4", t.now ? "text-accent" : "text-ink-3")}>{t.y}</span>
                <span className="text-[15px] leading-[18px] font-medium text-ink">{t.t}</span>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </PRow>

      {/* Team */}
      <PRow innerClassName="flex flex-col">
        <SectionHead
          eyebrow="Team"
          title="Engineers who've been on call."
          aside={
            <Link href="/contact" className="group flex items-center gap-1 text-[14px] leading-[18px] text-accent">
              We&apos;re hiring <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          }
        />
        <Stagger className="grid grid-cols-2 gap-5 px-4 pb-14 sm:px-6 lg:grid-cols-4 lg:px-14">
          {team.map((m) => (
            <StaggerItem key={m.name} className="group flex flex-col gap-3">
              <div
                className="relative flex h-[160px] items-center justify-center overflow-hidden rounded-[12px] border border-line-strong bg-raised transition-[border-color] duration-300 group-hover:border-ink-4 sm:h-[200px]"
                style={{ backgroundImage: `radial-gradient(ellipse 80% 70% at 50% 110%, ${m.hue}33 0%, transparent 70%), radial-gradient(circle, color-mix(in_oklab,var(--color-ink)_7%,transparent) 1px, transparent 1.5px)`, backgroundSize: "auto, 16px 16px" }}
              >
                <span className="flex size-16 items-center justify-center rounded-[16px] border-2 text-[22px] font-medium text-ink transition-transform duration-500 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover:scale-110 sm:size-[72px]" style={{ borderColor: m.hue, backgroundColor: "var(--c-raised)", boxShadow: `${m.hue}26 0 0 40px` }}>
                  {m.initials}
                </span>
              </div>
              <div className="flex flex-col gap-[2px]">
                <span className="text-[15px] leading-[18px] font-medium text-ink">{m.name}</span>
                <span className="text-[13px] leading-4 text-ink-3">{m.role}</span>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </PRow>

      <CtaBand />
    </>
  );
}
