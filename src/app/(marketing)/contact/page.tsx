import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";
import { Suspense } from "react";
import { StateSwitcher } from "@/components/dev/StateSwitcher";
import { ContactView } from "@/components/marketing-pages/ContactView";
import { CtaBand, PRow, dotGrid } from "@/components/marketing-pages/primitives";
import { Reveal } from "@/components/motion";
import { cn } from "@/lib/cn";

export const metadata: Metadata = pageMeta({ title: "Contact and support", description: "Stuck on a lab? Talk to the Poridhi team. Most questions are answered in under four hours.", path: "/contact" });

export default function ContactPage() {
  return (
    <>
      <PRow innerClassName={cn("flex flex-col gap-5 px-4 pt-16 pb-14 sm:px-6 lg:px-14 lg:pt-24 lg:pb-[72px]", dotGrid)}>
        <Reveal className="flex flex-col gap-5">
          <div className="flex items-center gap-2">
            <span className="size-[6px] bg-accent" />
            <span className="font-mono text-[12px] leading-4 tracking-[0.08em] text-ink-3">CONTACT AND SUPPORT</span>
          </div>
          <h1 className="text-[40px] leading-[46px] font-medium tracking-[-0.03em] text-ink sm:text-[56px] sm:leading-[62px]">Stuck on a lab? We answer.</h1>
          <p className="max-w-[640px] text-[17px] leading-[26px] text-ink-3">Most questions are answered in under four hours, Saturday to Thursday. For lab problems, include the lab name and which task failed.</p>
        </Reveal>
      </PRow>
      <Suspense>
        <ContactView />
      </Suspense>
      <CtaBand />
      <StateSwitcher
        states={[
          { value: "form", label: "Empty form" },
          { value: "errors", label: "Validation errors" },
          { value: "sending", label: "Sending" },
          { value: "sent", label: "Sent" },
          { value: "failed", label: "Send failed" },
        ]}
      />
    </>
  );
}
