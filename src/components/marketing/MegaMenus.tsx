"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { BrandIcon, DatabaseIcon, GlobeIcon, OverlayIcon, type BrandName } from "./icons";

const Chevron = ({ stroke = "var(--c-on-accent)" }: { stroke?: string }) => (
  <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden className="transition-transform duration-200 group-hover/cta:translate-x-0.5">
    <path d="m9 18 6-6-6-6" fill="none" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function AccentCta({ href, children, onNavigate, outline }: { href: string; children: React.ReactNode; onNavigate?: () => void; outline?: boolean }) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "group/cta inline-flex h-10 shrink-0 items-center gap-[6px] self-start rounded-[6px] px-4 text-[14px] leading-[18px] transition-[background-color,border-color,box-shadow] duration-200",
        outline
          ? "border border-line-strong text-ink hover:border-[var(--c-ink-4)] hover:bg-raised"
          : "bg-accent font-medium text-on-accent hover:bg-accent-hover btn-sheen",
      )}
    >
      {children}
      <Chevron stroke={outline ? "var(--c-ink)" : "var(--c-on-accent)"} />
    </Link>
  );
}

const col = {
  hidden: { opacity: 0, y: 8 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: 0.04 + i * 0.05, duration: 0.35, ease: [0.22, 1, 0.36, 1] as const } }),
};

/* ---------------------------------- Explore --------------------------------- */

export function ExploreMenu({ onNavigate, compact }: { onNavigate?: () => void; compact?: boolean }) {
  // Title + art open the product page; the CTA opens a live example in the product.
  const cols = [
    { title: "Roadmap", sub: "Every module from first lab to certificate", cta: "Open the roadmap", href: "/lab-groups/kubernetes-aws-devops#modules", ctaHref: "/app/lab-groups/kubernetes-aws-devops/linux-for-devops?state=in-progress", art: <RoadmapArt /> },
    { title: "AI exam", sub: "Fix a broken setup, then explain it", cta: "See an example", href: "/ai-exam", ctaHref: "/exam/users-and-groups?state=checks", art: <ExamArt /> },
    { title: "AI interview", sub: "Talk it through, out loud", cta: "Hear a sample", href: "/ai-interview", ctaHref: "/interview/url-shortener?state=answers", art: <InterviewArt /> },
    { title: "Leaderboard", sub: "Coins for labs, exams and interviews", cta: "See the leaderboard", href: "/leaderboard", ctaHref: "/leaderboard", art: <LeaderArt /> },
  ];  return (
    <div className={cn("flex", compact ? "flex-col gap-[28px]" : "flex-col py-[32px] lg:flex-row")}>
      {cols.map((c, i) => (
        <motion.div
          key={c.title}
          custom={i}
          variants={col}
          initial="hidden"
          animate="show"
          className={cn("flex min-w-0 grow basis-0 flex-col gap-[20px]", !compact && "px-[28px]", !compact && i < 3 && "lg:border-r lg:border-line-strong")}
        >
          <Link href={c.href} onClick={onNavigate} className="group/t flex flex-col gap-[6px] rounded-[4px] outline-none focus-visible:ring-2 focus-visible:ring-accent">
            <div className="flex items-center gap-1.5 text-[22px] leading-[28px] font-medium tracking-[-0.01em] text-ink">
              {c.title}
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden className="text-ink-4 transition-[color,transform] group-hover/t:translate-x-0.5 group-hover/t:text-ink-2">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </div>
            <div className="text-[14px] leading-5 text-ink-3">{c.sub}</div>
          </Link>
          <Link href={c.href} onClick={onNavigate} className="block rounded-[12px] transition-shadow duration-300 hover:shadow-[0_12px_32px_-12px_var(--c-shadow)]" tabIndex={-1} aria-hidden>
            {c.art}
          </Link>
          <AccentCta href={c.ctaHref} onNavigate={onNavigate}>
            {c.cta}
          </AccentCta>
        </motion.div>
      ))}
    </div>
  );
}

