"use client";

import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Stagger, StaggerItem } from "@/components/motion";
import { Logo, SOCIAL } from "./icons";

const columns = [
  {
    title: "Labs",
    links: [
      { label: "Lab library", href: "/library" },
      { label: "Lab groups", href: "/library?view=groups" },
      { label: "Free labs", href: "/library?price=free" },
      { label: "Playgrounds", href: "/library?type=playground" },
    ],
  },
  {
    title: "Prove your skills",
    links: [
      { label: "AI exam", href: "/ai-exam" },
      { label: "AI interview", href: "/ai-interview" },
      { label: "Leaderboard", href: "/leaderboard" },
      { label: "Verify a certificate", href: "/verify" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "Pricing", href: "/pricing" },
      { label: "About us", href: "/about" },
      { label: "FAQ", href: "/faq" },
      { label: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy" },
      { label: "Terms of Service", href: "/terms" },
      { label: "Refund policy", href: "/refund" },
    ],
  },
];

const frame = "relative w-full max-w-[1200px] min-w-0 xl:border-x xl:border-line-strong";

export function SiteFooter() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const y = useTransform(scrollYProgress, [0, 1], [90, 0]);
  const glow = useTransform(scrollYProgress, [0, 1], [0.3, 1]);

  return (
    <footer id="site-footer" className="bg-[var(--c-frame)]">
      {/* Wordmark (300 tall, 330px "Poridhi" sinking under a fade). */}
      <div ref={ref} className="flex justify-center">
        <motion.div
          style={{ opacity: glow }}
          className={`${frame} flex h-[clamp(120px,21vw,300px)] items-end justify-center overflow-hidden [background-image:radial-gradient(ellipse_65%_60%_at_50%_100%,#B0B3FC30_0%,#B0B3FC12_45%,#B0B3FC00_100%)]`}
        >
          <motion.div style={{ y }} aria-hidden className="mb-[-0.36em] text-[clamp(96px,23vw,330px)] whitespace-nowrap">
            <span className="inline-block bg-[linear-gradient(180deg,#4A4C45_0%,#1C1D1A_30%,#0C0D0B_55%,#2A2C27_80%,#0C0D0B_100%)] bg-clip-text font-display leading-[1] font-semibold tracking-[-0.04em] text-transparent [-webkit-text-stroke:2px_#EEEEE580] select-none">
              Poridhi
            </span>
          </motion.div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[63%] bg-[linear-gradient(180deg,#0C0D0B00_0%,#0C0D0B33_30%,#0C0D0B99_60%,#0C0D0BE6_85%,#0C0D0B_100%)]" />
        </motion.div>
      </div>

      {/* Glow band */}
      <div className="flex justify-center" aria-hidden>
        <div className={`${frame} h-[clamp(64px,10vw,140px)] [background-image:linear-gradient(180deg,#0C0D0BF2_0%,#0C0D0B99_25%,#0C0D0B00_60%),radial-gradient(ellipse_65%_90%_at_50%_45%,#B0B3FC30_0%,#B0B3FC12_50%,#B0B3FC00_100%)]`} />
      </div>

      {/* Links */}
      <div className="flex justify-center">
        <div className={`${frame} flex flex-col gap-12 px-5 pb-[72px] md:px-8 lg:flex-row lg:justify-between xl:px-[48px]`}>
          <div className="flex w-full shrink-0 flex-col gap-[20px] lg:w-[300px]">
            <Logo width={132} height={22} />
            <p className="text-[14px] leading-[21px] text-ink-3">
              Hands-on labs on real machines.
              <br />
              Dhaka, Bangladesh
            </p>
            <div className="flex gap-[10px]">
              {SOCIAL.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  className="group flex size-10 shrink-0 items-center justify-center rounded-full border border-line-strong transition-[border-color,background-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[var(--c-ink-4)] hover:bg-raised"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden className="fill-ink-3 transition-colors group-hover:fill-ink">
                    <path d={s.d} />
                  </svg>
                </a>
              ))}
            </div>
          </div>
          <Stagger className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-4 lg:flex lg:gap-[72px]">
            {columns.map((c) => (
              <StaggerItem key={c.title} className="flex flex-col gap-4">
                <div className="text-[15px] leading-[18px] font-medium text-ink">{c.title}</div>
                {c.links.map((l) => (
                  <Link key={l.label} href={l.href} className="group relative self-start text-[15px] leading-[18px] text-ink-3 transition-colors duration-150 hover:text-ink">
                    {l.label}
                    <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-ink-3 transition-transform duration-300 group-hover:scale-x-100" />
                  </Link>
                ))}
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="flex justify-center border-t border-line-strong">
        <div className={`${frame} flex min-h-14 flex-col items-start justify-center gap-1 px-5 py-4 font-mono text-[12px] leading-4 text-ink-3 sm:flex-row sm:items-center sm:justify-between md:px-8 xl:px-[48px]`}>
          <span>© 2026 Poridhi</span>
          <span>Made for engineers in Bangladesh and beyond</span>
        </div>
      </div>
    </footer>
  );
}
