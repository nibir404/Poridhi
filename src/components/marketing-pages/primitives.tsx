import Link from "next/link";
import { cn } from "@/lib/cn";
import { Magnetic, Reveal } from "@/components/motion";

/**
 * Layout primitives for the secondary marketing pages (M04–M15).
 * Mirrors the Paper structure: a full-width band with a bottom hairline holding a
 * centred 1200px column with side hairlines (var(--c-line-strong)). Below 1200px the column
 * goes full width and the side lines drop.
 */
export function PRow({
  children,
  className,
  innerClassName,
  innerStyle,
  border = true,
  as: Tag = "section",
  id,
}: {
  children: React.ReactNode;
  className?: string;
  innerClassName?: string;
  innerStyle?: React.CSSProperties;
  border?: boolean;
  as?: "section" | "div" | "header";
  id?: string;
}) {
  return (
    <Tag id={id} className={cn("flex justify-center", border && "border-b border-line-strong", className)}>
      <div style={innerStyle} className={cn("relative w-full max-w-[1200px] min-w-0 xl:border-x xl:border-line-strong", innerClassName)}>
        {children}
      </div>
    </Tag>
  );
}

/** Paper dot-grid backgrounds (1px dots). */
export const dotGrid = "bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-ink)_8%,transparent)_1px,transparent_1.5px)] bg-[length:24px_24px]";
export const dotGridFine = "bg-[radial-gradient(circle,color-mix(in_oklab,var(--color-ink)_6%,transparent)_1px,transparent_1.5px)] bg-[length:16px_16px]";

/** Horizontal page gutter used by every row: 16 → 24 → 48 (design). */
export const gutter = "px-4 sm:px-6 lg:px-12";

/* ---------------------------------- Buttons --------------------------------- */
/* Marketing buttons: 40px tall, 6px radius, 15px label. */

export function MButton({
  href = "#",
  variant = "secondary",
  children,
  className,
  magnetic,
}: {
  href?: string;
  variant?: "primary" | "secondary";
  children: React.ReactNode;
  className?: string;
  magnetic?: boolean;
}) {
  const el = (
    <Link
      href={href}
      className={cn(
        "group inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-[6px] px-5 text-[15px] leading-[18px] whitespace-nowrap transition-[background-color,border-color,box-shadow,transform] duration-200 active:scale-[0.97]",
        variant === "primary"
          ? "bg-accent font-medium text-on-accent hover:bg-accent-hover btn-sheen"
          : "border border-line-strong bg-raised text-ink hover:border-ink-4 hover:bg-pill",
        className,
      )}
    >
      {children}
    </Link>
  );
  return magnetic ? <Magnetic>{el}</Magnetic> : el;
}

/* ------------------------------- Headers ------------------------------------ */

export function CenteredHero({
  title,
  lead,
  children,
  className,
}: {
  title: React.ReactNode;
  lead?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <PRow innerClassName={cn("flex flex-col items-center gap-5 pt-16 pb-14 text-center sm:pt-24 sm:pb-[72px]", gutter, dotGrid, className)}>
      <Reveal as="div" className="flex flex-col items-center gap-5">
        <h1 className="max-w-[900px] text-[40px] leading-[44px] font-medium tracking-[-0.035em] text-balance text-ink sm:text-[52px] sm:leading-[56px] lg:text-[64px] lg:leading-[68px]">
          {title}
        </h1>
        {lead && <p className="max-w-[600px] text-[17px] leading-[26px] text-ink-3 sm:text-[19px] sm:leading-[28px]">{lead}</p>}
      </Reveal>
      {children && (
        <Reveal delay={0.1} className="flex flex-wrap justify-center gap-3 pt-2">
          {children}
        </Reveal>
      )}
    </PRow>
  );
}

/** Left-aligned page header (Lab library, About, FAQ, legal…). */
export function PageHeader({
  eyebrow,
  title,
  lead,
  aside,
  className,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lead?: React.ReactNode;
  aside?: React.ReactNode;
  className?: string;
}) {
  return (
    <PRow innerClassName={cn("flex flex-col gap-6 pt-14 pb-12 lg:flex-row lg:items-end lg:justify-between lg:pt-[72px]", gutter, dotGrid, className)}>
      <Reveal className="flex max-w-[640px] flex-col gap-[14px]">
        {eyebrow && <span className="font-mono text-[12px] leading-4 tracking-[0.1em] text-ink-3 uppercase">{eyebrow}</span>}
        <h1 className="text-[40px] leading-[44px] font-medium tracking-[-0.035em] text-ink sm:text-[52px] sm:leading-[56px]">{title}</h1>
        {lead && <p className="max-w-[520px] text-[17px] leading-[26px] text-ink-3">{lead}</p>}
      </Reveal>
      {aside && <Reveal delay={0.1} className="w-full lg:w-auto">{aside}</Reveal>}
    </PRow>
  );
}