function RoadmapArt() {
  return (
    <div className="relative h-[200px] shrink-0 overflow-hidden rounded-[12px] border border-line-strong [background:radial-gradient(circle,rgba(238,238,229,0.09)_1px,transparent_1.5px)_0px_0px/16px_16px_rgb(21,22,20)]">
      <svg width="300" height="200" viewBox="0 0 300 200" className="absolute top-0 left-0" aria-hidden>
        <motion.path
          d="M104 100H130M130 40V160M130 40H150M130 80H150M130 120H150M130 160H150"
          fill="none"
          stroke="var(--c-ink-4)"
          strokeWidth="1.5"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.8, delay: 0.15 }}
        />
      </svg>
      <div className="absolute top-[72px] left-4 flex h-[56px] w-[88px] flex-col gap-[6px] rounded-[8px] border border-accent bg-raised p-2">
        <div className="font-mono text-[9px] leading-3 text-accent">MODULE 1</div>
        <div className="text-[11px] leading-[14px] text-ink">Linux basics</div>
      </div>
      {[
        { t: "File system", top: 28, state: "done" },
        { t: "Users and groups", top: 68, state: "active" },
        { t: "AI exam", top: 108 },
        { t: "AI interview", top: 148 },
      ].map((r) => (
        <div
          key={r.t}
          style={{ top: r.top }}
          className={cn(
            "absolute left-[150px] flex h-6 w-[128px] items-center justify-between rounded-[6px] border bg-raised px-2",
            r.state === "active" ? "border-accent" : "border-line-strong",
          )}
        >
          <span className={cn("text-[10px] leading-3", r.state ? "text-ink" : "text-ink-3")}>{r.t}</span>
          {r.state === "done" && <span className="size-2 shrink-0 rounded-full bg-success" />}
          {r.state === "active" && <span className="size-2 shrink-0 rounded-full border-[1.5px] border-accent" />}
        </div>
      ))}
    </div>
  );
}

function ExamArt() {
  return (
    <div className="flex h-[200px] shrink-0 flex-col gap-3 rounded-[12px] border border-line-strong bg-page p-4">
      <div className="flex gap-1">
        {["bg-success", "bg-success", "bg-accent", "bg-line-strong"].map((c, i) => (
          <motion.div key={i} className={cn("h-[3px] grow basis-0 origin-left rounded-[2px]", c)} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ delay: 0.15 + i * 0.08 }} />
        ))}
      </div>
      <div className="text-[12px] leading-[17px] text-ink">The web container can&apos;t reach the database by name.</div>
      <div className="flex flex-col gap-1 rounded-[6px] border border-line-strong bg-raised p-[10px] font-mono text-[10px] leading-3">
        <div className="text-ink">$ docker network create app-net</div>
        <div className="text-ink">$ docker network connect app-net db</div>
        <div className="text-success">✓ web → db resolves</div>
      </div>
      <div className="rounded-[6px] border border-accent px-[10px] py-2 text-[10px] leading-3 text-ink-3">The default bridge has no DNS…</div>
    </div>
  );
}

