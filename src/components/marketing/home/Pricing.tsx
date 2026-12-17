"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Row } from "@/components/marketing/primitives";
import { CountUp, Reveal, Spotlight, Stagger, StaggerItem } from "@/components/motion";
import { cn } from "@/lib/cn";
import { homePlans, type HomePlan } from "@/data/marketing-home-c";

const EASE = [0.22, 1, 0.36, 1] as const;

function Check({ index, className }: { index: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" aria-hidden className={cn("mt-[2px] shrink-0", className)}>
      <motion.path
        d="M20 6 9 17l-5-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: reduce ? 1 : 0 }}
        whileInView={{ pathLength: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45, ease: EASE, delay: 0.25 + index * 0.08 }}
      />
    </svg>
  );
}

function Feature({ children, index, accent }: { children: React.ReactNode; index: number; accent?: boolean }) {
  return (
    <li className={cn("flex items-start gap-[5px] text-[15px] leading-[18px]", accent ? "gap-[9px] text-accent" : "text-ink")}>
      <Check index={index} />
      <span>{children}</span>
    </li>
  );
}

function PlanCard({ plan }: { plan: HomePlan }) {
  const featured = plan.id === "hands-on";
  return (
    <Spotlight
      className={cn(
        "flex grow basis-0 flex-col gap-[22px] p-[24px] sm:p-[36px]",
        featured
          ? "border-t border-line-strong bg-[var(--c-raised)] bg-origin-border bg-[radial-gradient(circle_farthest-corner_at_80%_0%,#B0B3FC38_0%,#B0B3FC00_60%)] md:grow-[1.2] md:border-l md:border-t-0"
          : "bg-raised",
      )}
    >
      <div className="flex flex-col gap-[6px]">
        {featured ? (
          <div className="flex items-center gap-[10px]">
            <span className="text-[15px] leading-[18px] text-ink">{plan.name}</span>
            <span className="flex h-[22px] items-center rounded-full bg-accent px-[8px] text-[11px] font-semibold leading-[14px] text-on-accent">
              {plan.badge}
            </span>
          </div>
        ) : (
          <span className="text-[15px] leading-[18px] text-ink-3">{plan.name}</span>
        )}
        <div className="flex flex-wrap items-baseline gap-x-[8px]">
          <span className="text-[clamp(36px,8vw,44px)] font-medium leading-[48px] tracking-[-0.03em] text-ink">
            <CountUp value={plan.price} prefix="৳" duration={plan.price ? 1.4 : 0.4} />
          </span>
          {plan.priceNote && <span className="text-[14px] leading-[18px] text-ink-3">{plan.priceNote}</span>}
        </div>
        <span className="text-[14px] leading-[18px] text-ink-3">{plan.sub}</span>
      </div>
      <div className="h-px shrink-0 bg-line-strong" />
      <ul className="flex flex-col gap-[12px]">
        {plan.features.map((f, i) => (
          <Feature key={f} index={i}>
            {f}
          </Feature>
        ))}
        {plan.highlight && (
          <Feature index={plan.features.length} accent>
            {plan.highlight}
          </Feature>
        )}
      </ul>
      <Link
        href={plan.cta.href}
        className={cn(
          "mt-auto flex h-[44px] shrink-0 items-center justify-center rounded-[6px] text-[15px] leading-[18px] transition-[transform,background-color,border-color,filter] duration-200 hover:-translate-y-px focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          featured
            ? "bg-accent font-medium text-on-accent hover:brightness-105"
            : "border border-line-strong text-ink hover:border-[#4A4D42] hover:bg-pill",
        )}
      >
        {plan.cta.label}
      </Link>
    </Spotlight>
  );
}

export default function Pricing() {
  return (
    <Row innerClassName="flex flex-col pt-[32px] md:pt-[56px]">
      <div className="flex flex-col items-center gap-[40px] px-[20px] pb-[72px] pt-[32px] md:gap-[48px] md:px-[32px] md:pb-[120px] md:pt-[40px] xl:px-[48px]">
        <Reveal className="flex flex-col items-center gap-[18px] text-center">
          <div className="flex items-center gap-[8px]">
            <span className="size-[6px] shrink-0 rounded-[3px] bg-accent" />
            <span className="font-mono text-[12px] leading-[16px] tracking-[0.08em] text-ink-3">PRICING</span>
          </div>
          <h2 className="text-[clamp(36px,7vw,52px)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
            One plan. Every lab.
          </h2>
          <p className="max-w-[520px] text-[17px] leading-[26px] text-ink-3">
            Read everything free, forever. Pay once when you want your hands on a real machine.
          </p>
        </Reveal>
        <Stagger className="flex w-full max-w-[1000px] flex-col overflow-hidden rounded-[12px] border border-line-strong md:flex-row">
          {homePlans.map((plan) => (
            <StaggerItem key={plan.id} className={cn("flex", plan.id === "hands-on" ? "md:grow-[1.2] md:basis-0" : "md:grow md:basis-0")}>
              <PlanCard plan={plan} />
            </StaggerItem>
          ))}
        </Stagger>
      </div>
    </Row>
  );
}
