import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqCategories } from "@/data/marketing";
import Link from "next/link";
import { FaqView } from "@/components/marketing-pages/FaqView";
import { CtaBand, PRow, dotGrid } from "@/components/marketing-pages/primitives";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMeta({ title: "FAQ", description: "Answers about Poridhi labs, real VMs, plans and billing, AI exams, AI interviews and certificates.", path: "/faq" });

const cell = "flex flex-col gap-4 px-4 py-6 sm:px-10";
const eyebrow = "font-mono text-[11px] leading-[14px] tracking-[0.08em] text-ink-3";

const faqLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqCategories.flatMap((c) =>
    c.items.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
  ),
};

export default function FaqPage() {
  return (
    <>
      <JsonLd data={faqLd} />
      <PRow innerClassName={cn("flex flex-col gap-5 px-4 pt-16 pb-14 sm:px-6 lg:px-14 lg:pt-24 lg:pb-[72px]", dotGrid)}>
        <Reveal className="flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <span className="size-[6px] bg-accent" />
            <span className="font-mono text-[12px] leading-4 tracking-[0.08em] text-ink-3">FAQ</span>
          </div>
          <h1 className="text-[40px] leading-[46px] font-medium tracking-[-0.03em] text-ink sm:text-[56px] sm:leading-[62px]">Questions, answered.</h1>
          <p className="max-w-[640px] text-[17px] leading-[26px] text-ink-3">
            Everything about labs, plans, AI exams and certificates. Can&apos;t find it?{" "}
            <Link href="/contact" className="text-accent underline-offset-4 hover:underline">
              Talk to us.
            </Link>
          </p>
        </Reveal>
      </PRow>

      <PRow innerClassName="p-0">
        <Stagger className="grid grid-cols-1 md:grid-cols-3">
          <StaggerItem className={cn(cell, "border-b border-line-strong md:border-r md:border-b-0")}>
            <span className={eyebrow}>WHAT&apos;S FREE</span>
            <div className="flex flex-col gap-2">
              <div className="flex h-9 items-center justify-between rounded-[6px] border border-line-strong bg-raised px-3">
                <span className="text-[13px] leading-4 text-ink-2">Guides, commands, videos</span>
                <span className="font-mono text-[12px] leading-4 text-success">৳0</span>
              </div>
              <div className="flex h-9 items-center justify-between rounded-[6px] border border-accent/30 bg-accent-tint px-3">
                <span className="text-[13px] leading-4 text-ink">Real VM, exams, Puku</span>
                <span className="font-mono text-[12px] leading-4 text-accent">৳25,000 / yr</span>
              </div>
            </div>
            <p className="text-[14px] leading-[21px] text-ink-3">Read everything free. Pay once when you want the machine.</p>
          </StaggerItem>
          <StaggerItem className={cn(cell, "border-b border-line-strong md:border-r md:border-b-0")}>
            <span className={eyebrow}>LAB TIME</span>
            <div className="flex flex-col gap-[10px] rounded-[8px] border border-line-strong bg-raised p-[14px]">
              <div className="flex items-baseline justify-between">
                <span className="text-[24px] leading-[30px] font-medium text-ink">
                  186h <span className="text-[14px] leading-[18px] font-normal text-ink-3">of 240h left</span>
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[11px] leading-[14px] text-success">
                  <span className="size-1.5 animate-pulse-dot rounded-full bg-success" />
                  VM paused
                </span>
              </div>
              <div className="flex h-[6px] rounded-[3px] bg-line-strong">
                <div className="h-[6px] w-[78%] origin-left animate-[grow_1.2s_cubic-bezier(0.22,1,0.36,1)] rounded-[3px] bg-accent" />
              </div>
            </div>
            <p className="text-[14px] leading-[21px] text-ink-3">The clock only runs while a VM is on. Reading never counts.</p>
            <style>{`@keyframes grow{from{transform:scaleX(0)}}`}</style>
          </StaggerItem>
          <StaggerItem className={cell}>
            <span className={eyebrow}>CERTIFICATES</span>
            <Link href="/verify?state=valid" className="group flex flex-col gap-[6px] rounded-[8px] border border-accent/30 bg-[linear-gradient(135deg,var(--color-accent-tint)_0%,var(--color-raised)_100%)] p-[14px] transition-[border-color,transform] hover:-translate-y-0.5 hover:border-accent/60">
              <div className="flex justify-between">
                <span className="font-mono text-[10px] leading-3 tracking-[0.08em] text-accent">VERIFIED · PORIDHI</span>
                <span className="font-mono text-[10px] leading-3 text-success">✓ VALID</span>
              </div>
              <span className="text-[15px] leading-[18px] font-medium text-ink">Kubernetes and AWS for DevOps</span>
              <span className="font-mono text-[11px] leading-[14px] text-ink-3 group-hover:text-ink-2">poridhi.io/verify/PX-4821-K8S</span>
            </Link>
            <p className="text-[14px] leading-[21px] text-ink-3">Each one links to the exam and interview behind it.</p>
          </StaggerItem>
        </Stagger>
      </PRow>

      <FaqView />
      <CtaBand />
    </>
  );
}