function InterviewArt() {
  return (
    <div className="flex h-[200px] shrink-0 flex-col items-center gap-3 rounded-[12px] border border-line-strong bg-page p-4">
      <div className="relative flex size-[84px] shrink-0 items-center justify-center rounded-full [background-image:radial-gradient(circle_farthest-corner_at_50%_50%,#B0B3FC40_0%,#B0B3FC00_70%)]">
        <motion.span
          aria-hidden
          className="absolute inset-[18px] rounded-full border border-accent/40"
          animate={{ scale: [1, 1.5], opacity: [0.6, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
        />
        <div className="flex size-[48px] items-center justify-center rounded-full bg-accent">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--c-on-accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3" />
          </svg>
        </div>
      </div>
      <div className="self-start rounded-[8px] border border-line-strong bg-raised px-[10px] py-[6px] text-[10px] leading-3 text-ink">Why not just use --link?</div>
      <div className="self-end rounded-[8px] border border-line-strong bg-[var(--c-raised)] px-[10px] py-[6px] text-[10px] leading-3 text-ink">It&apos;s legacy. A network gives DNS…</div>
    </div>
  );
}

function LeaderArt() {
  return (
    <div className="flex h-[200px] shrink-0 flex-col justify-center gap-2 rounded-[12px] border border-line-strong bg-page px-[20px] py-[18px] [background-image:radial-gradient(ellipse_70%_40%_at_50%_20%,#E8B18726_0%,#E8B18700_100%)]">
      <div className="flex h-10 shrink-0 items-center gap-[10px] rounded-[10px] bg-[linear-gradient(90deg,#E8B187_0%,#F2C9A4_100%)] px-3 shadow-[0_8px_24px_#E8B18740]">
        <span className="flex size-5 items-center justify-center rounded-full bg-[#8B4A18] font-mono text-[10px] leading-3 text-[#FFF3E8]">1</span>
        <span className="grow text-[12px] leading-4 font-medium text-[var(--c-on-warning)]">Nusrat</span>
        <span className="font-mono text-[11px] leading-[14px] text-[var(--c-on-warning)]">4,820</span>
      </div>
      <div className="flex h-9 shrink-0 items-center gap-[10px] rounded-[10px] border border-line-strong bg-[var(--c-raised)] px-3">
        <span className="flex size-5 items-center justify-center rounded-full bg-[#C9CDC0] font-mono text-[10px] leading-3 text-[#282C22]">2</span>
        <span className="grow text-[12px] leading-4 text-ink">Rafiq</span>
        <span className="font-mono text-[11px] leading-[14px] text-warning">4,310</span>
      </div>
      <div className="flex h-9 shrink-0 items-center gap-[10px] rounded-[10px] border border-line-strong bg-raised px-3 opacity-70">
        <span className="flex size-5 items-center justify-center rounded-full bg-[#9A6A4A] font-mono text-[10px] leading-3 text-[#FFF3E8]">3</span>
        <span className="grow text-[12px] leading-4 text-ink">Tanvir</span>
        <span className="font-mono text-[11px] leading-[14px] text-warning">4,055</span>
      </div>
    </div>
  );
}

/* ----------------------------------- Labs ----------------------------------- */

type LabRow = { title: string; meta: string; icon: React.ReactNode; href: string };
const b = (n: BrandName, size = 20) => <BrandIcon name={n} size={size} />;

const popular: LabRow[] = [
  { title: "Mastering AWS & DevOps S4", meta: "31 modules · 99+ labs", icon: b("aws", 22), href: "/lab-groups/mastering-aws-devops-s4" },
  { title: "Kubernetes and AWS for DevOps Engineers", meta: "25 modules · 99+ labs", icon: b("kubernetes", 22), href: "/lab-groups/kubernetes-aws-devops" },
  { title: "Forward Deployed Engineer", meta: "10 modules · 67 labs", icon: b("anthropic"), href: "/lab-groups/forward-deployed-engineer" },
  { title: "System Design Labs Using AWS", meta: "20 modules · 99+ labs", icon: b("scala"), href: "/lab-groups/system-design-aws" },
  { title: "MLOps With Cloud", meta: "20 modules · 99+ labs", icon: b("mlflow"), href: "/lab-groups/mlops-with-cloud" },
];
const topics: LabRow[] = [
  { title: "Linux and Bash", meta: "96 labs", icon: b("bash"), href: "/library?topic=linux" },
  { title: "Networking", meta: "88 labs", icon: <GlobeIcon />, href: "/library?topic=networking" },
  { title: "Docker", meta: "94 labs", icon: b("docker", 22), href: "/library?topic=docker" },
  { title: "Kubernetes", meta: "158 labs", icon: b("kubernetes", 22), href: "/library?topic=kubernetes" },
  { title: "Terraform", meta: "121 labs", icon: b("terraform", 22), href: "/library?topic=terraform" },
];
const short: LabRow[] = [
  { title: "Container Networking", meta: "1 module · 9 labs", icon: b("docker", 22), href: "/lab-groups/container-networking" },
  { title: "Build VXLAN Overlays", meta: "1 module · 5 labs", icon: <OverlayIcon />, href: "/lab-groups/build-vxlan-overlays" },
  { title: "MySQL Scaling with ProxySQL", meta: "1 module · 6 labs", icon: <DatabaseIcon />, href: "/lab-groups/mysql-scaling-proxysql" },
  { title: "Monitoring Go with Prometheus", meta: "1 module · 7 labs", icon: b("prometheus"), href: "/lab-groups/monitoring-go-prometheus" },
  { title: "Scalable Web Scraping", meta: "2 modules · 17 labs", icon: b("python"), href: "/lab-groups/scalable-web-scraping" },
];

function LabRows({ rows, onNavigate, firstActive }: { rows: LabRow[]; onNavigate?: () => void; firstActive?: boolean }) {
  return (
    <div className="flex flex-col gap-[6px]">
      {rows.map((r, i) => (
        <Link
          key={r.title}
          href={r.href}
          onClick={onNavigate}
          className={cn(
            "group/row flex items-center gap-[14px] rounded-[8px] p-[10px] transition-colors duration-150 hover:bg-raised",
            firstActive && i === 0 && "bg-raised",
          )}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] border border-line-strong bg-raised transition-[border-color,transform] duration-200 group-hover/row:scale-105 group-hover/row:border-[var(--c-ink-4)]">
            {r.icon}
          </span>
          <span className="flex min-w-0 flex-col gap-1">
            <span className="truncate text-[15px] leading-[18px] text-ink">{r.title}</span>
            <span className="font-mono text-[12px] leading-4 text-ink-3">{r.meta}</span>
          </span>
        </Link>
      ))}
    </div>
  );
}

export function LabsMenu({ onNavigate, compact }: { onNavigate?: () => void; compact?: boolean }) {
  const cols = [
    { title: "Lab groups", label: "Most popular", rows: popular, cta: { t: "All lab groups", href: "/lab-groups" }, grow: "lg:grow-[1.3]", first: true },
    { title: "By topic", label: "Labs across every group", rows: topics },
    { title: "Short groups", label: "Done in a weekend", rows: short, cta: { t: "Lab library", href: "/library", outline: true } },
  ];
  return (
    <div className={cn("flex", compact ? "flex-col gap-[28px]" : "flex-col py-[32px] lg:flex-row")}>
      {cols.map((c, i) => (
        <motion.div
          key={c.title}
          custom={i}
          variants={col}
          initial="hidden"
          animate="show"
          className={cn("flex min-w-0 grow basis-0 flex-col gap-[20px]", c.grow, !compact && "px-[32px]", !compact && i < 2 && "lg:border-r lg:border-line-strong")}
        >
          <div className="flex min-h-10 items-center justify-between gap-3">
            <div className="text-[22px] leading-[28px] font-medium tracking-[-0.01em] text-ink">{c.title}</div>
            {c.cta && !compact && (
              <AccentCta href={c.cta.href} onNavigate={onNavigate} outline={c.cta.outline}>
                {c.cta.t}
              </AccentCta>
            )}
          </div>
          <div className="border-b border-line-strong pb-2 text-[13px] leading-4 text-ink-3">{c.label}</div>
          <LabRows rows={c.rows} onNavigate={onNavigate} firstActive={c.first && !compact} />
          {c.cta && compact && (
            <AccentCta href={c.cta.href} onNavigate={onNavigate} outline={c.cta.outline}>
              {c.cta.t}
            </AccentCta>
          )}
        </motion.div>
      ))}
    </div>
  );
}
