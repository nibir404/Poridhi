import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, FlaskConical, ListChecks, MessagesSquare, ScrollText } from "lucide-react";
import { ThumbArt } from "@/components/browse/logos";
import { CardButton } from "@/components/browse/parts";
import { CtaBand, PRow, SectionHead, dotGrid, gutter } from "@/components/marketing-pages/primitives";
import { Reveal } from "@/components/motion";
import { JsonLd } from "@/components/seo/JsonLd";
import { labGroups } from "@/data/labgroups";
import { findGroup, groupDescription, groupLevel, groupMeta, groupModules, topicLabel } from "@/data/labgroups-public";
import { absoluteUrl, pageMeta, siteName } from "@/lib/seo";
import { cn } from "@/lib/cn";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return labGroups.map((g) => ({ slug: g.slug }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const g = findGroup(slug);
  if (!g) return {};
  return pageMeta({
    title: g.name,
    description: `${groupMeta(g)}. ${groupDescription(g)}`,
    path: `/lab-groups/${g.slug}`,
    og: { variant: "library", eyebrow: "Lab group", subtitle: `${groupMeta(g)} · ${topicLabel(g.topic)}` },
  });
}

const steps = [
  { n: "01", title: "Read the guide", body: "Every lab starts with a written guide and the exact commands. Reading is free, no machine needed.", icon: ScrollText },
  { n: "02", title: "Launch a real machine", body: "One click gives you a fresh VM in the browser with a terminal and editor. No local setup.", icon: FlaskConical },
  { n: "03", title: "Get checked", body: "Checks read the machine to confirm your work. Finish the module with an AI exam and an AI interview.", icon: ListChecks },
];

const faq = [
  { q: "Do I need to install anything?", a: "No. Labs run on real machines in your browser. You get a terminal, an editor and the tools already installed." },
  { q: "Is it free?", a: "Every guide and command is free to read. Launching machines, AI exams and AI interviews come with a paid plan, and you can start with a free lab." },
  { q: "What do I get at the end?", a: "Each module you pass adds to your profile and the leaderboard. Pass every module in the group to earn a certificate anyone can verify." },
];

export default async function LabGroupPage({ params }: Props) {
  const { slug } = await params;
  const g = findGroup(slug);
  if (!g) notFound();

  const modules = groupModules(g);
  const more = g.modules - modules.length;
  const appHref = `/app/lab-groups/${g.slug}`;
  const related = labGroups.filter((x) => x.topic === g.topic && x.slug !== g.slug).slice(0, 3);

  const courseLd = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: g.name,
    description: groupDescription(g),
    url: absoluteUrl(`/lab-groups/${g.slug}`),
    provider: { "@type": "Organization", name: siteName, url: absoluteUrl("/") },
    hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: groupMeta(g) },
  };

  return (
    <>
      <JsonLd data={courseLd} />

      {/* Hero */}
      <PRow innerClassName={cn("flex flex-col gap-10 pt-10 pb-12 lg:flex-row lg:items-center lg:gap-14 lg:pt-14 lg:pb-16", gutter, dotGrid)}>
        <Reveal className="flex min-w-0 grow basis-0 flex-col gap-5">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] leading-4 text-ink-3">
            <Link href="/lab-groups" className="transition-colors hover:text-ink">
              Lab groups
            </Link>
            <ChevronRight className="size-3.5 text-ink-4" aria-hidden />
            <span className="truncate text-ink-2">{topicLabel(g.topic)}</span>
          </nav>
          <h1 className="text-[36px] leading-[40px] font-medium tracking-[-0.035em] text-balance text-ink sm:text-[48px] sm:leading-[52px]">{g.name}</h1>
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex h-7 items-center rounded-[4px] border border-line-strong bg-raised px-2.5 font-mono text-[12px] leading-4 text-ink">{groupMeta(g)}</span>
            <span className="flex h-7 items-center rounded-[4px] border border-line-strong px-2.5 text-[12px] leading-4 text-ink-2">{topicLabel(g.topic)}</span>
            <span className="flex h-7 items-center rounded-[4px] border border-line-strong px-2.5 text-[12px] leading-4 text-ink-2">{groupLevel(g)}</span>
          </div>
          <p className="max-w-[560px] text-[17px] leading-[26px] text-ink-3">{groupDescription(g)}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <CardButton href="/start" primary>
              Start free
            </CardButton>
            <CardButton href={appHref}>Open in app</CardButton>
          </div>
        </Reveal>
        <Reveal delay={0.08} className="w-full shrink-0 lg:w-[440px]">
          <div className="overflow-hidden rounded-[2px] border border-line bg-card">
            <ThumbArt thumb={g.thumb} className="h-[220px] border-b-0 sm:h-[260px]" textSize={56} scale={1.5} />
          </div>
        </Reveal>
      </PRow>

      {/* What you'll do */}
      <PRow id="modules" innerClassName="flex flex-col">
        <SectionHead eyebrow="What you'll do" title={g.modules === 1 ? "One focused module" : `${g.modules} modules, one at a time`} className="lg:px-12" />
        <ol className="border-t border-line-strong">
          {modules.map((m, i) => (
            <Reveal as="li" key={m.slug} delay={Math.min(i, 5) * 0.04} className="flex flex-col gap-4 border-b border-line-strong px-4 py-5 sm:flex-row sm:items-center sm:gap-6 sm:px-6 lg:px-12">
              <div className="flex min-w-0 grow items-center gap-4">
                <span className="w-7 shrink-0 font-mono text-[12px] leading-4 text-ink-4">{String(m.number).padStart(2, "0")}</span>
                <div className="hidden overflow-hidden rounded-[2px] border border-line sm:block">
                  <ThumbArt thumb={m.thumb} className="h-12 w-20 border-b-0" textSize={13} scale={0.5} />
                </div>
                <div className="flex min-w-0 flex-col gap-1">
                  <h3 className="text-[16px] leading-[22px] font-medium text-ink">{m.name}</h3>
                  <span className="font-mono text-[12px] leading-4 text-ink-3">
                    {m.labs} {m.labs === 1 ? "lab" : "labs"}
                  </span>
                </div>
              </div>
              <ul className="flex flex-wrap gap-1.5 pl-11 sm:pl-0" aria-label="Module contents">
                <TypeChip icon={<FlaskConical className="size-3.5" aria-hidden />}>
                  {m.labs} {m.labs === 1 ? "lab" : "labs"}
                </TypeChip>
                {m.quiz && <TypeChip icon={<ListChecks className="size-3.5" aria-hidden />}>Quiz</TypeChip>}
                {m.exam && <TypeChip icon={<ScrollText className="size-3.5" aria-hidden />}>AI exam</TypeChip>}
                {m.interview && <TypeChip icon={<MessagesSquare className="size-3.5" aria-hidden />}>AI interview</TypeChip>}
              </ul>
            </Reveal>
          ))}
        </ol>
        {more > 0 && (
          <div className={cn("flex flex-col items-start justify-between gap-3 py-5 sm:flex-row sm:items-center", gutter)}>
            <span className="text-[14px] leading-5 text-ink-3">
              + {more} more {more === 1 ? "module" : "modules"} in this group
            </span>
            <CardButton href={appHref}>See every module</CardButton>
          </div>
        )}
      </PRow>

      {/* How a lab works */}
      <PRow innerClassName="flex flex-col">
        <SectionHead eyebrow="How a lab works" title="Read, launch, get checked" className="lg:px-12" />
        <div className="grid grid-cols-1 border-t border-line-strong md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.06} className={cn("flex flex-col gap-3 px-4 py-8 sm:px-6 lg:px-12", i < steps.length - 1 && "border-b border-line-strong md:border-r md:border-b-0")}>
              <div className="flex items-center justify-between">
                <span className="flex size-9 items-center justify-center rounded-[4px] border border-line-strong bg-raised text-ink-2">
                  <s.icon className="size-4" aria-hidden />
                </span>
                <span className="font-mono text-[12px] leading-4 text-accent">{s.n}</span>
              </div>
              <h3 className="pt-2 text-[18px] leading-6 font-medium text-ink">{s.title}</h3>
              <p className="text-[15px] leading-[22px] text-ink-3">{s.body}</p>
            </Reveal>
          ))}
        </div>
      </PRow>

      {/* FAQ-lite */}
      <PRow innerClassName="flex flex-col">
        <SectionHead eyebrow="Questions" title="Before you start" className="lg:px-12" />
        <div className="border-t border-line-strong">
          {faq.map((f) => (
            <details key={f.q} className="group/faq border-b border-line-strong last:border-b-0">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-5 text-[16px] leading-[22px] text-ink sm:px-6 lg:px-12 [&::-webkit-details-marker]:hidden">
                {f.q}
                <ChevronRight className="size-4 shrink-0 text-ink-3 transition-transform duration-200 group-open/faq:rotate-90" aria-hidden />
              </summary>
              <p className="max-w-[720px] px-4 pb-6 text-[15px] leading-[22px] text-ink-3 sm:px-6 lg:px-12">{f.a}</p>
            </details>
          ))}
        </div>
      </PRow>

      {/* Related */}
      {related.length > 0 && (
        <PRow innerClassName={cn("flex flex-col gap-5 py-10", gutter)}>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[18px] leading-6 font-medium text-ink">More in {topicLabel(g.topic)}</h2>
            <Link href={`/lab-groups?topic=${g.topic}`} className="text-[14px] leading-5 text-ink-3 transition-colors hover:text-ink">
              See all
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/lab-groups/${r.slug}`}
                className="flex items-center gap-4 rounded-[2px] border border-line bg-card p-3 transition-[border-color,box-shadow] duration-300 hover:border-line-strong hover:shadow-[0_16px_40px_-20px_rgb(0_0_0/0.6)]"
              >
                <div className="overflow-hidden rounded-[2px] border border-line">
                  <ThumbArt thumb={r.thumb} className="h-12 w-16 border-b-0" textSize={12} scale={0.45} />
                </div>
                <div className="flex min-w-0 flex-col gap-1">
                  <span className="truncate text-[14px] leading-5 text-ink">{r.name}</span>
                  <span className="font-mono text-[11px] leading-[14px] text-ink-3">{groupMeta(r)}</span>
                </div>
              </Link>
            ))}
          </div>
        </PRow>
      )}

      <CtaBand title={`Start ${g.name}`} lead="Read the first lab free. Launch the machine when you're ready." primary={{ label: "Start free", href: "/start" }} secondary={{ label: "Open in app", href: appHref }} />
    </>
  );
}

function TypeChip({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex h-7 items-center gap-1.5 rounded-[4px] border border-line bg-raised px-2.5 text-[12px] leading-4 text-ink-2">
      <span className="text-ink-3">{icon}</span>
      {children}
    </li>
  );
}
