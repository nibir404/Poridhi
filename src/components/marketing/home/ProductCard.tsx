"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { Magnetic, Reveal } from "@/components/motion";
import { lineGridBg } from "@/components/marketing/primitives";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/** Design canvas for every product stage: 600 x 400 (half of the 1200 column). */
const CANVAS_W = 600;
const CANVAS_H = 400;

/**
 * The 400px "stage" on top of each product cell: line grid, dithered backdrop (parallax),
 * and an HTML mock UI drawn on a fixed 600x400 canvas that scales down to fit narrow screens.
 * `fitWidth` is the canvas width that has to stay visible (mock content width plus margins).
 */
export function ProductStage({
  backdrop,
  fitWidth = CANVAS_W,
  children,
}: {
  backdrop: string;
  fitWidth?: number;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, entry.contentRect.width / fitWidth));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [fitWidth]);

  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-30, 30]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          innerRef.current,
          { scale: 0.94, rotateX: 8, transformPerspective: 1200, transformOrigin: "50% 100%" },
          {
            scale: 1,
            rotateX: 0,
            ease: "none",
            scrollTrigger: { trigger: ref.current, start: "top bottom", end: "center center", scrub: 0.6 },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div
      ref={ref}
      className={cn("relative shrink-0 overflow-hidden border-b border-line-strong", lineGridBg)}
      // Height follows the canvas scale without waiting for JS (cqw of the cell container).
      style={{ height: `min(${CANVAS_H}px, calc(100cqw * ${CANVAS_H / fitWidth}))` }}
    >
      <motion.div aria-hidden style={{ y }} className="absolute inset-x-0 -inset-y-[30px]">
        <Image src={backdrop} alt="" fill sizes="(min-width: 1024px) 600px, 100vw" className="object-cover" />
      </motion.div>
      <div
        className="absolute left-1/2 top-1/2"
        style={{ width: CANVAS_W, height: CANVAS_H, transform: `translate(-50%, -50%) scale(${scale})` }}
      >
        <div ref={innerRef} className="relative flex size-full flex-col items-center justify-center">
          {children}
        </div>
      </div>
    </div>
  );
}

type CTA = { label: string; href: string };

/** Icon + title + copy + two buttons under each stage. */
export function ProductCellBody({
  icon,
  title,
  body,
  primary,
  secondary,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  primary: CTA;
  secondary: CTA;
}) {
  return (
    <Reveal className="flex flex-col items-center gap-[12px] px-[20px] pb-[44px] pt-[36px] md:px-[40px]">
      <div className="flex items-center gap-[10px]">
        {icon}
        <h3 className="text-[22px] font-medium leading-[28px] tracking-[-0.015em] text-ink">{title}</h3>
      </div>
      <p className="w-full max-w-[380px] text-center text-[15px] leading-[23px] text-ink-3">{body}</p>
      <div className="flex flex-wrap justify-center gap-[8px] pt-[8px]">
        <Magnetic>
          <Link
            href={primary.href}
            className="flex h-[40px] items-center rounded-[6px] bg-accent px-[16px] text-[14px] font-medium leading-[18px] text-on-accent transition-[filter,transform] duration-200 hover:-translate-y-px hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {primary.label}
          </Link>
        </Magnetic>
        <Link
          href={secondary.href}
          className="flex h-[40px] items-center rounded-[6px] border border-line-strong bg-raised px-[16px] text-[14px] leading-[18px] text-ink transition-[border-color,background-color,transform] duration-200 hover:-translate-y-px hover:border-[#4A4D42] hover:bg-pill focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          {secondary.label}
        </Link>
      </div>
    </Reveal>
  );
}

/** One half of a product row: stage on top, copy below. */
export function ProductCell({
  backdrop,
  fitWidth,
  stage,
  className,
  ...body
}: {
  backdrop: string;
  fitWidth?: number;
  stage: React.ReactNode;
  className?: string;
} & React.ComponentProps<typeof ProductCellBody>) {
  return (
    <div className={cn("flex min-w-0 flex-col [container-type:inline-size]", className)}>
      <ProductStage backdrop={backdrop} fitWidth={fitWidth}>
        {stage}
      </ProductStage>
      <ProductCellBody {...body} />
    </div>
  );
}

/** Wrapper for the two cells in a product row; stacks below lg. */
export function ProductGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 lg:grid-cols-2">{children}</div>;
}

/** Shared border classes for the first (left) cell of a row. */
export const firstCellBorder = "border-b border-line-strong lg:border-b-0 lg:border-r";

/* Section title icons (20px, ink, 1.8 stroke) — inlined from the Paper export. */
const iconProps = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  className: "shrink-0 text-ink",
  "aria-hidden": true,
};

export const CellIcons = {
  labs: (
    <svg {...iconProps}>
      <rect x="3" y="4" width="18" height="16" rx="2" />
      <path d="M7 9l3 3-3 3M13 15h4" />
    </svg>
  ),
  library: (
    <svg {...iconProps}>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </svg>
  ),
  exam: (
    <svg {...iconProps}>
      <path d="M9 3h6l1 2h3v16H5V5h3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  interview: (
    <svg {...iconProps}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  ),
};