/* ---------------------------------- CTA band -------------------------------- */

export function CtaBand({
  title = "Your first lab is one click away",
  lead = "Read it free now. Launch the VM when you're ready.",
  primary = { label: "Start a free lab", href: "/start" },
  secondary = { label: "See pricing", href: "/pricing" },
}: {
  title?: string;
  lead?: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <PRow
      innerClassName={cn("flex flex-col items-center gap-6 py-20 text-center sm:py-[120px]", gutter)}
      innerStyle={{
        background:
          "radial-gradient(at 50% 130%, rgba(176,179,252,0.3) 0%, rgba(176,179,252,0) 60%), radial-gradient(circle, color-mix(in_oklab,var(--color-ink)_8%,transparent) 1px, transparent 1.5px) 0 0 / 24px 24px",
      }}
    >
      <Reveal className="flex flex-col items-center gap-6">
        <h2 className="max-w-[760px] text-[34px] leading-[38px] font-medium tracking-[-0.03em] text-balance text-ink sm:text-[44px] sm:leading-[48px] lg:text-[52px] lg:leading-[56px]">{title}</h2>
        <p className="text-[17px] leading-[22px] text-ink-3">{lead}</p>
        <div className="flex flex-wrap justify-center gap-3">
          <MButton href={primary.href} variant="primary" magnetic className="px-[18px]">
            {primary.label}
          </MButton>
          <MButton href={secondary.href} className="px-[18px]">
            {secondary.label}
          </MButton>
        </div>
      </Reveal>
    </PRow>
  );
}

/* ---------------------------------- Feature columns ------------------------- */

export function FeatureColumns({
  items,
}: {
  items: { visual: React.ReactNode; index?: string; title: string; body: string }[];
}) {
  return (
    <PRow innerClassName="grid grid-cols-1 md:grid-cols-3">
      {items.map((it, i) => (
        <Reveal
          key={it.title}
          delay={i * 0.08}
          className={cn(
            "group flex flex-col gap-3 p-6 sm:p-12 md:p-6 lg:p-12",
            i < items.length - 1 && "border-b border-line-strong md:border-r md:border-b-0",
          )}
        >
          <div className="mb-6 w-full max-w-[320px] overflow-hidden rounded-[12px] border border-line-strong bg-window transition-[border-color,transform] duration-300 group-hover:-translate-y-0.5 group-hover:border-ink-4">
            {it.visual}
          </div>
          {it.index && <span className="font-mono text-[12px] leading-4 text-accent">{it.index}</span>}
          <h3 className="text-[20px] leading-5 font-medium text-ink">{it.title}</h3>
          <p className="text-[15px] leading-[22px] text-ink-3">{it.body}</p>
        </Reveal>
      ))}
    </PRow>
  );
}

/* ---------------------------------- Icons ----------------------------------- */

export function CoinIcon({ size = 14, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={cn("shrink-0", className)} aria-hidden>
      <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" className="text-warning" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M18.09 10.37A6 6 0 1 1 10.34 18M7 6h1v4M16.71 13.88l.7.71-2.82 2.82" fill="none" stroke="currentColor" className="text-warning" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Eyebrow (6px accent square + mono caps) and section title. */
export function SectionHead({ eyebrow, title, aside, className, size = "md" }: { eyebrow: string; title: React.ReactNode; aside?: React.ReactNode; className?: string; size?: "md" | "lg" }) {
  return (
    <div className={cn("flex flex-col gap-4 px-4 pt-12 pb-8 sm:flex-row sm:items-end sm:justify-between sm:px-6 lg:px-14 lg:pt-14", className)}>
      <Reveal className="flex flex-col gap-[14px]">
        <div className="flex items-center gap-2">
          <span className="size-[6px] shrink-0 bg-accent" />
          <span className="font-mono text-[12px] leading-4 tracking-[0.08em] text-ink-3 uppercase">{eyebrow}</span>
        </div>
        <h2 className={cn("font-medium text-ink", size === "lg" ? "text-[30px] leading-[36px] tracking-[-0.025em] sm:text-[40px] sm:leading-[46px]" : "text-[26px] leading-[32px] tracking-[-0.02em] sm:text-[32px] sm:leading-[38px]")}>{title}</h2>
      </Reveal>
      {aside}
    </div>
  );
}
