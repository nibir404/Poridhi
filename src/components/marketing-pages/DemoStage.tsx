"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * Renders a fixed-size product mock (design pixels) and scales it down to fit its container.
 * Keeps the 1:1 Paper layout at every width without reflowing the mock.
 */
export function ScaledFrame({ width, height, children, className, max = 1 }: { width: number; height: number; children: React.ReactNode; className?: string; max?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(max);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(Math.min(max, e.contentRect.width / width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, [width, max]);
  return (
    <div ref={ref} className={cn("relative w-full", className)} style={{ height: height * scale }}>
      <div className="absolute top-0 left-1/2 origin-top" style={{ width, height, transform: `translateX(-50%) scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}

/**
 * The coloured pixel-art stage (exam / interview). GSAP ScrollTrigger scrubs the
 * window from a tilted, pushed-back pose to flat as it scrolls through, with a
 * slow parallax on the backdrop.
 */
export function DemoStage({ backdrop, color, shadow, children, className }: { backdrop: string; color: string; shadow: string; children: React.ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          "[data-stage-window]",
          { rotateX: 14, scale: 0.9, y: 60, opacity: 0.6 },
          { rotateX: 0, scale: 1, y: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 95%", end: "top 25%", scrub: 0.6 } },
        );
        gsap.fromTo("[data-stage-bg]", { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
        gsap.from("[data-stage-item]", { opacity: 0, x: -8, stagger: 0.08, duration: 0.5, ease: "power2.out", scrollTrigger: { trigger: root.current, start: "top 40%" } });
      });
      return () => mm.revert();
    },
    { scope: root },
  );
  return (
    <div ref={root} className={cn("relative flex w-full items-center justify-center overflow-hidden rounded-[16px] px-3 py-8 sm:rounded-[24px] sm:px-[6%] sm:py-[90px] lg:h-[800px] lg:py-0", className)} style={{ backgroundColor: color, perspective: 1400 }}>
      <div data-stage-bg className="absolute inset-0">
        <Image src={backdrop} alt="" fill sizes="(min-width: 1200px) 1200px, 100vw" className="object-cover" />
      </div>
      <div data-stage-window className="relative w-full max-w-[1000px] will-change-transform" style={{ transformOrigin: "50% 100%" }}>
        <div className="overflow-hidden rounded-[8px] sm:rounded-[12px]" style={{ boxShadow: `${shadow} 0px 30px 80px` }}>
          <ScaledFrame width={1000} height={620}>
            {children}
          </ScaledFrame>
        </div>
      </div>
    </div>
  );
}
